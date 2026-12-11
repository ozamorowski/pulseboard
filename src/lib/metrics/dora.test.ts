import { describe, expect, it } from "vitest";
import {
  changeFailureRate,
  deploymentFrequency,
  frequencyLevel,
  leadTimeForChanges,
  timeToRestore,
} from "./dora";
import type { Deployment } from "./types";

const range = { from: new Date("2026-01-01T00:00:00Z"), to: new Date("2026-01-11T00:00:00Z") };
const at = (s: string) => new Date(`2026-01-${s}Z`);

const deploys: Deployment[] = [
  {
    id: "1",
    createdAt: at("02T10:00:00"),
    status: "success",
    commitShas: ["a"],
    environment: "prod",
  },
  {
    id: "2",
    createdAt: at("03T10:00:00"),
    status: "failure",
    commitShas: ["b"],
    environment: "prod",
  },
  {
    id: "3",
    createdAt: at("03T14:00:00"),
    status: "success",
    commitShas: ["b", "c"],
    environment: "prod",
  },
  { id: "4", createdAt: at("20T10:00:00"), status: "success", commitShas: [], environment: "prod" },
];
const commits = [
  { sha: "a", committedAt: at("02T08:00:00") },
  { sha: "b", committedAt: at("03T06:00:00") },
  { sha: "c", committedAt: at("03T12:00:00") },
];

describe("DORA metrics", () => {
  it("counts successful deploys per day in range", () => {
    expect(deploymentFrequency(deploys, range)).toBeCloseTo(2 / 10);
  });

  it("computes median lead time in hours", () => {
    // a: 2h, b: 8h, c: 2h -> median 2
    expect(leadTimeForChanges(deploys, commits, range)).toBe(2);
  });

  it("computes change failure rate", () => {
    expect(changeFailureRate(deploys, range)).toBeCloseTo(1 / 3);
  });

  it("computes time to restore", () => {
    expect(timeToRestore(deploys, range)).toBe(4);
  });

  it("returns null with no data", () => {
    expect(changeFailureRate([], range)).toBeNull();
    expect(leadTimeForChanges([], [], range)).toBeNull();
    expect(timeToRestore([], range)).toBeNull();
  });

  it("maps frequency to DORA level", () => {
    expect(frequencyLevel(2)).toBe("elite");
    expect(frequencyLevel(0.2)).toBe("high");
    expect(frequencyLevel(0.05)).toBe("medium");
    expect(frequencyLevel(0.01)).toBe("low");
  });
});
