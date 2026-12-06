export type ApplicationsStage3ReleaseEnvironment = Record<string, string | undefined>;

/**
 * Applications Stage 3 is an idempotent production release: migrations are
 * reapplied safely, source imports only reconcile source-owned fields, content
 * seeding only creates missing documents, and navigation migration is stable.
 */
export function shouldRunApplicationsStage3Release(environment: ApplicationsStage3ReleaseEnvironment) {
  return environment.VERCEL_ENV === "production";
}
