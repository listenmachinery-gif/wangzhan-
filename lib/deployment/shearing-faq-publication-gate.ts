import type { DeploymentEnvironment } from "@/lib/deployment/production-migration-gate";

export const SHEARING_FAQ_RELEASE_APPROVAL = "APPROVED_2026_12_03_SHEARING_FAQ";

export function shouldRunShearingFaqPublication(environment: DeploymentEnvironment) {
  return environment.VERCEL_ENV === "production"
    && environment.ZYRON_PRODUCTION_CHANGE_AUTHORIZED === "true"
    && environment.ZYRON_SHEARING_FAQ_RELEASE === SHEARING_FAQ_RELEASE_APPROVAL;
}
