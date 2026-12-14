import { describe, expect, it } from "vitest";
import { summarize } from "@/lib/metrics/summary";
import { DEMO_RANGE, generateDemoData } from "./generate";

describe("generateDemoData", () => {
  it("is deterministic for a seed", () => {
    expect(generateDemoData(7)).toEqual(generateDemoData(7));
    expect(generateDemoData(7)).not.toEqual(generateDemoData(8));
  });

  it("produces realistic metrics", () => {
    const { deployments, commits } = generateDemoData();
    const prod = deployments.filter((d) => d.environment === "production");
    const s = summarize(prod, commits, DEMO_RANGE);
    expect(s.totalDeploys).toBeGreaterThan(30);
    expect(s.deployFrequency).toBeGreaterThan(0.3);
    expect(s.changeFailureRate).toBeGreaterThan(0.02);
    expect(s.changeFailureRate).toBeLessThan(0.3);
    expect(s.leadTimeHours).toBeGreaterThan(1);
    expect(s.timeToRestoreHours).toBeLessThan(8);
  });

  it("has staging and production, every deploy linked to a PR", () => {
    const { deployments } = generateDemoData();
    expect(new Set(deployments.map((d) => d.environment))).toEqual(
      new Set(["staging", "production"]),
    );
    expect(deployments.every((d) => d.pullRequest)).toBe(true);
  });

  it("only deploys on weekdays", () => {
    const days = generateDemoData().deployments.map((d) => d.createdAt.getUTCDay());
    expect(days.every((d) => d >= 1 && d <= 5)).toBe(true);
  });
});
