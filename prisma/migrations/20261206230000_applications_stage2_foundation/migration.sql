-- CreateEnum
CREATE TYPE "ApplicationReviewStatus" AS ENUM ('DRAFT', 'REVIEW_REQUIRED', 'VERIFIED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "ApplicationImportStatus" AS ENUM ('PLANNED', 'APPLIED', 'ROLLED_BACK', 'FAILED');

-- CreateTable
CREATE TABLE "ApplicationIndustry" (
    "id" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameZh" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "summary" TEXT,
    "overview" TEXT,
    "seoTitle" TEXT,
    "metaDescription" TEXT,
    "heroMediaId" TEXT,
    "displayOrder" INTEGER NOT NULL,
    "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
    "reviewStatus" "ApplicationReviewStatus" NOT NULL DEFAULT 'REVIEW_REQUIRED',
    "sourceData" JSONB NOT NULL,
    "sourceHash" TEXT NOT NULL,
    "sourceVersion" TEXT NOT NULL,
    "importedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ApplicationIndustry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApplicationProduct" (
    "id" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameZh" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "summary" TEXT,
    "overview" TEXT,
    "components" JSONB,
    "materials" JSONB,
    "technicalChallenges" JSONB,
    "seoTitle" TEXT,
    "metaDescription" TEXT,
    "heroMediaId" TEXT,
    "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
    "reviewStatus" "ApplicationReviewStatus" NOT NULL DEFAULT 'REVIEW_REQUIRED',
    "sourceData" JSONB NOT NULL,
    "sourceHash" TEXT NOT NULL,
    "sourceVersion" TEXT NOT NULL,
    "importedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ApplicationProduct_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApplicationIndustryProduct" (
    "id" TEXT NOT NULL,
    "sourceProductId" TEXT NOT NULL,
    "industryId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "sourceNameEn" TEXT NOT NULL,
    "sourceNameZh" TEXT NOT NULL,
    "sourceSlug" TEXT NOT NULL,
    "sourceUrl" TEXT NOT NULL,
    "processRouteOriginal" TEXT NOT NULL,
    "material" TEXT,
    "typicalThicknessMm" TEXT,
    "typicalDimensionsMm" TEXT,
    "precisionRequirement" TEXT,
    "primarySeoKeyword" TEXT,
    "seoTitle" TEXT,
    "metaDescription" TEXT,
    "imageUrl" TEXT,
    "imageAlt" TEXT,
    "summary" TEXT,
    "overview" TEXT,
    "components" JSONB,
    "technicalChallenges" JSONB,
    "sourceNote" TEXT,
    "engineeringNote" TEXT,
    "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
    "reviewStatus" "ApplicationReviewStatus" NOT NULL DEFAULT 'REVIEW_REQUIRED',
    "sourceData" JSONB NOT NULL,
    "sourceHash" TEXT NOT NULL,
    "sourceVersion" TEXT NOT NULL,
    "importedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ApplicationIndustryProduct_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApplicationProcess" (
    "code" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameZh" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "equipmentZh" TEXT,
    "equipmentEnOptions" JSONB NOT NULL,
    "notes" TEXT,
    "displayOrder" INTEGER NOT NULL,
    "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
    "reviewStatus" "ApplicationReviewStatus" NOT NULL DEFAULT 'REVIEW_REQUIRED',
    "sourceData" JSONB NOT NULL,
    "sourceHash" TEXT NOT NULL,
    "sourceVersion" TEXT NOT NULL,
    "importedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ApplicationProcess_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "ApplicationProcessStep" (
    "id" TEXT NOT NULL,
    "membershipId" TEXT NOT NULL,
    "processCode" TEXT NOT NULL,
    "stageOrder" INTEGER NOT NULL,
    "alternativeGroup" TEXT NOT NULL,
    "alternativeOption" INTEGER NOT NULL,
    "choiceType" TEXT NOT NULL,
    "sourceProcessNameEn" TEXT NOT NULL,
    "sourceProcessNameZh" TEXT NOT NULL,
    "stageDescription" TEXT,
    "inputGeometry" TEXT,
    "outputGeometry" TEXT,
    "recommendedEquipmentCategory" TEXT,
    "notes" TEXT,
    "engineeringReviewRequired" BOOLEAN NOT NULL DEFAULT true,
    "reviewStatus" "ApplicationReviewStatus" NOT NULL DEFAULT 'REVIEW_REQUIRED',
    "sourceData" JSONB NOT NULL,
    "sourceHash" TEXT NOT NULL,
    "sourceVersion" TEXT NOT NULL,
    "importedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ApplicationProcessStep_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApplicationEquipmentCandidate" (
    "id" TEXT NOT NULL,
    "stepId" TEXT NOT NULL,
    "membershipId" TEXT NOT NULL,
    "processCode" TEXT NOT NULL,
    "equipmentNameEn" TEXT NOT NULL,
    "relationship" TEXT NOT NULL,
    "catalogProductId" TEXT,
    "catalogModelId" TEXT,
    "verificationStatus" "MachineFinderRecordStatus" NOT NULL DEFAULT 'DRAFT',
    "selectionConditions" TEXT,
    "notes" TEXT,
    "sourceIsZyronProduct" TEXT,
    "sourceData" JSONB NOT NULL,
    "sourceHash" TEXT NOT NULL,
    "sourceVersion" TEXT NOT NULL,
    "importedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ApplicationEquipmentCandidate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApplicationSolution" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT,
    "description" TEXT,
    "inputMaterial" JSONB,
    "finishedPart" JSONB,
    "optionalEquipment" JSONB,
    "qualityRisks" JSONB,
    "proposalConfig" JSONB,
    "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
    "reviewStatus" "ApplicationReviewStatus" NOT NULL DEFAULT 'REVIEW_REQUIRED',
    "sourceData" JSONB NOT NULL,
    "sourceHash" TEXT NOT NULL,
    "sourceVersion" TEXT NOT NULL,
    "importedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ApplicationSolution_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApplicationSolutionIndustry" (
    "solutionId" TEXT NOT NULL,
    "industryId" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ApplicationSolutionIndustry_pkey" PRIMARY KEY ("solutionId","industryId")
);

-- CreateTable
CREATE TABLE "ApplicationSolutionProduct" (
    "solutionId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ApplicationSolutionProduct_pkey" PRIMARY KEY ("solutionId","productId")
);

-- CreateTable
CREATE TABLE "ApplicationSolutionStation" (
    "id" TEXT NOT NULL,
    "solutionId" TEXT NOT NULL,
    "processCode" TEXT NOT NULL,
    "equipmentCandidateId" TEXT,
    "position" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "inputDescription" TEXT,
    "operationDescription" TEXT,
    "outputDescription" TEXT,
    "required" BOOLEAN NOT NULL DEFAULT true,
    "sourceData" JSONB NOT NULL,
    "sourceHash" TEXT NOT NULL,
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ApplicationSolutionStation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApplicationImportBatch" (
    "id" TEXT NOT NULL,
    "dataset" TEXT NOT NULL,
    "sourceVersion" TEXT NOT NULL,
    "sourceChecksum" TEXT NOT NULL,
    "status" "ApplicationImportStatus" NOT NULL DEFAULT 'PLANNED',
    "writeMode" BOOLEAN NOT NULL DEFAULT false,
    "report" JSONB NOT NULL,
    "appliedAt" TIMESTAMP(3),
    "rolledBackAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ApplicationImportBatch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApplicationImportChange" (
    "id" TEXT NOT NULL,
    "batchId" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "beforeSource" JSONB,
    "afterSource" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ApplicationImportChange_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ApplicationIndustry_slug_key" ON "ApplicationIndustry"("slug");

-- CreateIndex
CREATE INDEX "ApplicationIndustry_status_displayOrder_idx" ON "ApplicationIndustry"("status", "displayOrder");

-- CreateIndex
CREATE INDEX "ApplicationIndustry_reviewStatus_updatedAt_idx" ON "ApplicationIndustry"("reviewStatus", "updatedAt");

-- CreateIndex
CREATE UNIQUE INDEX "ApplicationProduct_slug_key" ON "ApplicationProduct"("slug");

-- CreateIndex
CREATE INDEX "ApplicationProduct_status_updatedAt_idx" ON "ApplicationProduct"("status", "updatedAt");

-- CreateIndex
CREATE INDEX "ApplicationProduct_reviewStatus_updatedAt_idx" ON "ApplicationProduct"("reviewStatus", "updatedAt");

-- CreateIndex
CREATE UNIQUE INDEX "ApplicationIndustryProduct_sourceProductId_key" ON "ApplicationIndustryProduct"("sourceProductId");

-- CreateIndex
CREATE INDEX "ApplicationIndustryProduct_industryId_status_updatedAt_idx" ON "ApplicationIndustryProduct"("industryId", "status", "updatedAt");

-- CreateIndex
CREATE INDEX "ApplicationIndustryProduct_productId_status_updatedAt_idx" ON "ApplicationIndustryProduct"("productId", "status", "updatedAt");

-- CreateIndex
CREATE INDEX "ApplicationIndustryProduct_reviewStatus_updatedAt_idx" ON "ApplicationIndustryProduct"("reviewStatus", "updatedAt");

-- CreateIndex
CREATE UNIQUE INDEX "ApplicationIndustryProduct_industryId_sourceSlug_key" ON "ApplicationIndustryProduct"("industryId", "sourceSlug");

-- CreateIndex
CREATE UNIQUE INDEX "ApplicationProcess_slug_key" ON "ApplicationProcess"("slug");

-- CreateIndex
CREATE INDEX "ApplicationProcess_status_displayOrder_idx" ON "ApplicationProcess"("status", "displayOrder");

-- CreateIndex
CREATE INDEX "ApplicationProcess_reviewStatus_updatedAt_idx" ON "ApplicationProcess"("reviewStatus", "updatedAt");

-- CreateIndex
CREATE INDEX "ApplicationProcessStep_membershipId_stageOrder_idx" ON "ApplicationProcessStep"("membershipId", "stageOrder");

-- CreateIndex
CREATE INDEX "ApplicationProcessStep_processCode_reviewStatus_idx" ON "ApplicationProcessStep"("processCode", "reviewStatus");

-- CreateIndex
CREATE UNIQUE INDEX "ApplicationProcessStep_membershipId_stageOrder_alternativeO_key" ON "ApplicationProcessStep"("membershipId", "stageOrder", "alternativeOption");

-- CreateIndex
CREATE INDEX "ApplicationEquipmentCandidate_stepId_verificationStatus_idx" ON "ApplicationEquipmentCandidate"("stepId", "verificationStatus");

-- CreateIndex
CREATE INDEX "ApplicationEquipmentCandidate_membershipId_processCode_idx" ON "ApplicationEquipmentCandidate"("membershipId", "processCode");

-- CreateIndex
CREATE INDEX "ApplicationEquipmentCandidate_catalogProductId_idx" ON "ApplicationEquipmentCandidate"("catalogProductId");

-- CreateIndex
CREATE INDEX "ApplicationEquipmentCandidate_catalogModelId_idx" ON "ApplicationEquipmentCandidate"("catalogModelId");

-- CreateIndex
CREATE UNIQUE INDEX "ApplicationSolution_slug_key" ON "ApplicationSolution"("slug");

-- CreateIndex
CREATE INDEX "ApplicationSolution_status_updatedAt_idx" ON "ApplicationSolution"("status", "updatedAt");

-- CreateIndex
CREATE INDEX "ApplicationSolution_reviewStatus_updatedAt_idx" ON "ApplicationSolution"("reviewStatus", "updatedAt");

-- CreateIndex
CREATE INDEX "ApplicationSolutionIndustry_industryId_position_idx" ON "ApplicationSolutionIndustry"("industryId", "position");

-- CreateIndex
CREATE INDEX "ApplicationSolutionProduct_productId_position_idx" ON "ApplicationSolutionProduct"("productId", "position");

-- CreateIndex
CREATE INDEX "ApplicationSolutionStation_processCode_idx" ON "ApplicationSolutionStation"("processCode");

-- CreateIndex
CREATE INDEX "ApplicationSolutionStation_equipmentCandidateId_idx" ON "ApplicationSolutionStation"("equipmentCandidateId");

-- CreateIndex
CREATE UNIQUE INDEX "ApplicationSolutionStation_solutionId_position_key" ON "ApplicationSolutionStation"("solutionId", "position");

-- CreateIndex
CREATE INDEX "ApplicationImportBatch_sourceChecksum_createdAt_idx" ON "ApplicationImportBatch"("sourceChecksum", "createdAt");

-- CreateIndex
CREATE INDEX "ApplicationImportBatch_status_createdAt_idx" ON "ApplicationImportBatch"("status", "createdAt");

-- CreateIndex
CREATE INDEX "ApplicationImportChange_batchId_entityType_idx" ON "ApplicationImportChange"("batchId", "entityType");

-- CreateIndex
CREATE INDEX "ApplicationImportChange_entityType_entityId_createdAt_idx" ON "ApplicationImportChange"("entityType", "entityId", "createdAt");

-- AddForeignKey
ALTER TABLE "ApplicationIndustryProduct" ADD CONSTRAINT "ApplicationIndustryProduct_industryId_fkey" FOREIGN KEY ("industryId") REFERENCES "ApplicationIndustry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicationIndustryProduct" ADD CONSTRAINT "ApplicationIndustryProduct_productId_fkey" FOREIGN KEY ("productId") REFERENCES "ApplicationProduct"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicationProcessStep" ADD CONSTRAINT "ApplicationProcessStep_membershipId_fkey" FOREIGN KEY ("membershipId") REFERENCES "ApplicationIndustryProduct"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicationProcessStep" ADD CONSTRAINT "ApplicationProcessStep_processCode_fkey" FOREIGN KEY ("processCode") REFERENCES "ApplicationProcess"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicationEquipmentCandidate" ADD CONSTRAINT "ApplicationEquipmentCandidate_stepId_fkey" FOREIGN KEY ("stepId") REFERENCES "ApplicationProcessStep"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicationEquipmentCandidate" ADD CONSTRAINT "ApplicationEquipmentCandidate_membershipId_fkey" FOREIGN KEY ("membershipId") REFERENCES "ApplicationIndustryProduct"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicationEquipmentCandidate" ADD CONSTRAINT "ApplicationEquipmentCandidate_catalogProductId_fkey" FOREIGN KEY ("catalogProductId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicationEquipmentCandidate" ADD CONSTRAINT "ApplicationEquipmentCandidate_catalogModelId_fkey" FOREIGN KEY ("catalogModelId") REFERENCES "ProductModel"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicationSolutionIndustry" ADD CONSTRAINT "ApplicationSolutionIndustry_solutionId_fkey" FOREIGN KEY ("solutionId") REFERENCES "ApplicationSolution"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicationSolutionIndustry" ADD CONSTRAINT "ApplicationSolutionIndustry_industryId_fkey" FOREIGN KEY ("industryId") REFERENCES "ApplicationIndustry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicationSolutionProduct" ADD CONSTRAINT "ApplicationSolutionProduct_solutionId_fkey" FOREIGN KEY ("solutionId") REFERENCES "ApplicationSolution"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicationSolutionProduct" ADD CONSTRAINT "ApplicationSolutionProduct_productId_fkey" FOREIGN KEY ("productId") REFERENCES "ApplicationProduct"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicationSolutionStation" ADD CONSTRAINT "ApplicationSolutionStation_solutionId_fkey" FOREIGN KEY ("solutionId") REFERENCES "ApplicationSolution"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicationSolutionStation" ADD CONSTRAINT "ApplicationSolutionStation_processCode_fkey" FOREIGN KEY ("processCode") REFERENCES "ApplicationProcess"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicationSolutionStation" ADD CONSTRAINT "ApplicationSolutionStation_equipmentCandidateId_fkey" FOREIGN KEY ("equipmentCandidateId") REFERENCES "ApplicationEquipmentCandidate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicationImportChange" ADD CONSTRAINT "ApplicationImportChange_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "ApplicationImportBatch"("id") ON DELETE CASCADE ON UPDATE CASCADE;
