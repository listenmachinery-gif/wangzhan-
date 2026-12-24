import { createHash } from "node:crypto";
import path from "node:path";
import sharp from "sharp";

export type MediaUsage = "EDITORIAL_IMAGE" | "DECORATIVE_IMAGE" | "DOCUMENT" | "VIDEO";

export type MediaByteLimits = {
  image: number;
  document: number;
  video: number;
};

export type MediaInspectionInput = {
  filename: string;
  declaredMime: string;
  bytes: Uint8Array;
  altText?: string | null;
  usage: MediaUsage;
  existingChecksums?: ReadonlySet<string>;
  limits?: MediaByteLimits;
};

export type MediaInspection = {
  detectedMime: string;
  extension: string;
  checksum: string;
  byteSize: number;
  width?: number;
  height?: number;
};

export type MediaPolicyCode =
  | "UNSUPPORTED_FILE_TYPE"
  | "SIGNATURE_MISMATCH"
  | "FILE_TOO_LARGE"
  | "UNSAFE_SVG"
  | "MALFORMED_MEDIA"
  | "USAGE_MISMATCH"
  | "DUPLICATE_MEDIA"
  | "ALT_TEXT_REQUIRED";

export class MediaPolicyError extends Error {
  constructor(
    public readonly code: MediaPolicyCode,
    message: string,
  ) {
    super(message);
    this.name = "MediaPolicyError";
  }
}

export class DuplicateMediaError extends MediaPolicyError {
  constructor(public readonly checksum: string) {
    super("DUPLICATE_MEDIA", "An identical media asset already exists.");
    this.name = "DuplicateMediaError";
  }
}

const DEFAULT_LIMITS: MediaByteLimits = {
  image: 10 * 1024 * 1024,
  document: 25 * 1024 * 1024,
  video: 25 * 1024 * 1024,
};

const TYPE_BY_EXTENSION: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

function startsWith(bytes: Uint8Array, signature: number[]) {
  return signature.every((value, index) => bytes[index] === value);
}

function decodeUtf8(bytes: Uint8Array) {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

function looksLikeSvg(bytes: Uint8Array) {
  const text = decodeUtf8(bytes);
  if (!text) return false;
  const start = text.replace(/^\uFEFF/, "").trimStart();
  return /^(?:(?:<\?xml[\s\S]*?\?>|<!DOCTYPE(?:[^>]|\[[\s\S]*?\])*>?)\s*)?(?:<!--[\s\S]*?-->\s*)*<svg(?:\s|>)/i.test(start);
}

function decodeXmlReferences(value: string) {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) => String.fromCodePoint(Number.parseInt(code, 16)))
    .replace(/&#([0-9]+);/g, (_, code: string) => String.fromCodePoint(Number.parseInt(code, 10)))
    .replace(/&colon;/gi, ":")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

function isSafeEmbeddedImageReference(value: string) {
  return /^data:image\/(?:png|jpe?g|webp);base64,[a-z0-9+/=\s]+$/i.test(value);
}

function validateSvgSafety(bytes: Uint8Array) {
  const decoded = decodeUtf8(bytes);
  if (!decoded || decoded.includes("\0")) return false;
  const text = decodeXmlReferences(decoded.replace(/^\uFEFF/, ""));
  const withoutDeclaration = text.replace(/^\s*<\?xml[\s\S]*?\?>/, "");

  if (!/^\s*(?:<!--[\s\S]*?-->\s*)*<svg(?:\s|>)/.test(withoutDeclaration)) return false;
  if (/<\s*!(?:DOCTYPE|ENTITY)\b/i.test(text) || /<\?(?!xml\b)/i.test(text)) return false;
  if (
    /<\s*\/?\s*(?:[a-z_][\w.-]*:)?(?:script|foreignObject|iframe|object|embed|audio|video|canvas|link|animate|animateMotion|animateTransform|set|discard)\b/i.test(text)
  ) return false;
  if (/(?:^|[\s<])(?:[a-z_][\w.-]*:)?on[a-z][\w.-]*\s*=/i.test(text)) return false;
  if (/\bxml:base\s*=/i.test(text)) return false;
  if (/javascript\s*:|data\s*:\s*(?:text\/html|image\/svg\+xml)|@import\b|expression\s*\(|-moz-binding\s*:/i.test(text)) return false;

  const hrefPattern = /(?:^|[\s<])(?:[a-z_][\w.-]*:)?href\s*=\s*(["'])([\s\S]*?)\1/gi;
  for (const match of text.matchAll(hrefPattern)) {
    const value = match[2].trim();
    if (!value.startsWith("#") && !isSafeEmbeddedImageReference(value)) return false;
  }

  const cssUrlPattern = /url\s*\(\s*([^)]*?)\s*\)/gi;
  for (const match of text.matchAll(cssUrlPattern)) {
    const value = match[1].trim().replace(/^(["'])([\s\S]*)\1$/, "$2").trim();
    if (!value.startsWith("#") && !isSafeEmbeddedImageReference(value)) return false;
  }

  return true;
}

function detectMime(bytes: Uint8Array): string | null {
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return "image/jpeg";
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  if (
    startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) &&
    Buffer.from(bytes.slice(8, 12)).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  if (Buffer.from(bytes.slice(0, 5)).toString("ascii") === "%PDF-") return "application/pdf";
  if (bytes.byteLength >= 16 && Buffer.from(bytes.slice(4, 8)).toString("ascii") === "ftyp") {
    const box = Buffer.from(bytes);
    const size = box.readUInt32BE(0);
    if (size >= 16 && size <= bytes.byteLength) {
      const major = box.toString("ascii", 8, 12);
      if (major === "avif" || major === "avis") return "image/avif";
      for (let offset = 16; offset + 4 <= Math.min(size, 4096); offset += 4) {
        const brand = box.toString("ascii", offset, offset + 4);
        if (brand === "avif" || brand === "avis") return "image/avif";
      }
    }
    return "video/mp4";
  }
  if (startsWith(bytes, [0x1a, 0x45, 0xdf, 0xa3])) return "video/webm";
  if (looksLikeSvg(bytes)) return "image/svg+xml";

  return null;
}

function limitFor(mime: string, limits: MediaByteLimits) {
  if (mime.startsWith("image/")) return limits.image;
  if (mime.startsWith("video/")) return limits.video;
  return limits.document;
}

export async function inspectMediaUpload(input: MediaInspectionInput): Promise<MediaInspection> {
  const extension = path.extname(input.filename).toLowerCase();
  const extensionMime = TYPE_BY_EXTENSION[extension];
  const detectedMime = detectMime(input.bytes);

  if (!extensionMime || !detectedMime) {
    throw new MediaPolicyError("UNSUPPORTED_FILE_TYPE", "This file type is not supported.");
  }
  if (extensionMime !== input.declaredMime || detectedMime !== input.declaredMime) {
    throw new MediaPolicyError("SIGNATURE_MISMATCH", "File extension, MIME type, and content do not match.");
  }
  if (detectedMime === "image/svg+xml" && !validateSvgSafety(input.bytes)) {
    throw new MediaPolicyError("UNSAFE_SVG", "SVG contains scripts, external resources, or other unsafe content.");
  }

  const limits = input.limits ?? DEFAULT_LIMITS;
  if (input.bytes.byteLength > limitFor(detectedMime, limits)) {
    throw new MediaPolicyError("FILE_TOO_LARGE", "File exceeds the allowed size.");
  }
  const usageMatches =
    ((input.usage === "EDITORIAL_IMAGE" || input.usage === "DECORATIVE_IMAGE") && detectedMime.startsWith("image/")) ||
    (input.usage === "DOCUMENT" && detectedMime === "application/pdf") ||
    (input.usage === "VIDEO" && detectedMime.startsWith("video/"));
  if (!usageMatches) {
    throw new MediaPolicyError("USAGE_MISMATCH", "Declared usage does not match the detected media type.");
  }
  let width: number | undefined;
  let height: number | undefined;
  if (detectedMime.startsWith("image/")) {
    try {
      const metadata = await sharp(input.bytes, { failOn: "error" }).metadata();
      if (!metadata.width || !metadata.height) throw new Error("Missing image dimensions.");
      width = metadata.width;
      height = metadata.height;
    } catch {
      throw new MediaPolicyError("MALFORMED_MEDIA", "Image content is truncated or malformed.");
    }
  }
  if (input.usage === "EDITORIAL_IMAGE" && !input.altText?.trim()) {
    throw new MediaPolicyError("ALT_TEXT_REQUIRED", "Editorial images require alt text.");
  }

  const checksum = createHash("sha256").update(input.bytes).digest("hex");
  if (input.existingChecksums?.has(checksum)) throw new DuplicateMediaError(checksum);

  return { detectedMime, extension, checksum, byteSize: input.bytes.byteLength, width, height };
}
