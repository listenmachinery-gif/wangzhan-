import type { DeploymentEnvironment } from "@/lib/deployment/production-migration-gate";

export function shouldRunProductDetailMigration(environment: DeploymentEnvironment) {
  return environment.VERCEL_ENV === "production" && Boolean(environment.DATABASE_URL);
}
