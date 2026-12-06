-- CreateEnum
CREATE TYPE "ApplicationEntityType" AS ENUM (
  'HUB',
  'INDUSTRY_DIRECTORY',
  'INDUSTRY',
  'PRODUCT',
  'PROCESS_DIRECTORY',
  'PROCESS',
  'SOLUTION'
);

-- CreateTable
CREATE TABLE "ApplicationContentDocument" (
  "id" TEXT NOT NULL,
  "key" TEXT NOT NULL,
  "entityType" "ApplicationEntityType" NOT NULL,
  "entityId" TEXT NOT NULL,
  "locale" TEXT NOT NULL DEFAULT 'en',
  "pathname" TEXT NOT NULL,
  "draftContent" JSONB NOT NULL,
  "publishedContent" JSONB,
  "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
  "version" INTEGER NOT NULL DEFAULT 1,
  "publishedVersion" INTEGER,
  "publishedAt" TIMESTAMP(3),
  "scheduledAt" TIMESTAMP(3),
  "coverMediaId" TEXT,
  "archivedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "ApplicationContentDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApplicationContentVersion" (
  "id" TEXT NOT NULL,
  "documentId" TEXT NOT NULL,
  "version" INTEGER NOT NULL,
  "snapshot" JSONB NOT NULL,
  "action" TEXT NOT NULL,
  "createdById" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "publishedAt" TIMESTAMP(3),

  CONSTRAINT "ApplicationContentVersion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ApplicationContentDocument_key_key" ON "ApplicationContentDocument"("key");
CREATE UNIQUE INDEX "ApplicationContentDocument_pathname_key" ON "ApplicationContentDocument"("pathname");
CREATE UNIQUE INDEX "ApplicationContentDocument_entityType_entityId_locale_key" ON "ApplicationContentDocument"("entityType", "entityId", "locale");
CREATE INDEX "ApplicationContentDocument_status_entityType_locale_updatedAt_idx" ON "ApplicationContentDocument"("status", "entityType", "locale", "updatedAt");
CREATE INDEX "ApplicationContentDocument_coverMediaId_idx" ON "ApplicationContentDocument"("coverMediaId");
CREATE UNIQUE INDEX "ApplicationContentVersion_documentId_version_key" ON "ApplicationContentVersion"("documentId", "version");
CREATE INDEX "ApplicationContentVersion_documentId_createdAt_idx" ON "ApplicationContentVersion"("documentId", "createdAt");
CREATE INDEX "ApplicationContentVersion_createdById_createdAt_idx" ON "ApplicationContentVersion"("createdById", "createdAt");

-- AddForeignKey
ALTER TABLE "ApplicationContentDocument" ADD CONSTRAINT "ApplicationContentDocument_coverMediaId_fkey" FOREIGN KEY ("coverMediaId") REFERENCES "MediaAsset"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ApplicationContentVersion" ADD CONSTRAINT "ApplicationContentVersion_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "ApplicationContentDocument"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ApplicationContentVersion" ADD CONSTRAINT "ApplicationContentVersion_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
