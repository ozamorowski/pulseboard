import { and, eq, gte } from "drizzle-orm";
import type { Commit, Deployment } from "@/lib/metrics/types";
import type { Db } from "./index";
import { deploymentCommits, deployments, repositories } from "./schema";

export interface SyncResult {
  deployments: Deployment[];
  commits: Commit[];
}

function prColumns(d: Deployment) {
  const pr = d.pullRequest;
  return {
    prNumber: pr?.number ?? null,
    prTitle: pr?.title ?? null,
    prAuthor: pr?.author ?? null,
    prUrl: pr?.url ?? null,
  };
}

export async function saveSync(db: Db, fullName: string, data: SyncResult): Promise<void> {
  const commitBySha = new Map(data.commits.map((c) => [c.sha, c]));
  await db.transaction(async (tx) => {
    await tx
      .insert(repositories)
      .values({ fullName, lastSyncedAt: new Date() })
      .onConflictDoUpdate({ target: repositories.fullName, set: { lastSyncedAt: new Date() } });

    for (const d of data.deployments) {
      await tx
        .insert(deployments)
        .values({
          id: d.id,
          repoFullName: fullName,
          environment: d.environment,
          sha: d.commitShas.at(-1) ?? "",
          status: d.status,
          createdAt: d.createdAt,
          ...prColumns(d),
        })
        .onConflictDoUpdate({ target: deployments.id, set: { status: d.status, ...prColumns(d) } });

      const rows = d.commitShas.flatMap((sha) => {
        const c = commitBySha.get(sha);
        return c ? [{ deploymentId: d.id, sha, committedAt: c.committedAt }] : [];
      });
      if (rows.length) await tx.insert(deploymentCommits).values(rows).onConflictDoNothing();
    }
  });
}

export async function loadRepoData(db: Db, fullName: string, since: Date): Promise<SyncResult> {
  const rows = await db
    .select()
    .from(deployments)
    .leftJoin(deploymentCommits, eq(deploymentCommits.deploymentId, deployments.id))
    .where(and(eq(deployments.repoFullName, fullName), gte(deployments.createdAt, since)));

  const byId = new Map<string, Deployment>();
  const commits = new Map<string, Commit>();
  for (const { deployments: d, deployment_commits: c } of rows) {
    let dep = byId.get(d.id);
    if (!dep) {
      dep = {
        id: d.id,
        createdAt: d.createdAt,
        status: d.status,
        environment: d.environment,
        commitShas: [],
        ...(d.prNumber !== null && {
          pullRequest: {
            number: d.prNumber,
            title: d.prTitle ?? "",
            author: d.prAuthor ?? "ghost",
            url: d.prUrl ?? "",
          },
        }),
      };
      byId.set(d.id, dep);
    }
    if (c) {
      dep.commitShas.push(c.sha);
      commits.set(c.sha, { sha: c.sha, committedAt: c.committedAt });
    }
  }
  return { deployments: [...byId.values()], commits: [...commits.values()] };
}

export interface RepoInfo {
  fullName: string;
  lastSyncedAt: Date | null;
}

export async function listRepoInfo(db: Db): Promise<RepoInfo[]> {
  return db.select().from(repositories).orderBy(repositories.fullName);
}

export async function getRepoInfo(db: Db, fullName: string): Promise<RepoInfo | null> {
  const rows = await db.select().from(repositories).where(eq(repositories.fullName, fullName));
  return rows[0] ?? null;
}

export async function listRepos(db: Db): Promise<string[]> {
  const rows = await db.select({ fullName: repositories.fullName }).from(repositories);
  return rows.map((r) => r.fullName);
}
