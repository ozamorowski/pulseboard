import preview from "../../.storybook/preview";
import { MetricCard } from "./metric-card";

const meta = preview.meta({
  title: "Dashboard/MetricCard",
  component: MetricCard,
  tags: ["autodocs"],
  args: { label: "Lead time", value: "10.1 h", hint: "median, commit to deploy" },
});

export const Default = meta.story({});
export const NoData = meta.story({ args: { value: "—" } });
export const NoHint = meta.story({ args: { hint: undefined } });
