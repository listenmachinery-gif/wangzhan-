import type { DeploymentEnvironment } from "@/lib/deployment/production-migration-gate";

export const PRODUCT_DETAIL_MIGRATION_APPROVAL = "APPROVED_2026_12_08_PRODUCT_DETAIL_MIGRATION";

export function shouldRunProductDetailMigration(environment: DeploymentEnvironment) {
  return environment.VERCEL_ENV === "production"
    && Boolean(environment.DATABASE_URL)
    && environment.ZYRON_PRODUCTION_CHANGE_AUTHORIZED === "true"
    && environment.ZYRON_PRODUCT_DETAIL_MIGRATION_RELEASE === PRODUCT_DETAIL_MIGRATION_APPROVAL;
}
