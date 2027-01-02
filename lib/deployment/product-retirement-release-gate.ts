export const productRetirementReleaseCommit = "Retire the three approved ZYRON products";

export function isRetirementRelease(env: Record<string, string | undefined>) {
  return env.VERCEL_ENV === "production"
    && env.VERCEL_GIT_COMMIT_REF === "main"
    && env.VERCEL_PROJECT_ID === "prj_GmiWz8KfDW6rirpx6cQhHGjMEIsg"
    && env.VERCEL_GIT_COMMIT_MESSAGE?.trim() === productRetirementReleaseCommit;
}
