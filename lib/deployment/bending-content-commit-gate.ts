import type { DeploymentEnvironment } from "@/lib/deployment/production-migration-gate";

export const BENDING_CONTENT_PUBLICATION_COMMIT = "chore: publish bending page content 2026-12-06";

export function shouldRunOneTimeBendingContentPublication(environment: DeploymentEnvironment) {
  return environment.VERCEL_ENV === "production"
    && environment.VERCEL_GIT_COMMIT_MESSAGE?.startsWith(BENDING_CONTENT_PUBLICATION_COMMIT) === true;
}
