import type { Principal } from "@/lib/auth/permissions";
import { MediaService } from "@/lib/services/media-service";
import type { StorageAdapter, StoragePutInput } from "@/lib/storage/storage-adapter";
import { describe, expect, it, vi } from "vitest";

const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  "base64",
);

class TestStorage implements StorageAdapter {
  readonly objects = new Map<string, StoragePutInput>();

  async put(input: StoragePutInput) {
    this.objects.set(input.key, input);
  }

  async get(key: string) {
    const object = this.objects.get(key);
    if (!object) throw new Error("missing object");
    return { body: object.body, contentType: object.contentType };
  }

  async getSignedUrl(key: string) {
    return `https://storage.test/${encodeURIComponent(key)}`;
  }

  async delete(key: string) {
    this.objects.delete(key);
  }
}

describe("MediaService legacy production schema compatibility", () => {
  it("accepts an image upload when the media derivative table is not installed yet", async () => {
    const asset = {
      id: "media-1",
      objectKey: "media/2026/12/10/media-1.png",
      originalName: "machine.png",
      mimeType: "image/png",
      byteSize: png.byteLength,
      checksum: "checksum",
      usage: "EDITORIAL_IMAGE",
      altText: "Industrial machine",
      category: "products",
      width: 1,
      height: 1,
      lifecycleStatus: "ACTIVE",
      uploadedById: "admin-1",
    };
    const transaction = {
      mediaAsset: { create: vi.fn().mockResolvedValue(asset) },
      auditLog: { create: vi.fn().mockResolvedValue({ id: "audit-1" }) },
    };
    const database = {
      mediaAsset: { findUnique: vi.fn().mockResolvedValue(null) },
      mediaDerivative: {
        count: vi.fn().mockRejectedValue(
          Object.assign(new Error("MediaDerivative table does not exist"), { code: "P2021" }),
        ),
      },
      $transaction: vi.fn(async (callback: (client: typeof transaction) => unknown) => callback(transaction)),
    };
    const principal: Principal = {
      id: "admin-1",
      email: "admin@zyron.test",
      name: "Admin",
      roles: ["SUPER_ADMIN"],
    };
    const storage = new TestStorage();
    const service = new MediaService(storage, database as never);

    await expect(service.createUpload(principal, {
      filename: "machine.png",
      declaredMime: "image/png",
      bytes: png,
      altText: "Industrial machine",
      category: "products",
      usage: "EDITORIAL_IMAGE",
    })).resolves.toMatchObject({ id: "media-1" });

    expect(database.mediaDerivative.count).toHaveBeenCalledOnce();
    expect(storage.objects).toHaveLength(1);
    expect(transaction.mediaAsset.create).toHaveBeenCalledOnce();
    expect(transaction.auditLog.create).toHaveBeenCalledOnce();
  });
});
