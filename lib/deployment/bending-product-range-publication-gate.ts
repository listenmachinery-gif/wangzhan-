import type { DeploymentEnvironment } from "@/lib/deployment/production-migration-gate";

export const BENDING_PRODUCT_RANGE_RELEASE_APPROVAL = "APPROVED_2026_12_05_BENDING_PRODUCT_RANGE_V2";

export function shouldRunBendingProductRangePublication(environment: DeploymentEnvironment) {
  return environment.VERCEL_ENV === "production"
    && environment.ZYRON_PRODUCTION_CHANGE_AUTHORIZED === "true"
    && environment.ZYRON_BENDING_PRODUCT_RANGE_RELEASE === BENDING_PRODUCT_RANGE_RELEASE_APPROVAL;
}
