import type { DeploymentEnvironment } from "@/lib/deployment/production-migration-gate";

export const SHEARING_SERIES_PUBLICATION_APPROVAL = "APPROVED_2026_12_02";

export function shouldPublishShearingSeriesPage(environment: DeploymentEnvironment) {
  return environment.VERCEL_ENV === "production"
    && environment.ZYRON_SHEARING_SERIES_PUBLICATION === SHEARING_SERIES_PUBLICATION_APPROVAL;
}
