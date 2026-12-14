import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AccessGate } from "@/components/access-gate";
import { Dashboard } from "@/components/dashboard/dashboard";
import { DashboardSkeleton } from "@/components/states";
import { getViewer } from "@/lib/access/viewer";
import { getDb, hasDatabase } from "@/lib/db";
import { getRepoInfo, loadRepoData } from "@/lib/db/store";
import { parseFilters, RANGE_DAYS } from "@/lib/metrics/filters";

type Props = PageProps<"/repos/[owner]/[repo]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { owner, repo } = await params;
  return { title: `${owner}/${repo} · Pulseboard` };
}

const MAX_DAYS = Math.max(...RANGE_DAYS);

async function RepoDashboard({ params, searchParams }: Props) {
  const viewer = await getViewer();
  if (viewer.status !== "allowed") return <AccessGate viewer={viewer} />;
  if (!hasDatabase()) notFound();

  const { owner, repo } = await params;
  const fullName = `${owner}/${repo}`;
  const db = getDb();
  const info = await getRepoInfo(db, fullName);
  if (!info) notFound();

  const end = new Date();
  const data = await loadRepoData(db, fullName, new Date(end.getTime() - MAX_DAYS * 86_400_000));
  const filters = parseFilters(await searchParams);

  return (
    <>
      <p className="-mt-4 text-sm text-zinc-500">
        Last synced{" "}
        {info.lastSyncedAt
          ? info.lastSyncedAt.toISOString().slice(0, 16).replace("T", " ") + " UTC"
          : "never"}
      </p>
      <Dashboard data={data} filters={filters} end={end} basePath={`/repos/${fullName}`} />
    </>
  );
}

export default async function RepoPage(props: Props) {
  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-8">
      <div>
        <Link href="/repos" className="text-sm text-zinc-500 hover:underline">
          ← Your repos
        </Link>
        <Suspense fallback={<h1 className="mt-2 text-2xl font-bold">Repository</h1>}>
          <RepoTitle params={props.params} />
        </Suspense>
      </div>
      <Suspense fallback={<DashboardSkeleton />}>
        <RepoDashboard {...props} />
      </Suspense>
    </main>
  );
}

async function RepoTitle({ params }: { params: Props["params"] }) {
  const { owner, repo } = await params;
  return (
    <h1 className="mt-2 text-2xl font-bold">
      {owner}/{repo}
    </h1>
  );
}
