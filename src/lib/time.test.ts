import { describe, expect, it } from "vitest";
import { timeAgo } from "./time";

const now = new Date("2026-12-14T12:00:00Z");
const ago = (ms: number) => timeAgo(new Date(now.getTime() - ms), now);

describe("timeAgo", () => {
  it.each([
    [10_000, "just now"],
    [5 * 60_000, "5 min ago"],
    [3 * 3_600_000, "3 h ago"],
    [5 * 86_400_000, "5 days ago"],
  ])("%i ms -> %s", (ms, text) => expect(ago(ms)).toBe(text));
});
