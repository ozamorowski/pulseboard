import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DEMO_RANGE, generateDemoData } from "@/lib/demo/generate";
import { parseFilters } from "@/lib/metrics/filters";
import { Dashboard } from "./dashboard";

describe("Dashboard", () => {
  it("shows empty state when environment has no deploys", () => {
    render(
      <Dashboard
        data={generateDemoData()}
        filters={parseFilters({ env: "qa" })}
        end={DEMO_RANGE.to}
        basePath="/demo"
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("No qa deploys in the last 30 days");
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("renders metrics and PR table with data", () => {
    render(
      <Dashboard
        data={generateDemoData()}
        filters={parseFilters({})}
        end={DEMO_RANGE.to}
        basePath="/demo"
      />,
    );
    expect(screen.getByText("Deploy frequency")).toBeInTheDocument();
    expect(screen.getByRole("table")).toBeInTheDocument();
  });
});
