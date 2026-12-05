import type { DeploymentEnvironment } from "@/lib/deployment/production-migration-gate";

export const BENDING_COMPARISON_RELEASE_APPROVAL = "APPROVED_2026_12_05_BENDING_COMPARISON";

export function shouldRunBendingComparisonPublication(environment: DeploymentEnvironment) {
  return environment.VERCEL_ENV === "production"
    && environment.ZYRON_PRODUCTION_CHANGE_AUTHORIZED === "true"
    && environment.ZYRON_BENDING_COMPARISON_RELEASE === BENDING_COMPARISON_RELEASE_APPROVAL;
}
