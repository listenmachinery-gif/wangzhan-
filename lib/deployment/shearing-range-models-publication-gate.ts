import type { DeploymentEnvironment } from "@/lib/deployment/production-migration-gate";

export const SHEARING_RANGE_MODELS_RELEASE_APPROVAL = "APPROVED_2026_12_03_RANGE_MODELS";

export function shouldRunShearingRangeModelsPublication(environment: DeploymentEnvironment) {
  return environment.VERCEL_ENV === "production"
    && environment.ZYRON_PRODUCTION_CHANGE_AUTHORIZED === "true"
    && environment.ZYRON_SHEARING_RANGE_MODELS_RELEASE === SHEARING_RANGE_MODELS_RELEASE_APPROVAL;
}
