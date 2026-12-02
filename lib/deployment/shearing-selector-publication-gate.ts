import type { DeploymentEnvironment } from "@/lib/deployment/production-migration-gate";

export const SHEARING_SELECTOR_RELEASE_APPROVAL = "APPROVED_2026_12_03";

export function shouldRunShearingSelectorPublication(environment: DeploymentEnvironment) {
  return environment.VERCEL_ENV === "production"
    && environment.ZYRON_PRODUCTION_CHANGE_AUTHORIZED === "true"
    && environment.ZYRON_SHEARING_SELECTOR_RELEASE === SHEARING_SELECTOR_RELEASE_APPROVAL;
}
