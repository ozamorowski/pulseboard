"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { WeekPoint } from "@/lib/metrics/series";

const SUCCESS = "#2563eb";
const FAILURE = "#dc2626";
const AXIS = { fontSize: 12, fill: "#71717a" };

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <figure className="rounded-xl border border-zinc-200 p-5 dark:border-zinc-800">
      <figcaption className="mb-4 text-sm font-medium">{title}</figcaption>
      <div className="h-56">{children}</div>
    </figure>
  );
}

const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

export function DeploysPerWeekChart({ data }: { data: WeekPoint[] }) {
  return (
    <ChartCard title="Deploys per week">
      <ResponsiveContainer>
        <BarChart data={data}>
          <CartesianGrid vertical={false} strokeOpacity={0.2} />
          <XAxis dataKey="week" tickFormatter={shortDate} tick={AXIS} />
          <YAxis allowDecimals={false} tick={AXIS} width={30} />
          <Tooltip labelFormatter={(l) => `Week of ${shortDate(String(l))}`} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="success" name="Succeeded" stackId="d" fill={SUCCESS} />
          <Bar dataKey="failure" name="Failed" stackId="d" fill={FAILURE} radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function FailureRateChart({ data }: { data: WeekPoint[] }) {
  const pct = data.map((d) => ({
    week: d.week,
    rate: d.failureRate === null ? null : d.failureRate * 100,
  }));
  return (
    <ChartCard title="Change failure rate per week">
      <ResponsiveContainer>
        <LineChart data={pct}>
          <CartesianGrid vertical={false} strokeOpacity={0.2} />
          <XAxis dataKey="week" tickFormatter={shortDate} tick={AXIS} />
          <YAxis unit="%" tick={AXIS} width={40} />
          <Tooltip
            labelFormatter={(l) => `Week of ${shortDate(String(l))}`}
            formatter={(v) => [`${Number(v).toFixed(1)}%`, "Failure rate"]}
          />
          <Line dataKey="rate" stroke={FAILURE} strokeWidth={2} dot={false} connectNulls />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function LeadTimeChart({ data }: { data: { label: string; count: number }[] }) {
  return (
    <ChartCard title="Lead time distribution (commits)">
      <ResponsiveContainer>
        <BarChart data={data}>
          <CartesianGrid vertical={false} strokeOpacity={0.2} />
          <XAxis dataKey="label" tick={AXIS} />
          <YAxis allowDecimals={false} tick={AXIS} width={30} />
          <Tooltip formatter={(v) => [v, "Commits"]} />
          <Bar dataKey="count" fill={SUCCESS} radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
