import Link from "next/link";
import { MetricCard } from "@/components/metric-card";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-8">
      <h1 className="max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
        How fast and how safely does your team ship?
      </h1>
      <p className="mt-4 max-w-2xl text-zinc-600 dark:text-zinc-400">
        Pulseboard reads deployments, commits and pull requests from GitHub and turns them into the
        four DORA metrics.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/demo"
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-zinc-900"
        >
          View live demo
        </Link>
      </div>
      <section
        className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        aria-label="Metrics tracked"
      >
        <MetricCard label="Deploy frequency" value="—" hint="deploys / day" />
        <MetricCard label="Lead time" value="—" hint="median hours" />
        <MetricCard label="Change failure rate" value="—" hint="% of deploys" />
        <MetricCard label="Time to restore" value="—" hint="median hours" />
      </section>
    </main>
  );
}
