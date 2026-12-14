import preview from "../../../.storybook/preview";
import { parseFilters } from "@/lib/metrics/filters";
import { FilterBar } from "./filter-bar";

const meta = preview.meta({
  title: "Dashboard/FilterBar",
  component: FilterBar,
  args: { basePath: "/demo", filters: parseFilters({}), environments: ["production", "staging"] },
});

export const Default = meta.story({});
export const Staging90Days = meta.story({
  args: { filters: parseFilters({ days: "90", env: "staging" }) },
});
