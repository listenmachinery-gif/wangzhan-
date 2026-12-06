import type { DeploymentEnvironment } from "@/lib/deployment/production-migration-gate";
import { shouldRunOneTimeBendingContentPublication } from "@/lib/deployment/bending-content-commit-gate";

export const BENDING_FAQ_RELEASE_APPROVAL = "APPROVED_2026_12_06_BENDING_FAQ";

export function shouldRunBendingFaqPublication(environment: DeploymentEnvironment) {
  return shouldRunOneTimeBendingContentPublication(environment)
    || (environment.VERCEL_ENV === "production"
    && environment.ZYRON_PRODUCTION_CHANGE_AUTHORIZED === "true"
    && environment.ZYRON_BENDING_FAQ_RELEASE === BENDING_FAQ_RELEASE_APPROVAL);
}
