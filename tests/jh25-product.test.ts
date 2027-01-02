import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { jh25SampleRewrites } from "@/data/jh25-sample-rewrites";
import nextConfig from "../next.config";
import { shouldRunJH25DetailRelease } from "@/lib/deployment/jh25-detail-release-gate";
import { JH25_DEFAULT, JH25_SPEC, jh25Compare, jh25Csv, jh25Matches, jh25Range, jh25Value } from "@/lib/product-detail/jh25";

describe("JH25 press specifications", () => {
  it("provisions only on the official production project and branch", () => {
    const env = {
      VERCEL_ENV: "production",
      VERCEL_GIT_COMMIT_REF: "main",
      VERCEL_PROJECT_ID: "prj_GmiWz8KfDW6rirpx6cQhHGjMEIsg",
    };
    expect(shouldRunJH25DetailRelease(env)).toBe(true);
    expect(shouldRunJH25DetailRelease({ ...env, VERCEL_ENV: "preview" })).toBe(false);
    expect(shouldRunJH25DetailRelease({ ...env, VERCEL_GIT_COMMIT_REF: "feature" })).toBe(false);
    expect(shouldRunJH25DetailRelease({ ...env, VERCEL_PROJECT_ID: "other-project" })).toBe(false);
  });
  it("preserves the original 5 × 22 matrix, including dimensions that do not increase by tonnage", () => {
    expect(JH25_SPEC.models).toEqual(["JH25-110", "JH25-160", "JH25-200", "JH25-250", "JH25-315"]);
    expect(JH25_SPEC.rows).toHaveLength(22);
    expect(JH25_SPEC.rows.every(row => row.values.length === 5)).toBe(true);
    for (const [label, a, b] of [
      ["Distance between uprights", 2190, 2170],
      ["Bolster surface height", 1100, 1090],
      ["Overall dimensions (D × W × H)", "2700×2850×4180", "2730×2840×4180"],
    ] as const) {
      expect(jh25Value(JH25_SPEC, 6, label)).toBe(a);
      expect(jh25Value(JH25_SPEC, 8, label)).toBe(b);
    }
    expect(JH25_SPEC.rows.at(-1)?.values).toEqual(Array(5).fill(0.55));
    expect(jh25Csv(JH25_SPEC).split("\r\n")).toHaveLength(23);
    expect([0,15,2,4].map(i=>jh25Range(JH25_SPEC,i))).toEqual(["1,100–3,150","1,880–2,800","110–280","30–70"]);
  });

  it("keeps four H/S differences and filters on both dimensions and capacity", () => {
    for (let i=0;i<10;i+=2) {
      expect(jh25Compare(JH25_SPEC,i,i+1,false)).toHaveLength(18);
      expect(jh25Compare(JH25_SPEC,i,i+1,true)).toHaveLength(4);
    }
    expect(jh25Compare(JH25_SPEC,4,5,true).map(row=>[row.value,row.right])).toEqual([[250,150],[35,50],["25–40","30–60"],[500,550]]);
    expect(JH25_SPEC.models.filter((_,i)=>jh25Matches(JH25_SPEC,2*i,[2000,2420,840]))).toEqual(["JH25-200","JH25-250","JH25-315"]);
    expect(JH25_SPEC.models.some((_,i)=>jh25Matches(JH25_SPEC,2*i,[3151,0,0]))).toBe(false);
  });

  it("includes only the 19 supplied local WebPs and their English text alternatives", async () => {
    expect(Object.values(JH25_DEFAULT.media).map(group=>group.length)).toEqual([2,5,6,6]);
    for (const item of Object.values(JH25_DEFAULT.media).flat()) {
      expect(item.src).toMatch(/\/zyron-jh25-[\w-]+\.webp$/);
      expect(item.alt).not.toBe("");
      const alias = jh25SampleRewrites.find(entry => entry.source === item.src);
      expect(existsSync("public"+(alias?.destination ?? item.src))).toBe(true);
    }
    expect(jh25SampleRewrites).toHaveLength(6);
    expect(await nextConfig.rewrites?.()).toEqual(expect.arrayContaining(jh25SampleRewrites));
  });
});
