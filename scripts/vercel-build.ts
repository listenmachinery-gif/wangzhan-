import { spawnSync } from "node:child_process";

import { shouldRunProductionMigrations } from "@/lib/deployment/production-migration-gate";
import { shouldRunProductionPasswordReset } from "@/lib/deployment/production-password-reset-gate";
import { shouldRunProductionProductsPublication } from "@/lib/deployment/production-products-publication-gate";
import { shouldRunReelShearRemoval } from "@/lib/deployment/reel-shear-removal-gate";
import { shouldRunShearingSelectorPublication } from "@/lib/deployment/shearing-selector-publication-gate";
import { shouldRunShearingRangeModelsPublication } from "@/lib/deployment/shearing-range-models-publication-gate";
import { shouldRunShearingStreamlinePublication } from "@/lib/deployment/shearing-streamline-publication-gate";
import { shouldRunShearingFaqPublication } from "@/lib/deployment/shearing-faq-publication-gate";
import { shouldRunShearingCoreComponentsPublication } from "@/lib/deployment/shearing-core-components-publication-gate";
import { shouldRunShearingOverviewPublication } from "@/lib/deployment/shearing-overview-publication-gate";
import { shouldRunUnifiedCategoryPagesPublication } from "@/lib/deployment/unified-category-pages-publication-gate";
import { shouldRunBendingOverviewPublication } from "@/lib/deployment/bending-overview-publication-gate";
import { shouldRunBendingProductRangePublication } from "@/lib/deployment/bending-product-range-publication-gate";
import { shouldRunBendingComparisonPublication } from "@/lib/deployment/bending-comparison-publication-gate";
import { shouldRunBendingTonnageCalculatorPublication } from "@/lib/deployment/bending-tonnage-calculator-publication-gate";
import { shouldRunBendingFaqPublication } from "@/lib/deployment/bending-faq-publication-gate";
import { shouldRunApplicationsStage3Release } from "@/lib/deployment/applications-stage3-release-gate";
import { shouldRunLaserOverviewPublication } from "@/lib/deployment/laser-overview-publication-gate";
import { shouldRunLaserProductRangePublication } from "@/lib/deployment/laser-product-range-publication-gate";
import { shouldRunProductDetailMigration } from "@/lib/deployment/product-detail-migration-gate";
import { shouldRunDeploymentDataTasks } from "@/lib/deployment/deployment-data-tasks-gate";
import { shouldRunHydraulicGuillotineDetailRelease } from "@/lib/deployment/hydraulic-guillotine-detail-release-gate";
import { shouldRunHydraulicSwingBeamDetailRelease } from "@/lib/deployment/hydraulic-swing-beam-detail-release-gate";
import { shouldRunEnergySavingElectricDetailRelease } from "@/lib/deployment/energy-saving-electric-detail-release-gate";
import { shouldRunFootShearDetailRelease } from "@/lib/deployment/foot-shear-detail-release-gate";
import { shouldRunBendingProductDetailRelease } from "@/lib/deployment/bending-product-detail-release-gate";
import { shouldRunJH25DetailRelease } from "@/lib/deployment/jh25-detail-release-gate";
import { isRetirementRelease } from "@/lib/deployment/product-retirement-release-gate";

function run(command: string, args: string[], environment: Record<string, string> = {}) {
  const result = spawnSync(command, args, {
    stdio: "inherit",
    env: { ...process.env, ...environment },
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

// Run only this approved catalogue maintenance on its release commit.
// Build the application first: a failed build must not delete live records.
if (isRetirementRelease(process.env)) {
  run("npm", ["run", "build"]);
  run("node", ["--conditions=react-server", "--import", "tsx", "scripts/retire-three-products.ts", "--apply"]);
  process.exit(0);
}

const deploymentDataTasksEnabled = shouldRunDeploymentDataTasks(process.env);

if (deploymentDataTasksEnabled && shouldRunApplicationsStage3Release(process.env)) {
  console.log("Applications Stage 3 production release is active.");
  const releaseEnvironment = {
    APPLICATIONS_IMPORT_ALLOW_WRITE: "true",
    APPLICATIONS_CONTENT_ALLOW_WRITE: "true",
    APPLICATIONS_CONTENT_ALLOW_PUBLISH: "true",
    ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
    ZYRON_APPLICATIONS_NAVIGATION_RELEASE: "APPROVED_2026_12_07",
  };
  run("npx", ["prisma", "migrate", "deploy"], releaseEnvironment);
  run("npx", [
    "tsx",
    "scripts/import-applications-database.ts",
    "--write",
    "--confirm-write=IMPORT_APPLICATIONS",
    "--authorize-production",
  ], releaseEnvironment);
  run("npx", [
    "tsx",
    "scripts/seed-applications-content.ts",
    "--write",
    "--publish",
    "--confirm-write=SEED_APPLICATIONS_CONTENT",
    "--authorize-production",
  ], releaseEnvironment);
  run("node", ["--conditions=react-server", "--import", "tsx", "scripts/migrate-applications-navigation.ts"], releaseEnvironment);
}

if (shouldRunProductionMigrations(process.env)) {
  console.log("Approved one-time Production migration gate is active.");
  run("npx", ["prisma", "migrate", "deploy"]);
  if (deploymentDataTasksEnabled) {
    run("npx", ["tsx", "prisma/seed-crm.ts"]);
    run("npx", ["tsx", "prisma/seed-rbac.ts"]);
    run("npm", ["run", "machine-finder:seed", "--", "--apply"]);
  }
}

if (deploymentDataTasksEnabled && shouldRunProductionPasswordReset(process.env)) {
  console.log("Approved one-time Production administrator password reset gate is active.");
  run("npx", ["tsx", "scripts/reset-admin-password.ts"]);
}

run("npm", ["run", "build"]);

if (shouldRunJH25DetailRelease(process.env)) {
  run("node", ["--conditions=react-server", "--import", "tsx", "scripts/provision-jh25-product-detail.ts", "--publish-production"]);
}

if (shouldRunHydraulicGuillotineDetailRelease(process.env)) {
  console.log("Hydraulic guillotine product detail release is active.");
  run("npm", ["run", "hydraulic-guillotine-detail:publish", "--", "--apply"]);
}

if (shouldRunHydraulicSwingBeamDetailRelease(process.env)) {
  console.log("Hydraulic swing beam product detail release is active.");
  run("npm", ["run", "hydraulic-swing-beam-detail:publish", "--", "--apply"]);
}

if (shouldRunEnergySavingElectricDetailRelease(process.env)) {
  console.log("Energy-saving electric shear product detail release is active.");
  run("npm", ["run", "energy-saving-electric-detail:publish", "--", "--apply"]);
}

if (shouldRunFootShearDetailRelease(process.env)) {
  console.log("Foot shear product detail release is active.");
  run("npm", ["run", "foot-shear-detail:publish", "--", "--apply"]);
}

if (shouldRunBendingProductDetailRelease(process.env)) {
  console.log("Seven bending product detail pages release is active.");
  run("npm", ["run", "bending-product-details:publish", "--", "--apply"]);
}

if (deploymentDataTasksEnabled && shouldRunReelShearRemoval(process.env)) {
  console.log("Approved one-time Reel Shear Beading Machine removal gate is active.");
  run("npx", ["tsx", "scripts/remove-reel-shear-product.ts", "--apply"]);
}

if (deploymentDataTasksEnabled && shouldRunProductionProductsPublication(process.env)) {
  console.log("Approved one-time Products page publication gate is active.");
  run("npm", ["run", "products:publish", "--", "--apply"]);
}

if (deploymentDataTasksEnabled && shouldRunShearingSelectorPublication(process.env)) {
  console.log("Approved one-time Shearing selector publication gate is active.");
  run("npm", ["run", "shearing-selector:publish", "--", "--apply"]);
}

if (deploymentDataTasksEnabled && shouldRunShearingRangeModelsPublication(process.env)) {
  console.log("Approved one-time Shearing range-model publication gate is active.");
  run("npm", ["run", "shearing-range-models:publish", "--", "--apply"]);
}

if (deploymentDataTasksEnabled && shouldRunShearingStreamlinePublication(process.env)) {
  console.log("Approved one-time Shearing streamline publication gate is active.");
  run("npm", ["run", "shearing-streamline:publish", "--", "--apply"]);
}

if (deploymentDataTasksEnabled && shouldRunShearingFaqPublication(process.env)) {
  console.log("Approved one-time Shearing FAQ publication gate is active.");
  run("npm", ["run", "shearing-faq:publish", "--", "--apply"]);
}

if (deploymentDataTasksEnabled && shouldRunShearingCoreComponentsPublication(process.env)) {
  console.log("Approved one-time Shearing Core Components publication gate is active.");
  run("npm", ["run", "shearing-core-components:publish", "--", "--apply"]);
}

if (deploymentDataTasksEnabled && shouldRunShearingOverviewPublication(process.env)) {
  console.log("Approved one-time Shearing overview publication gate is active.");
  run("npm", ["run", "shearing-overview:publish", "--", "--apply"]);
}

if (deploymentDataTasksEnabled && shouldRunUnifiedCategoryPagesPublication(process.env)) {
  console.log("Approved one-time unified category-page publication gate is active.");
  run("npm", ["run", "category-pages:publish-unified", "--", "--apply"]);
}

if (deploymentDataTasksEnabled && shouldRunBendingOverviewPublication(process.env)) {
  console.log("Approved one-time Bending overview publication gate is active.");
  run("npm", ["run", "bending-overview:publish", "--", "--apply"]);
}

if (deploymentDataTasksEnabled && shouldRunBendingProductRangePublication(process.env)) {
  console.log("Approved one-time Bending product range publication gate is active.");
  run("npm", ["run", "bending-product-range:publish", "--", "--apply"]);
}

if (deploymentDataTasksEnabled && shouldRunBendingComparisonPublication(process.env)) {
  console.log("Approved one-time Bending comparison publication gate is active.");
  run("npm", ["run", "bending-comparison:publish", "--", "--apply"]);
}

if (deploymentDataTasksEnabled && shouldRunBendingTonnageCalculatorPublication(process.env)) {
  console.log("Approved one-time Bending tonnage calculator publication gate is active.");
  run("npm", ["run", "bending-tonnage-calculator:publish", "--", "--apply"]);
}

if (deploymentDataTasksEnabled && shouldRunBendingFaqPublication(process.env)) {
  console.log("Approved one-time Bending FAQ publication gate is active.");
  run("npm", ["run", "bending-faq:publish", "--", "--apply"]);
}

if (deploymentDataTasksEnabled && shouldRunLaserOverviewPublication(process.env)) {
  console.log("Production Laser overview publication is active.");
  run("npm", ["run", "laser-overview:publish", "--", "--apply"]);
}

if (deploymentDataTasksEnabled && shouldRunLaserProductRangePublication(process.env)) {
  console.log("Production Laser product range publication is active.");
  run("npm", ["run", "laser-product-range:publish", "--", "--apply"]);
}

if (deploymentDataTasksEnabled && shouldRunProductDetailMigration(process.env)) {
  console.log("Production unified product detail migration is active.");
  run("npm", ["run", "product-pages:migrate", "--", "--apply", "--publish-ready"]);
}

