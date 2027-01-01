export function shouldRunJH25DetailRelease(
  environment: Record<string, string | undefined>,
) {
  return (
    environment.VERCEL_ENV === "production" &&
    environment.VERCEL_GIT_COMMIT_REF === "main" &&
    environment.VERCEL_PROJECT_ID === "prj_GmiWz8KfDW6rirpx6cQhHGjMEIsg"
  );
}
