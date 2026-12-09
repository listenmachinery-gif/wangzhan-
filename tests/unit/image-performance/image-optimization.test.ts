import sharp from "sharp";
import { describe, expect, it } from "vitest";

import {
  createOptimizedImageDerivative,
  optimizedPublicPath,
} from "@/lib/media/image-optimization";

describe("image optimization", () => {
  it("preserves alpha and dimensions for transparent product imagery", async () => {
    const source = await sharp({
      create: { width: 800, height: 600, channels: 4, background: { r: 91, g: 96, b: 102, alpha: 0.42 } },
    }).png().toBuffer();

    const result = await createOptimizedImageDerivative({
      bytes: source,
      mimeType: "image/png",
      role: "transparent-product",
    });

    expect(result).not.toBeNull();
    const metadata = await sharp(result!.bytes).metadata();
    expect(metadata).toMatchObject({ format: "webp", width: 800, height: 600, hasAlpha: true });
    expect(result!.bytes.byteLength).toBeLessThan(source.byteLength * 0.9);
  });

  it("never enlarges and limits oversized photographs to a 2560 pixel long edge", async () => {
    const source = await sharp({
      create: { width: 3200, height: 1600, channels: 3, background: { r: 120, g: 140, b: 160 } },
    }).jpeg({ quality: 95 }).toBuffer();

    const result = await createOptimizedImageDerivative({ bytes: source, mimeType: "image/jpeg", role: "hero" });

    expect(result).not.toBeNull();
    expect(result).toMatchObject({ width: 2560, height: 1280, mimeType: "image/webp" });
  });

  it("bypasses special formats and keeps already-efficient files when savings are below ten percent", async () => {
    await expect(createOptimizedImageDerivative({
      bytes: new TextEncoder().encode("<svg xmlns='http://www.w3.org/2000/svg'/>") ,
      mimeType: "image/svg+xml",
      role: "icon-logo",
    })).resolves.toBeNull();

    const efficient = await sharp({
      create: { width: 2, height: 2, channels: 3, background: "white" },
    }).webp({ quality: 80 }).toBuffer();
    await expect(createOptimizedImageDerivative({
      bytes: efficient,
      mimeType: "image/webp",
      role: "thumbnail",
    })).resolves.toBeNull();
  });

  it("uses a deterministic semantic optimized path", () => {
    expect(optimizedPublicPath("/products/catalog/hydraulic-shear.png")).toBe(
      "/_optimized/products/catalog/hydraulic-shear.webp",
    );
  });
});
