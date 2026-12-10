export type HydraulicSwingBeamReleaseEnvironment = Record<string, string | undefined>;

const MAIN_SITE_PROJECT_ID = "prj_GmiWz8KfDW6rirpx6cQhHGjMEIsg";

export function shouldRunHydraulicSwingBeamDetailRelease(
  environment: HydraulicSwingBeamReleaseEnvironment,
) {
  return environment.VERCEL_ENV === "production"
    && environment.VERCEL_GIT_COMMIT_REF === "main"
    && environment.VERCEL_PROJECT_ID === MAIN_SITE_PROJECT_ID;
}
