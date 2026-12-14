import Link from "next/link";
import { Suspense } from "react";
import { AuthButton } from "@/components/auth-button";
import { MetricCard } from "@/components/metric-card";

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl p-8">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Pulseboard</h1>
        <Suspense fallback={<div className="h-8 w-36 animate-pulse rounded-md bg-zinc-200" />}>
          <AuthButton />
        </Suspense>
      </header>
      <p className="mt-2 text-zinc-500">
        DORA metrics for your GitHub repos.{" "}
        <Link href="/demo" className="font-medium text-zinc-900 underline dark:text-zinc-100">
          View demo
        </Link>
      </p>
      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Deploy frequency" value="—" hint="deploys / day" />
        <MetricCard label="Lead time" value="—" hint="median hours" />
        <MetricCard label="Change failure rate" value="—" hint="% of deploys" />
        <MetricCard label="Time to restore" value="—" hint="median hours" />
      </section>
    </main>
  );
}
