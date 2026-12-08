import { describe, expect, it } from "vitest";

import { shouldRunDeploymentDataTasks } from "@/lib/deployment/deployment-data-tasks-gate";

describe("deployment data tasks gate", () => {
  it("keeps ordinary production builds read-only unless the one-time master gate is approved", () => {
    expect(shouldRunDeploymentDataTasks({ VERCEL_ENV: "production" })).toBe(false);
    expect(shouldRunDeploymentDataTasks({
      VERCEL_ENV: "production",
      ZYRON_DEPLOYMENT_DATA_TASKS: "approved-once",
    })).toBe(true);
    expect(shouldRunDeploymentDataTasks({
      VERCEL_ENV: "preview",
      ZYRON_DEPLOYMENT_DATA_TASKS: "approved-once",
    })).toBe(false);
  });
});
