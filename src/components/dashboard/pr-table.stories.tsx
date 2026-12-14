import preview from "../../../.storybook/preview";
import { DEMO_RANGE, generateDemoData } from "@/lib/demo/generate";
import { parseFilters } from "@/lib/metrics/filters";
import { prRows } from "@/lib/metrics/series";
import { PrTable } from "./pr-table";

const { deployments, commits } = generateDemoData();
const rows = prRows(
  deployments.filter((d) => d.environment === "production"),
  commits,
  DEMO_RANGE,
);

const meta = preview.meta({
  title: "Dashboard/PrTable",
  component: PrTable,
  tags: ["autodocs"],
  args: { rows, filters: parseFilters({}), basePath: "/demo" },
});

export const Default = meta.story({});
export const SortedByLeadTime = meta.story({ args: { filters: parseFilters({ sort: "lead" }) } });
export const Search = meta.story({ args: { filters: parseFilters({ q: "checkout" }) } });
export const Empty = meta.story({ args: { rows: [] } });
