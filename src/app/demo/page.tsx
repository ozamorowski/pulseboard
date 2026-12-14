import type { Metadata } from "next";
import Link from "next/link";
import { MetricCard } from "@/components/metric-card";
import { DEMO_RANGE, generateDemoData } from "@/lib/demo/generate";
import { fmt, summarize } from "@/lib/metrics/summary";

export const metadata: Metadata = { title: "Demo · Pulseboard" };

export default function DemoPage() {
  const { deployments, commits } = generateDemoData();
  const s = summarize(deployments, commits, DEMO_RANGE);

  return (
    <main className="mx-auto max-w-5xl p-8">
      <Link href="/" className="text-sm text-zinc-500 hover:underline">
        ← Pulseboard
      </Link>
      <h1 className="mt-2 text-2xl font-bold">acme/web-app</h1>
      <p className="mt-1 text-zinc-500">
        Demo data · production · {DEMO_RANGE.from.toISOString().slice(0, 10)} to{" "}
        {DEMO_RANGE.to.toISOString().slice(0, 10)} · {s.totalDeploys} deploys · DORA level{" "}
        <span className="font-medium text-zinc-900 capitalize dark:text-zinc-100">{s.level}</span>
      </p>
      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
    </main>
  );
}
