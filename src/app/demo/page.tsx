import type { Metadata } from "next";
import { Suspense } from "react";
import { Dashboard } from "@/components/dashboard/dashboard";
import { DashboardSkeleton } from "@/components/states";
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
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-8">
      <div>
        <h1 className="text-2xl font-bold">{DEMO_REPO}</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Demo data, window ends {DEMO_RANGE.to.toISOString().slice(0, 10)}
        </p>
      </div>
      <Suspense fallback={<DashboardSkeleton />}>
        <DemoDashboard searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
