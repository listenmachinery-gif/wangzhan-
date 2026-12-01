import { spawnSync } from "node:child_process";

import { shouldRunProductionMigrations } from "@/lib/deployment/production-migration-gate";
import { shouldRunProductionPasswordReset } from "@/lib/deployment/production-password-reset-gate";
import { shouldRunProductionProductsPublication } from "@/lib/deployment/production-products-publication-gate";
import { shouldRunReelShearRemoval } from "@/lib/deployment/reel-shear-removal-gate";
import { shouldPublishShearingSeriesPage } from "@/lib/deployment/shearing-series-publication-gate";

function run(command: string, args: string[]) {
  const result = spawnSync(command, args, { stdio: "inherit", env: process.env });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

if (shouldRunProductionMigrations(process.env)) {
  console.log("Approved one-time Production migration gate is active.");
  run("npx", ["prisma", "migrate", "deploy"]);
  run("npx", ["tsx", "prisma/seed-crm.ts"]);
  run("npx", ["tsx", "prisma/seed-rbac.ts"]);
  run("npm", ["run", "machine-finder:seed", "--", "--apply"]);
}

if (shouldRunProductionPasswordReset(process.env)) {
  console.log("Approved one-time Production administrator password reset gate is active.");
  run("npx", ["tsx", "scripts/reset-admin-password.ts"]);
}

run("npm", ["run", "build"]);

if (shouldRunReelShearRemoval(process.env)) {
  console.log("Approved one-time Reel Shear Beading Machine removal gate is active.");
  run("npx", ["tsx", "scripts/remove-reel-shear-product.ts", "--apply"]);
}

if (shouldRunProductionProductsPublication(process.env)) {
  console.log("Approved one-time Products page publication gate is active.");
  run("npm", ["run", "products:publish", "--", "--apply"]);
}

if (shouldPublishShearingSeriesPage(process.env)) {
  console.log("Approved one-time Shearing Machines series page publication gate is active.");
  run("node", ["--conditions=react-server", "--import", "tsx", "scripts/publish-shearing-series-page.ts", "--apply"]);
}
