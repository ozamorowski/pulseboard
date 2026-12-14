import { describe, expect, it, vi } from "vitest";

vi.mock("next-auth", () => ({ default: () => ({}) }));
vi.mock("next-auth/providers/github", () => ({ default: () => ({}) }));

const { isAllowedLogin } = await import("./auth");

describe("isAllowedLogin", () => {
  it("matches case-insensitively from a comma list", () => {
    expect(isAllowedLogin("OZamorowski", "alice, ozamorowski")).toBe(true);
    expect(isAllowedLogin("bob", "alice,ozamorowski")).toBe(false);
  });

  it("denies when no list or no login", () => {
    expect(isAllowedLogin("alice", undefined)).toBe(false);
    expect(isAllowedLogin(undefined, "alice")).toBe(false);
  });
});
