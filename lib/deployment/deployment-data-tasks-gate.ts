import type { DeploymentEnvironment } from "@/lib/deployment/production-migration-gate";

export function shouldRunDeploymentDataTasks(environment: DeploymentEnvironment) {
  return environment.VERCEL_ENV === "production"
    && environment.ZYRON_DEPLOYMENT_DATA_TASKS === "approved-once";
}
