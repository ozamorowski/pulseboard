import preview from "../../.storybook/preview";
import { DashboardSkeleton, EmptyState, ErrorState, RateLimitState } from "./states";

const meta = preview.meta({
  title: "States",
  component: EmptyState,
  tags: ["autodocs"],
  args: { title: "No production deploys in the last 30 days", children: "Try a longer range." },
});

export const Empty = meta.story({});
export const Error = meta.story({
  render: () => <ErrorState title="Something went wrong">The dashboard could not load.</ErrorState>,
});
export const RateLimit = meta.story({
  render: () => <RateLimitState resetAt={new Date("2026-12-01T14:05:00Z")} />,
});
export const Loading = meta.story({ render: () => <DashboardSkeleton /> });
