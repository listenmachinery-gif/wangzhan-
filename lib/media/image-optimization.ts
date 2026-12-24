import path from "node:path";

import sharp from "sharp";

export type ImageOptimizationRole =
  | "hero"
  | "transparent-product"
  | "product-detail"
  | "material"
  | "thumbnail"
  | "icon-logo"
  | "other";

export type ImageOptimizationInput = {
  bytes: Uint8Array;
  mimeType: string;
  role: ImageOptimizationRole;
};

export type ImageOptimizationResult = {
  bytes: Buffer;
  mimeType: "image/webp";
  width: number;
  height: number;
  hasAlpha: boolean;
  originalBytes: number;
  optimizedBytes: number;
  savingsPercent: number;
  profile: string;
};

const SUPPORTED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const MIN_SAVINGS_RATIO = 0.1;

function longEdgeLimit(role: ImageOptimizationRole) {
  switch (role) {
    case "hero":
      return 2560;
    case "transparent-product":
      return 2400;
    case "product-detail":
    case "material":
      return 1920;
    case "thumbnail":
      return 960;
    case "icon-logo":
      return 1200;
    default:
      return 1920;
  }
}

export async function createOptimizedImageDerivative(
  input: ImageOptimizationInput,
): Promise<ImageOptimizationResult | null> {
  if (!SUPPORTED_MIME_TYPES.has(input.mimeType)) return null;

  const source = Buffer.from(input.bytes);
  const image = sharp(source, { animated: true, failOn: "warning" });
  const metadata = await image.metadata();

  if (!metadata.width || !metadata.height || (metadata.pages ?? 1) > 1) return null;

  const limit = longEdgeLimit(input.role);
  const shouldResize = Math.max(metadata.width, metadata.height) > limit;
  let pipeline = sharp(source, { failOn: "warning" }).rotate();

  if (shouldResize) {
    pipeline = pipeline.resize({
      width: limit,
      height: limit,
      fit: "inside",
      withoutEnlargement: true,
      kernel: sharp.kernel.lanczos3,
    });
  }

  const alphaChannel = metadata.hasAlpha ? (await image.stats()).channels[3] : undefined;
  const hasAlpha = Boolean(alphaChannel && alphaChannel.min < 255);
  const isTransparentProduct = input.role === "transparent-product" && hasAlpha;
  const isGraphic = input.role === "icon-logo";
  const profile = isTransparentProduct
    ? "transparent-product-q90"
    : isGraphic
      ? "graphic-q92"
      : "photo-q84";

  const output = await pipeline
    .webp({
      quality: isTransparentProduct ? 90 : isGraphic ? 92 : 84,
      alphaQuality: hasAlpha ? 100 : undefined,
      smartSubsample: !hasAlpha,
      effort: 6,
    })
    .toBuffer({ resolveWithObject: true });

  if (output.data.byteLength > source.byteLength * (1 - MIN_SAVINGS_RATIO)) return null;

  return {
    bytes: output.data,
    mimeType: "image/webp",
    width: output.info.width,
    height: output.info.height,
    hasAlpha,
    originalBytes: source.byteLength,
    optimizedBytes: output.data.byteLength,
    savingsPercent: Number((((source.byteLength - output.data.byteLength) / source.byteLength) * 100).toFixed(2)),
    profile,
  };
}

export function optimizedPublicPath(publicPath: string) {
  const normalized = publicPath.replaceAll("\\", "/");
  const extension = path.posix.extname(normalized);
  const withoutExtension = extension ? normalized.slice(0, -extension.length) : normalized;
  const relative = withoutExtension.replace(/^\/+/, "");
  return `/_optimized/${relative}.webp`;
}
