import type { DeploymentEnvironment } from "@/lib/deployment/production-migration-gate";

export const SHEARING_OVERVIEW_RELEASE_APPROVAL = "APPROVED_2026_12_06_SHEARING_OVERVIEW";

export function shouldRunShearingOverviewPublication(environment: DeploymentEnvironment) {
  return environment.VERCEL_ENV === "production"
    && environment.ZYRON_PRODUCTION_CHANGE_AUTHORIZED === "true"
    && environment.ZYRON_SHEARING_OVERVIEW_RELEASE === SHEARING_OVERVIEW_RELEASE_APPROVAL;
}
