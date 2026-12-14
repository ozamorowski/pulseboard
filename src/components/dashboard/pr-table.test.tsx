import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { parseFilters } from "@/lib/metrics/filters";
import type { PrRow } from "@/lib/metrics/series";
import { filterAndSort, PrTable } from "./pr-table";

const rows: PrRow[] = Array.from({ length: 12 }, (_, i) => ({
  number: i + 1,
  title: i === 3 ? "Fix login bug" : `Change ${i + 1}`,
  author: i % 2 ? "ann" : "bob",
  url: `https://example.com/${i + 1}`,
  deployedAt: new Date(Date.UTC(2026, 0, i + 1)),
  leadTimeHours: i === 5 ? 200 : i + 1,
  failedAttempts: i === 2 ? 1 : 0,
}));

describe("filterAndSort", () => {
  it("searches title, author and #number", () => {
    expect(filterAndSort(rows, parseFilters({ q: "login" })).map((r) => r.number)).toEqual([4]);
    expect(filterAndSort(rows, parseFilters({ q: "#7" })).map((r) => r.number)).toEqual([7]);
    expect(filterAndSort(rows, parseFilters({ q: "ann" }))).toHaveLength(6);
  });

  it("sorts by lead time ascending", () => {
    const sorted = filterAndSort(rows, parseFilters({ sort: "lead", dir: "asc" }));
    expect(sorted.at(-1)?.number).toBe(6);
  });
});

describe("PrTable", () => {
  it("paginates, highlights slow PRs and failed deploys", () => {
    render(<PrTable rows={rows} filters={parseFilters({ sort: "lead" })} basePath="/demo" />);
    const body = screen.getAllByRole("rowgroup")[1]!;
    expect(within(body).getAllByRole("row")).toHaveLength(10);
    expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();
    expect(screen.getAllByText("slow")).toHaveLength(2);
    expect(screen.getByText("1 failed deploy")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Next" })).toHaveAttribute(
      "href",
      "/demo?sort=lead&page=2",
    );
  });

  it("shows empty state", () => {
    render(
      <PrTable rows={rows} filters={parseFilters({ q: "nothing-matches" })} basePath="/demo" />,
    );
    expect(screen.getByText("No pull requests match.")).toBeInTheDocument();
  });
});
