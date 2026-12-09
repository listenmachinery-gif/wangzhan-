export type StoragePutInput = {
  key: string;
  body: Uint8Array;
  contentType: string;
  cacheControl?: string;
};

export type StorageGetResult = {
  body: Uint8Array;
  contentType: string;
  cacheControl?: string;
};

export interface StorageAdapter {
  put(input: StoragePutInput): Promise<void>;
  get(key: string): Promise<StorageGetResult>;
  getSignedUrl(key: string, expiresInSeconds?: number): Promise<string>;
  delete(key: string): Promise<void>;
}
