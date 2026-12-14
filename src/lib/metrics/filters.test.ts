import { describe, expect, it } from "vitest";
import { parseFilters, toQuery } from "./filters";

describe("parseFilters", () => {
  it("uses defaults for empty params", () => {
    expect(parseFilters({})).toEqual({
      days: 30,
      env: "production",
      q: "",
      sort: "deployed",
      dir: "desc",
      page: 1,
    });
  });

  it("parses valid values", () => {
    expect(
      parseFilters({ days: "90", env: "staging", q: "fix", sort: "lead", dir: "asc", page: "3" }),
    ).toEqual({
      days: 90,
      env: "staging",
      q: "fix",
      sort: "lead",
      dir: "asc",
      page: 3,
    });
  });

  it("falls back on bad values instead of throwing", () => {
    const f = parseFilters({ days: "45", sort: "drop table", page: "-2", dir: ["asc", "desc"] });
    expect(f).toMatchObject({ days: 30, sort: "deployed", page: 1, dir: "asc" });
  });
});

describe("toQuery", () => {
  it("drops defaults", () => {
    expect(toQuery(parseFilters({}))).toBe("");
    expect(toQuery({ ...parseFilters({}), days: 7, q: "a b" })).toBe("?days=7&q=a+b");
  });
});
