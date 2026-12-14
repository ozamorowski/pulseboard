import { describe, expect, it } from "vitest";
import { fmt } from "./summary";

describe("fmt", () => {
  it("formats hours and days", () => {
    expect(fmt.hours(null)).toBe("—");
    expect(fmt.hours(3.25)).toBe("3.3 h");
    expect(fmt.hours(48)).toBe("2.0 d");
  });
  it("formats percent", () => {
    expect(fmt.percent(0.125)).toBe("12.5%");
    expect(fmt.percent(null)).toBe("—");
  });
});
