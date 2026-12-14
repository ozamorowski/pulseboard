import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Dashboard } from "@/components/dashboard/dashboard";
import { DEMO_RANGE, DEMO_REPO, generateDemoData } from "@/lib/demo/generate";
import { parseFilters } from "@/lib/metrics/filters";

export const metadata: Metadata = { title: "Demo · Pulseboard" };

async function DemoDashboard({
  searchParams,
}: {
  searchParams: PageProps<"/demo">["searchParams"];
}) {
  const filters = parseFilters(await searchParams);
  return (
    <Dashboard data={generateDemoData()} filters={filters} end={DEMO_RANGE.to} basePath="/demo" />
  );
}

export default function DemoPage({ searchParams }: PageProps<"/demo">) {
  return (
    <main className="mx-auto max-w-6xl space-y-6 p-8">
      <div>
        <Link href="/" className="text-sm text-zinc-500 hover:underline">
          ← Pulseboard
        </Link>
        <h1 className="mt-2 text-2xl font-bold">{DEMO_REPO}</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Demo data, window ends {DEMO_RANGE.to.toISOString().slice(0, 10)}
        </p>
      </div>
      <Suspense
        fallback={<div className="h-96 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-900" />}
      >
        <DemoDashboard searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
