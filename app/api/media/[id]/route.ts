import { createHash } from "node:crypto";
import path from "node:path";

import { NextRequest, NextResponse } from "next/server";

import { db } from "@/lib/db/client";
import { createOptimizedImageDerivative } from "@/lib/media/image-optimization";
import { getStorageAdapter } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isMissingDerivativeTable(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const code = "code" in error ? String(error.code) : "";
  const message = "message" in error ? String(error.message) : "";
  return code === "P2021"
    || code === "42P01"
    || (message.includes("MediaDerivative") && /does not exist|not exist/i.test(message));
}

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

export async function GET(_: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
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
          where: { variant: "WEB_OPTIMIZED" },
          select: { objectKey: true, mimeType: true, checksum: true },
          take: 1,
        },
      },
    }).catch(async (error: unknown) => {
      if (!isMissingDerivativeTable(error)) throw error;
      derivativeSchemaAvailable = false;
      const legacyAsset = await db.mediaAsset.findFirst({
        where: { id, lifecycleStatus: "ACTIVE" },
        select: { id: true, objectKey: true, mimeType: true, checksum: true },
      });
      return legacyAsset ? { ...legacyAsset, derivatives: [] } : null;
    });
    if (!asset) return NextResponse.json({ code: "NOT_FOUND" }, { status: 404 });
    if (!derivativeSchemaAvailable) return signedOriginalResponse(asset.objectKey);

    const storage = getStorageAdapter();
    let selected = asset.derivatives[0] ?? asset;
    let stored = await storage.get(selected.objectKey);

    if (asset.derivatives.length === 0 && asset.mimeType.startsWith("image/")) {
      const optimized = await createOptimizedImageDerivative({
        bytes: stored.body,
        mimeType: asset.mimeType,
        role: asset.mimeType === "image/png" ? "transparent-product" : "product-detail",
      }).catch(() => null);
      if (optimized) {
        const extension = path.extname(asset.objectKey);
        const objectKey = `${asset.objectKey.slice(0, -extension.length)}.optimized.webp`;
        const checksum = createHash("sha256").update(optimized.bytes).digest("hex");
        const persisted = await storage.put({
          key: objectKey,
          body: optimized.bytes,
          contentType: optimized.mimeType,
          cacheControl: "public, max-age=31536000, immutable",
        }).then(() => true, () => false);
        if (persisted) {
          await db.mediaDerivative.upsert({
            where: { mediaAssetId_variant: { mediaAssetId: asset.id, variant: "WEB_OPTIMIZED" } },
            create: {
              mediaAssetId: asset.id,
              variant: "WEB_OPTIMIZED",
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
        selected = { objectKey, mimeType: optimized.mimeType, checksum };
        stored = { body: optimized.bytes, contentType: optimized.mimeType };
      }
    }

    const body = new Uint8Array(stored.body.byteLength);
    body.set(stored.body);
    return new NextResponse(body.buffer, {
      headers: {
        "content-type": selected.mimeType || stored.contentType,
        "cache-control": "public, max-age=31536000, s-maxage=31536000, immutable",
        etag: `"${selected.checksum}"`,
        vary: "Accept-Encoding",
        "x-content-type-options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ code: "MEDIA_UNAVAILABLE" }, { status: 503 });
  }
}
