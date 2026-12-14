import preview from "../../../.storybook/preview";
import { DEMO_RANGE, generateDemoData } from "@/lib/demo/generate";
import { leadTimeHistogram, weeklyDeploys } from "@/lib/metrics/series";
import { DeploysPerWeekChart, FailureRateChart, LeadTimeChart } from "./charts";

const { deployments, commits } = generateDemoData();
const prod = deployments.filter((d) => d.environment === "production");
const weeks = weeklyDeploys(prod, DEMO_RANGE);

const meta = preview.meta({
  title: "Dashboard/Charts",
  component: DeploysPerWeekChart,
  decorators: [
    (Story) => (
      <div style={{ width: 480 }}>
        <Story />
      </div>
    ),
  ],
});

export const DeploysPerWeek = meta.story({ args: { data: weeks } });
export const FailureRate = meta.story({ render: () => <FailureRateChart data={weeks} /> });
export const LeadTime = meta.story({
  render: () => <LeadTimeChart data={leadTimeHistogram(prod, commits, DEMO_RANGE)} />,
});
export const EmptyWeeks = meta.story({
  args: { data: weeks.map((w) => ({ ...w, success: 0, failure: 0, failureRate: null })) },
});
