import type { DeploymentEnvironment } from "@/lib/deployment/production-migration-gate";

export const REEL_SHEAR_REMOVAL_APPROVAL = "APPROVED_2026_12_01";

export function shouldRunReelShearRemoval(environment: DeploymentEnvironment) {
  return environment.VERCEL_ENV === "production"
    && environment.ZYRON_REEL_SHEAR_REMOVAL === REEL_SHEAR_REMOVAL_APPROVAL;
}
