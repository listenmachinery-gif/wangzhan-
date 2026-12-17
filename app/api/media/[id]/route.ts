import { createHash } from "node:crypto";
import path from "node:path";

import { NextRequest, NextResponse } from "next/server";

import { db } from "@/lib/db/client";
import { isMissingMediaDerivativeTable } from "@/lib/media/derivative-schema";
import { createOptimizedImageDerivative } from "@/lib/media/image-optimization";
import { getStorageAdapter } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SVG_CONTENT_SECURITY_POLICY = "default-src 'none'; img-src data:; style-src 'unsafe-inline'; sandbox";

async function signedOriginalResponse(objectKey: string) {
  const url = await getStorageAdapter().getSignedUrl(objectKey);
  const local = /^data:([^;,]+);base64,([A-Za-z0-9+/=]+)$/.exec(url);
  if (local) {
    return new NextResponse(new Uint8Array(Buffer.from(local[2], "base64")), {
      headers: { "content-type": local[1], "cache-control": "private, no-store" },
    });
  }
  return NextResponse.redirect(url, { headers: { "cache-control": "private, no-store" } });
}

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const thumbnailRequested = request.nextUrl.searchParams.get("variant") === "thumbnail";
  const derivativeVariant = thumbnailRequested ? "NAV_THUMBNAIL" : "WEB_OPTIMIZED";
  try {
    let derivativeSchemaAvailable = true;
    const asset = await db.mediaAsset.findFirst({
      where: { id, lifecycleStatus: "ACTIVE" },
      select: {
        id: true,
        objectKey: true,
        mimeType: true,
        checksum: true,
        derivatives: {
          where: { variant: derivativeVariant },
          select: { objectKey: true, mimeType: true, checksum: true },
          take: 1,
        },
      },
    }).catch(async (error: unknown) => {
      if (!isMissingMediaDerivativeTable(error)) throw error;
      derivativeSchemaAvailable = false;
      const legacyAsset = await db.mediaAsset.findFirst({
        where: { id, lifecycleStatus: "ACTIVE" },
        select: { id: true, objectKey: true, mimeType: true, checksum: true },
      });
      return legacyAsset ? { ...legacyAsset, derivatives: [] } : null;
    });
    if (!asset) return NextResponse.json({ code: "NOT_FOUND" }, { status: 404 });
    if (!derivativeSchemaAvailable && !thumbnailRequested && asset.mimeType !== "image/svg+xml") {
      return signedOriginalResponse(asset.objectKey);
    }

    const storage = getStorageAdapter();
    let selected = asset.derivatives[0] ?? asset;
    let stored = await storage.get(selected.objectKey);

    if (asset.derivatives.length === 0 && asset.mimeType.startsWith("image/")) {
      const optimized = await createOptimizedImageDerivative({
        bytes: stored.body,
        mimeType: asset.mimeType,
        role: thumbnailRequested
          ? "thumbnail"
          : asset.mimeType === "image/png"
            ? "transparent-product"
            : "product-detail",
      }).catch(() => null);
      if (optimized) {
        const extension = path.extname(asset.objectKey);
        const suffix = thumbnailRequested ? "thumbnail" : "optimized";
        const objectKey = `${asset.objectKey.slice(0, -extension.length)}.${suffix}.webp`;
        const checksum = createHash("sha256").update(optimized.bytes).digest("hex");
        if (derivativeSchemaAvailable) {
          const persisted = await storage.put({
            key: objectKey,
            body: optimized.bytes,
            contentType: optimized.mimeType,
            cacheControl: "public, max-age=31536000, immutable",
          }).then(() => true, () => false);
          if (persisted) {
            await db.mediaDerivative.upsert({
              where: { mediaAssetId_variant: { mediaAssetId: asset.id, variant: derivativeVariant } },
              create: {
                mediaAssetId: asset.id,
                variant: derivativeVariant,
                objectKey,
                mimeType: optimized.mimeType,
                byteSize: optimized.optimizedBytes,
                checksum,
                width: optimized.width,
                height: optimized.height,
              },
              update: {},
            }).catch(() => undefined);
          }
        }
        selected = { objectKey, mimeType: optimized.mimeType, checksum };
        stored = { body: optimized.bytes, contentType: optimized.mimeType };
      }
    }

    const body = new Uint8Array(stored.body.byteLength);
    body.set(stored.body);
    const headers: Record<string, string> = {
        "content-type": selected.mimeType || stored.contentType,
        "cache-control": "public, max-age=31536000, s-maxage=31536000, immutable",
        etag: `"${selected.checksum}"`,
        vary: "Accept-Encoding",
        "x-content-type-options": "nosniff",
    };
    if ((selected.mimeType || stored.contentType) === "image/svg+xml") {
      headers["content-security-policy"] = SVG_CONTENT_SECURITY_POLICY;
    }
    return new NextResponse(body.buffer, {
      headers,
    });
  } catch {
    return NextResponse.json({ code: "MEDIA_UNAVAILABLE" }, { status: 503 });
  }
}
