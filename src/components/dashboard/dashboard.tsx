import { MetricCard } from "@/components/metric-card";
import { EmptyState } from "@/components/states";
import type { SyncResult } from "@/lib/db/store";
import { type Filters, rangeEnding } from "@/lib/metrics/filters";
import { leadTimeHistogram, prRows, weeklyDeploys } from "@/lib/metrics/series";
import { fmt, summarize } from "@/lib/metrics/summary";
import { DeploysPerWeekChart, FailureRateChart, LeadTimeChart } from "./charts";
import { FilterBar } from "./filter-bar";
import { PrTable } from "./pr-table";

interface DashboardProps {
  data: SyncResult;
  filters: Filters;
  /** End of the reporting window (now for live data, fixed for demo). */
  end: Date;
  basePath: string;
}

export function Dashboard({ data, filters, end, basePath }: DashboardProps) {
  const environments = [...new Set(data.deployments.map((d) => d.environment))].sort().reverse();
  const range = rangeEnding(end, filters.days);
  const deploys = data.deployments.filter((d) => d.environment === filters.env);
  const s = summarize(deploys, data.commits, range);
  const weeks = weeklyDeploys(deploys, range);
  const filterBar = <FilterBar basePath={basePath} filters={filters} environments={environments} />;

  if (s.totalDeploys === 0) {
    return (
      <div className="space-y-6">
        {filterBar}
        <EmptyState title={`No ${filters.env} deploys in the last ${filters.days} days`}>
          Try a longer range or another environment. Pulseboard reads GitHub Deployments, so make
          sure your CD pipeline creates them.
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {filterBar}
      <p className="text-sm text-zinc-500">
        {s.totalDeploys} deploys · DORA level{" "}
        <span className="font-medium text-zinc-900 capitalize dark:text-zinc-100">{s.level}</span>
      </p>
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <MetricCard
          label="Deploy frequency"
          value={fmt.perDay(s.deployFrequency)}
          hint="deploys / day"
        />
        <MetricCard
          label="Lead time"
          value={fmt.hours(s.leadTimeHours)}
          hint="median, commit to deploy"
        />
        <MetricCard
          label="Change failure rate"
          value={fmt.percent(s.changeFailureRate)}
          hint="of deploys"
        />
        <MetricCard label="Time to restore" value={fmt.hours(s.timeToRestoreHours)} hint="median" />
      </section>
      <section className="grid gap-4 lg:grid-cols-3">
        <DeploysPerWeekChart data={weeks} />
        <FailureRateChart data={weeks} />
        <LeadTimeChart data={leadTimeHistogram(deploys, data.commits, range)} />
      </section>
      <PrTable rows={prRows(deploys, data.commits, range)} filters={filters} basePath={basePath} />
    </div>
  );
}
