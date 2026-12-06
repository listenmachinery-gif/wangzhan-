import type { DeploymentEnvironment } from "@/lib/deployment/production-migration-gate";

export const SHEARING_CORE_COMPONENTS_RELEASE_APPROVAL = "APPROVED_2026_12_03_SHEARING_CORE_COMPONENTS";

export function shouldRunShearingCoreComponentsPublication(environment: DeploymentEnvironment) {
  return environment.VERCEL_ENV === "production"
    && environment.ZYRON_PRODUCTION_CHANGE_AUTHORIZED === "true"
    && environment.ZYRON_SHEARING_CORE_COMPONENTS_RELEASE === SHEARING_CORE_COMPONENTS_RELEASE_APPROVAL;
}
