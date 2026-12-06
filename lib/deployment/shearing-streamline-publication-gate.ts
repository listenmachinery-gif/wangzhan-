import type { DeploymentEnvironment } from "@/lib/deployment/production-migration-gate";

export const SHEARING_STREAMLINE_RELEASE_APPROVAL = "APPROVED_2026_12_03_STREAMLINE";

export function shouldRunShearingStreamlinePublication(environment: DeploymentEnvironment) {
  return environment.VERCEL_ENV === "production"
    && environment.ZYRON_PRODUCTION_CHANGE_AUTHORIZED === "true"
    && environment.ZYRON_SHEARING_STREAMLINE_RELEASE === SHEARING_STREAMLINE_RELEASE_APPROVAL;
}
