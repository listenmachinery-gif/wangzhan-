-- Additive Machine Finder configuration. Existing catalogue data is unchanged.
CREATE TYPE "MachineFinderRecordStatus" AS ENUM ('DRAFT', 'VERIFIED', 'DISABLED');

CREATE TABLE "MachineFinderSettings" (
  "id" TEXT NOT NULL,
  "key" TEXT NOT NULL DEFAULT 'products',
  "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
  "draftContent" JSONB NOT NULL,
  "publishedContent" JSONB,
  "version" INTEGER NOT NULL DEFAULT 1,
  "publishedVersion" INTEGER,
  "publishedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "MachineFinderSettings_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "MachineFinderProductConfig" (
  "id" TEXT NOT NULL,
  "productId" TEXT NOT NULL,
  "enabled" BOOLEAN NOT NULL DEFAULT false,
  "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
  "title" TEXT,
  "description" TEXT,
  "imagePath" TEXT,
  "version" INTEGER NOT NULL DEFAULT 1,
  "publishedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "MachineFinderProductConfig_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "MachineSelectionField" (
  "id" TEXT NOT NULL,
  "configId" TEXT NOT NULL,
  "key" TEXT NOT NULL,
  "label" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "unit" TEXT NOT NULL DEFAULT '',
  "operator" TEXT NOT NULL,
  "required" BOOLEAN NOT NULL DEFAULT true,
  "options" JSONB NOT NULL,
  "placeholder" TEXT NOT NULL DEFAULT '',
  "position" INTEGER NOT NULL DEFAULT 0,
  "status" "MachineFinderRecordStatus" NOT NULL DEFAULT 'DRAFT',
  "version" INTEGER NOT NULL DEFAULT 1,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "MachineSelectionField_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "MachineCapabilityEnvelope" (
  "id" TEXT NOT NULL,
  "modelId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "context" JSONB NOT NULL,
  "criteria" JSONB NOT NULL,
  "status" "MachineFinderRecordStatus" NOT NULL DEFAULT 'DRAFT',
  "evidence" JSONB,
  "priority" INTEGER NOT NULL DEFAULT 0,
  "version" INTEGER NOT NULL DEFAULT 1,
  "verifiedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "MachineCapabilityEnvelope_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "MachineSearchAlias" (
  "id" TEXT NOT NULL,
  "targetType" TEXT NOT NULL,
  "targetId" TEXT NOT NULL,
  "alias" TEXT NOT NULL,
  "normalizedAlias" TEXT NOT NULL,
  "status" "MachineFinderRecordStatus" NOT NULL DEFAULT 'DRAFT',
  "position" INTEGER NOT NULL DEFAULT 0,
  "version" INTEGER NOT NULL DEFAULT 1,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "MachineSearchAlias_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "MachineFinderEvent" (
  "id" TEXT NOT NULL,
  "eventKey" TEXT NOT NULL,
  "sessionHash" TEXT,
  "type" TEXT NOT NULL,
  "categoryKey" TEXT,
  "productId" TEXT,
  "modelId" TEXT,
  "query" TEXT,
  "input" JSONB,
  "result" JSONB,
  "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "MachineFinderEvent_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "MachineFinderSettings_key_key" ON "MachineFinderSettings"("key");
CREATE INDEX "MachineFinderSettings_status_updatedAt_idx" ON "MachineFinderSettings"("status", "updatedAt");
CREATE UNIQUE INDEX "MachineFinderProductConfig_productId_key" ON "MachineFinderProductConfig"("productId");
CREATE INDEX "MachineFinderProductConfig_status_enabled_updatedAt_idx" ON "MachineFinderProductConfig"("status", "enabled", "updatedAt");
CREATE UNIQUE INDEX "MachineSelectionField_configId_key_key" ON "MachineSelectionField"("configId", "key");
CREATE UNIQUE INDEX "MachineSelectionField_configId_position_key" ON "MachineSelectionField"("configId", "position");
CREATE INDEX "MachineSelectionField_configId_status_position_idx" ON "MachineSelectionField"("configId", "status", "position");
CREATE UNIQUE INDEX "MachineCapabilityEnvelope_modelId_name_key" ON "MachineCapabilityEnvelope"("modelId", "name");
CREATE INDEX "MachineCapabilityEnvelope_modelId_status_priority_idx" ON "MachineCapabilityEnvelope"("modelId", "status", "priority");
CREATE UNIQUE INDEX "MachineSearchAlias_targetType_targetId_normalizedAlias_key" ON "MachineSearchAlias"("targetType", "targetId", "normalizedAlias");
CREATE INDEX "MachineSearchAlias_targetType_targetId_status_position_idx" ON "MachineSearchAlias"("targetType", "targetId", "status", "position");
CREATE UNIQUE INDEX "MachineFinderEvent_eventKey_key" ON "MachineFinderEvent"("eventKey");
CREATE INDEX "MachineFinderEvent_type_occurredAt_idx" ON "MachineFinderEvent"("type", "occurredAt");
CREATE INDEX "MachineFinderEvent_categoryKey_occurredAt_idx" ON "MachineFinderEvent"("categoryKey", "occurredAt");
CREATE INDEX "MachineFinderEvent_productId_occurredAt_idx" ON "MachineFinderEvent"("productId", "occurredAt");

ALTER TABLE "MachineFinderProductConfig" ADD CONSTRAINT "MachineFinderProductConfig_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MachineSelectionField" ADD CONSTRAINT "MachineSelectionField_configId_fkey" FOREIGN KEY ("configId") REFERENCES "MachineFinderProductConfig"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MachineCapabilityEnvelope" ADD CONSTRAINT "MachineCapabilityEnvelope_modelId_fkey" FOREIGN KEY ("modelId") REFERENCES "ProductModel"("id") ON DELETE CASCADE ON UPDATE CASCADE;
