import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MetricCard } from "./metric-card";

describe("MetricCard", () => {
  it("renders label, value and hint", () => {
    render(<MetricCard label="Lead time" value="2.0 h" hint="median" />);
    expect(screen.getByText("Lead time")).toBeInTheDocument();
    expect(screen.getByText("2.0 h")).toBeInTheDocument();
    expect(screen.getByText("median")).toBeInTheDocument();
  });
});
