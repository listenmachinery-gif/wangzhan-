export type HydraulicGuillotineReleaseEnvironment = Record<string, string | undefined>;

export function shouldRunHydraulicGuillotineDetailRelease(environment: HydraulicGuillotineReleaseEnvironment) {
  return environment.VERCEL_ENV === "production" && environment.VERCEL_GIT_COMMIT_REF === "main";
}
