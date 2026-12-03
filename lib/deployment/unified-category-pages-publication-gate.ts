import type { DeploymentEnvironment } from "@/lib/deployment/production-migration-gate";

export const UNIFIED_CATEGORY_PAGES_RELEASE_APPROVAL = "APPROVED_2026_12_04_UNIFIED_CATEGORY_PAGES";

export function shouldRunUnifiedCategoryPagesPublication(environment: DeploymentEnvironment) {
  return environment.VERCEL_ENV === "production"
    && environment.ZYRON_PRODUCTION_CHANGE_AUTHORIZED === "true"
    && environment.ZYRON_UNIFIED_CATEGORY_PAGES_RELEASE === UNIFIED_CATEGORY_PAGES_RELEASE_APPROVAL;
}

