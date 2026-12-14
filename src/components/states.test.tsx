import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DashboardSkeleton, EmptyState, ErrorState, RateLimitState } from "./states";

describe("states", () => {
  it("empty state is a status, error state is an alert", () => {
    render(
      <>
        <EmptyState title="Nothing here" />
        <ErrorState title="Broken" />
      </>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Nothing here");
    expect(screen.getByRole("alert")).toHaveTextContent("Broken");
  });

  it("rate limit state shows reset time in UTC", () => {
    render(<RateLimitState resetAt={new Date("2026-01-01T14:05:00Z")} />);
    expect(screen.getByRole("alert")).toHaveTextContent("14:05 UTC");
  });

  it("skeleton is marked busy", () => {
    render(<DashboardSkeleton />);
    expect(screen.getByLabelText("Loading dashboard")).toHaveAttribute("aria-busy", "true");
  });
});
