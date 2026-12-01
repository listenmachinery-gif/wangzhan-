import { describe, expect, it } from "vitest";

import {
  SHEARING_SERIES_PUBLICATION_APPROVAL,
  shouldPublishShearingSeriesPage,
} from "@/lib/deployment/shearing-series-publication-gate";

describe("shearing series publication gate", () => {
  it("opens only for the exact one-time production approval", () => {
    expect(shouldPublishShearingSeriesPage({
      VERCEL_ENV: "production",
      ZYRON_SHEARING_SERIES_PUBLICATION: SHEARING_SERIES_PUBLICATION_APPROVAL,
    })).toBe(true);
  });

  it("stays closed outside production", () => {
    expect(shouldPublishShearingSeriesPage({
      VERCEL_ENV: "preview",
      ZYRON_SHEARING_SERIES_PUBLICATION: SHEARING_SERIES_PUBLICATION_APPROVAL,
    })).toBe(false);
  });

  it("stays closed without the exact approval token", () => {
    expect(shouldPublishShearingSeriesPage({
      VERCEL_ENV: "production",
      ZYRON_SHEARING_SERIES_PUBLICATION: "APPROVED",
    })).toBe(false);
  });
});
