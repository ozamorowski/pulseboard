import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AccessGate } from "@/components/access-gate";
import { envPresence, SetupSteps } from "@/components/setup-steps";
import { EmptyState } from "@/components/states";
import { getViewer } from "@/lib/access/viewer";
import { getDb, hasDatabase } from "@/lib/db";
import { listRepoInfo } from "@/lib/db/store";
import { timeAgo } from "@/lib/time";

export const metadata: Metadata = { title: "Your repos · Pulseboard" };

async function RepoList() {
  const viewer = await getViewer();
  if (viewer.status !== "allowed") return <AccessGate viewer={viewer} />;

  if (!hasDatabase()) {
    return (
      <EmptyState title="Almost there: set up syncing">
        Add these environment variables in Vercel, then redeploy.
        <SetupSteps present={envPresence()} />
      </EmptyState>
    );
  }

  const repos = await listRepoInfo(getDb());
  if (repos.length === 0) {
    return (
      <EmptyState title="No repos synced yet">
        The database is connected. Finish the steps below and run the first sync.
        <SetupSteps present={envPresence()} />
      </EmptyState>
    );
  }

  const now = new Date();
  return (
    <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
      {repos.map((r) => (
        <li key={r.fullName}>
          <Link
            href={`/repos/${r.fullName}`}
            className="flex items-center justify-between p-4 hover:bg-zinc-50 dark:hover:bg-zinc-900"
          >
            <span className="font-medium">{r.fullName}</span>
            <span className="text-sm text-zinc-500">
              {r.lastSyncedAt ? `synced ${timeAgo(r.lastSyncedAt, now)}` : "never synced"}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function ReposPage() {
  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-8">
      <h1 className="text-2xl font-bold">Your repos</h1>
      <Suspense
        fallback={<div className="h-40 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-900" />}
      >
        <RepoList />
      </Suspense>
    </main>
  );
}
