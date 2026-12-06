import type { DeploymentEnvironment } from "@/lib/deployment/production-migration-gate";

export const BENDING_FAQ_RELEASE_APPROVAL = "APPROVED_2026_12_06_BENDING_FAQ";

export function shouldRunBendingFaqPublication(environment: DeploymentEnvironment) {
  return environment.VERCEL_ENV === "production"
    && environment.ZYRON_PRODUCTION_CHANGE_AUTHORIZED === "true"
    && environment.ZYRON_BENDING_FAQ_RELEASE === BENDING_FAQ_RELEASE_APPROVAL;
}
