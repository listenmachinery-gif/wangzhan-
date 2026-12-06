import type { DeploymentEnvironment } from "@/lib/deployment/production-migration-gate";

export const BENDING_TONNAGE_CALCULATOR_RELEASE_APPROVAL = "APPROVED_2026_12_05_BENDING_TONNAGE_CALCULATOR";

export function shouldRunBendingTonnageCalculatorPublication(environment: DeploymentEnvironment) {
  return environment.VERCEL_ENV === "production"
    && environment.ZYRON_PRODUCTION_CHANGE_AUTHORIZED === "true"
    && environment.ZYRON_BENDING_TONNAGE_CALCULATOR_RELEASE === BENDING_TONNAGE_CALCULATOR_RELEASE_APPROVAL;
}
