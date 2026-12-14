import { describe, expect, it } from "vitest";
import { leadTimeHistogram, prRows, slowThreshold, weeklyDeploys } from "./series";
import type { Deployment } from "./types";

const H = 3_600_000;
const t = (iso: string) => new Date(iso);
const pr = (number: number) => ({ number, title: `PR ${number}`, author: "a", url: `u/${number}` });

// 2026-01-05 is a Monday
const range = { from: t("2026-01-05T00:00:00Z"), to: t("2026-01-18T23:00:00Z") };
const deploys: Deployment[] = [
  {
    id: "1",
    createdAt: t("2026-01-05T10:00:00Z"),
    status: "success",
    environment: "p",
    commitShas: ["a"],
    pullRequest: pr(1),
  },
  {
    id: "2",
    createdAt: t("2026-01-06T10:00:00Z"),
    status: "failure",
    environment: "p",
    commitShas: ["b"],
    pullRequest: pr(2),
  },
  {
    id: "3",
    createdAt: t("2026-01-06T12:00:00Z"),
    status: "success",
    environment: "p",
    commitShas: ["b", "c"],
    pullRequest: pr(2),
  },
];
const commits = [
  { sha: "a", committedAt: new Date(deploys[0]!.createdAt.getTime() - 0.5 * H) },
  { sha: "b", committedAt: new Date(deploys[2]!.createdAt.getTime() - 30 * H) },
  { sha: "c", committedAt: new Date(deploys[2]!.createdAt.getTime() - 2 * H) },
];

describe("weeklyDeploys", () => {
  it("buckets by ISO week including empty weeks", () => {
    expect(weeklyDeploys(deploys, range)).toEqual([
      { week: "2026-01-05", success: 2, failure: 1, failureRate: 1 / 3 },
      { week: "2026-01-12", success: 0, failure: 0, failureRate: null },
    ]);
  });
});

describe("leadTimeHistogram", () => {
  it("counts each commit once in its bucket", () => {
    const h = Object.fromEntries(
      leadTimeHistogram(deploys, commits, range).map((b) => [b.label, b.count]),
    );
    expect(h).toMatchObject({ "< 1h": 1, "1–4h": 1, "1–3d": 1, "> 3d": 0 });
  });
});

describe("prRows", () => {
  it("uses first successful deploy and counts failed attempts", () => {
    const rows = prRows(deploys, commits, range);
    expect(rows.map((r) => [r.number, r.leadTimeHours, r.failedAttempts])).toEqual([
      [1, 0.5, 0],
      [2, 30, 1],
    ]);
  });
});

describe("slowThreshold", () => {
  it("is infinite for tiny samples, p90 otherwise", () => {
    const row = (h: number) => ({
      ...pr(h),
      deployedAt: new Date(),
      leadTimeHours: h,
      failedAttempts: 0,
    });
    expect(slowThreshold([row(1)])).toBe(Infinity);
    expect(slowThreshold([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(row))).toBe(10);
  });
});
