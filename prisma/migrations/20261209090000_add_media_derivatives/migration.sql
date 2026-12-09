CREATE TABLE "MediaDerivative" (
    "id" TEXT NOT NULL,
    "mediaAssetId" TEXT NOT NULL,
    "variant" TEXT NOT NULL DEFAULT 'WEB_OPTIMIZED',
    "objectKey" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "byteSize" INTEGER NOT NULL,
    "checksum" TEXT NOT NULL,
    "width" INTEGER,
    "height" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MediaDerivative_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "MediaDerivative_objectKey_key" ON "MediaDerivative"("objectKey");
CREATE UNIQUE INDEX "MediaDerivative_mediaAssetId_variant_key" ON "MediaDerivative"("mediaAssetId", "variant");
CREATE INDEX "MediaDerivative_mediaAssetId_idx" ON "MediaDerivative"("mediaAssetId");

ALTER TABLE "MediaDerivative"
ADD CONSTRAINT "MediaDerivative_mediaAssetId_fkey"
FOREIGN KEY ("mediaAssetId") REFERENCES "MediaAsset"("id") ON DELETE CASCADE ON UPDATE CASCADE;
