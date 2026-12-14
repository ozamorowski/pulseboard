import type { Commit, Deployment, DeploymentStatus } from "@/lib/metrics/types";
import type { SyncResult } from "@/lib/db/store";
import type { GitHubClient, GhCommit } from "./client";

/** Map a GitHub deployment status state to ours; null = still running, skip. */
export function mapStatus(state: string): DeploymentStatus | null {
  switch (state) {
    case "success":
    case "inactive": // superseded by a newer deploy, was successful
      return "success";
    case "failure":
    case "error":
      return "failure";
    default:
      return null;
  }
}

function toCommit(c: GhCommit): Commit | null {
  const date = c.commit.committer?.date;
  return date ? { sha: c.sha, committedAt: date } : null;
}

/**
 * Pull deployments and the commits each one shipped.
 * Commits for a deploy = compare(last successful deploy in same env ... this deploy),
 * so a fix deploy after a failure also counts the commits the failed one tried to ship.
 */
export async function fetchRepoData(
  gh: GitHubClient,
  owner: string,
  repo: string,
  since: Date,
): Promise<SyncResult> {
  const all = (await gh.listDeployments(owner, repo))
    .filter((d) => d.created_at >= since)
    .sort((a, b) => a.created_at.getTime() - b.created_at.getTime());

  const deployments: Deployment[] = [];
  const commits = new Map<string, Commit>();
  const lastGoodShaByEnv = new Map<string, string>();

  for (const d of all) {
    const status = await gh.latestStatus(owner, repo, d.id);
    const mapped = status && mapStatus(status.state);
    if (!mapped) continue;

    const prev = lastGoodShaByEnv.get(d.environment);
    const shipped =
      prev && prev !== d.sha
        ? await gh.compare(owner, repo, prev, d.sha)
        : [await gh.getCommit(owner, repo, d.sha)];
    if (mapped === "success") lastGoodShaByEnv.set(d.environment, d.sha);

    const shas: string[] = [];
    for (const c of shipped) {
      const commit = toCommit(c);
      if (!commit) continue;
      commits.set(commit.sha, commit);
      shas.push(commit.sha);
    }
    const pr = (await gh.pullsForCommit(owner, repo, d.sha))[0];
    deployments.push({
      id: String(d.id),
      createdAt: d.created_at,
      status: mapped,
      environment: d.environment,
      commitShas: shas,
      ...(pr && {
        pullRequest: {
          number: pr.number,
          title: pr.title,
          author: pr.user?.login ?? "ghost",
          url: pr.html_url,
        },
      }),
    });
  }

  return { deployments, commits: [...commits.values()] };
}
