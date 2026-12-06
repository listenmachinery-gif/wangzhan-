import type { DeploymentEnvironment } from "@/lib/deployment/production-migration-gate";

export const BENDING_OVERVIEW_RELEASE_APPROVAL = "APPROVED_2026_12_05_BENDING_OVERVIEW_V2";

export function shouldRunBendingOverviewPublication(environment: DeploymentEnvironment) {
  return environment.VERCEL_ENV === "production"
    && environment.ZYRON_PRODUCTION_CHANGE_AUTHORIZED === "true"
    && environment.ZYRON_BENDING_OVERVIEW_RELEASE === BENDING_OVERVIEW_RELEASE_APPROVAL;
}
