import { NextRequest } from "next/server";
import sharp from "sharp";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  findFirst: vi.fn(),
  get: vi.fn(),
  getSignedUrl: vi.fn(),
  put: vi.fn(),
  upsert: vi.fn(),
}));

vi.mock("@/lib/db/client", () => ({
  db: {
    mediaAsset: { findFirst: mocks.findFirst },
    mediaDerivative: { upsert: mocks.upsert },
  },
}));

vi.mock("@/lib/storage", () => ({
  getStorageAdapter: () => ({ get: mocks.get, getSignedUrl: mocks.getSignedUrl, put: mocks.put }),
}));

import { GET } from "@/app/api/media/[id]/route";

describe("public media route", () => {
  beforeEach(() => vi.clearAllMocks());

  it("serves the optimized derivative with immutable CDN caching", async () => {
    mocks.findFirst.mockResolvedValue({
      objectKey: "media/original.png",
      mimeType: "image/png",
      checksum: "original-checksum",
      derivatives: [{ objectKey: "media/original.optimized.webp", mimeType: "image/webp", checksum: "web-checksum" }],
    });
    mocks.get.mockResolvedValue({ body: new Uint8Array([1, 2, 3]), contentType: "image/webp" });

    const response = await GET(
      new NextRequest("https://www.zyroncnc.com/api/media/media-id"),
      { params: Promise.resolve({ id: "media-id" }) },
    );

    expect(mocks.get).toHaveBeenCalledWith("media/original.optimized.webp");
    expect(response.headers.get("content-type")).toBe("image/webp");
    expect(response.headers.get("cache-control")).toContain("immutable");
    expect(response.headers.get("etag")).toBe('"web-checksum"');
  });

  it("falls back to the original for legacy assets without a derivative", async () => {
    mocks.findFirst.mockResolvedValue({
      objectKey: "media/original.png",
      mimeType: "image/png",
      checksum: "original-checksum",
      derivatives: [],
    });
    mocks.get.mockResolvedValue({ body: new Uint8Array([4]), contentType: "image/png" });

    const response = await GET(
      new NextRequest("https://www.zyroncnc.com/api/media/media-id"),
      { params: Promise.resolve({ id: "media-id" }) },
    );

    expect(mocks.get).toHaveBeenCalledWith("media/original.png");
    expect(response.headers.get("content-type")).toBe("image/png");
  });

  it("serves SVG with a restrictive document policy", async () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><path d="M0 0h10v10H0z" /></svg>');
    mocks.findFirst.mockResolvedValue({
      id: "svg-id",
      objectKey: "media/diagram.svg",
      mimeType: "image/svg+xml",
      checksum: "svg-checksum",
      derivatives: [],
    });
    mocks.get.mockResolvedValue({ body: svg, contentType: "image/svg+xml" });

    const response = await GET(
      new NextRequest("https://www.zyroncnc.com/api/media/svg-id"),
      { params: Promise.resolve({ id: "svg-id" }) },
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/svg+xml");
    expect(response.headers.get("content-security-policy")).toContain("sandbox");
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
  });

  it("does not redirect legacy SVG assets to object storage", async () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" />');
    mocks.findFirst
      .mockRejectedValueOnce(Object.assign(new Error("MediaDerivative table does not exist"), { code: "P2021" }))
      .mockResolvedValueOnce({
        id: "svg-id",
        objectKey: "media/diagram.svg",
        mimeType: "image/svg+xml",
        checksum: "svg-checksum",
      });
    mocks.get.mockResolvedValue({ body: svg, contentType: "image/svg+xml" });

    const response = await GET(
      new NextRequest("https://www.zyroncnc.com/api/media/svg-id"),
      { params: Promise.resolve({ id: "svg-id" }) },
    );

    expect(mocks.getSignedUrl).not.toHaveBeenCalled();
    expect(mocks.get).toHaveBeenCalledWith("media/diagram.svg");
    expect(response.status).toBe(200);
  });

  it("optimizes and persists a legacy transparent asset before sending it to the browser", async () => {
    const source = await sharp({
      create: { width: 900, height: 700, channels: 4, background: { r: 80, g: 90, b: 100, alpha: 0.4 } },
    }).png().toBuffer();
    mocks.findFirst.mockResolvedValue({
      id: "media-id",
      objectKey: "media/original.png",
      mimeType: "image/png",
      checksum: "original-checksum",
      derivatives: [],
    });
    mocks.get.mockResolvedValue({ body: source, contentType: "image/png" });
    mocks.put.mockResolvedValue(undefined);
    mocks.upsert.mockResolvedValue({ id: "derivative" });

    const response = await GET(
      new NextRequest("https://www.zyroncnc.com/api/media/media-id"),
      { params: Promise.resolve({ id: "media-id" }) },
    );

    expect(response.headers.get("content-type")).toBe("image/webp");
    expect(mocks.put).toHaveBeenCalledWith(expect.objectContaining({ contentType: "image/webp" }));
    expect(mocks.upsert).toHaveBeenCalled();
    expect((await response.arrayBuffer()).byteLength).toBeLessThan(source.byteLength);
  });

  it("serves the original signed URL while the derivative migration is not installed", async () => {
    mocks.findFirst
      .mockRejectedValueOnce(Object.assign(new Error("MediaDerivative table does not exist"), { code: "P2021" }))
      .mockResolvedValueOnce({
        id: "media-id",
        objectKey: "media/original.png",
        mimeType: "image/png",
        checksum: "original-checksum",
      });
    mocks.getSignedUrl.mockResolvedValue("https://storage.example.com/media/original.png?signature=valid");

    const response = await GET(
      new NextRequest("https://www.zyroncnc.com/api/media/media-id"),
      { params: Promise.resolve({ id: "media-id" }) },
    );

    expect(mocks.findFirst).toHaveBeenCalledTimes(2);
    expect(mocks.getSignedUrl).toHaveBeenCalledWith("media/original.png");
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toContain("storage.example.com/media/original.png");
  });

  it("serves a cached thumbnail instead of redirecting a legacy asset to the full original", async () => {
    const source = await sharp({
      create: { width: 1536, height: 1024, channels: 4, background: { r: 80, g: 90, b: 100, alpha: 0.4 } },
    }).png().toBuffer();
    mocks.findFirst
      .mockRejectedValueOnce(Object.assign(new Error("MediaDerivative table does not exist"), { code: "P2021" }))
      .mockResolvedValueOnce({
        id: "media-id",
        objectKey: "media/original.png",
        mimeType: "image/png",
        checksum: "original-checksum",
      });
    mocks.get.mockResolvedValue({ body: source, contentType: "image/png" });

    const response = await GET(
      new NextRequest("https://www.zyroncnc.com/api/media/media-id?variant=thumbnail"),
      { params: Promise.resolve({ id: "media-id" }) },
    );

    expect(mocks.getSignedUrl).not.toHaveBeenCalled();
    expect(mocks.get).toHaveBeenCalledWith("media/original.png");
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/webp");
    expect(response.headers.get("cache-control")).toContain("s-maxage=31536000");
    const metadata = await sharp(Buffer.from(await response.arrayBuffer())).metadata();
    expect(Math.max(metadata.width ?? 0, metadata.height ?? 0)).toBeLessThanOrEqual(960);
  });
});
