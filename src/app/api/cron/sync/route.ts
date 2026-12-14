import { getDb } from "@/lib/db";
import { listRepos, saveSync } from "@/lib/db/store";
import { GitHubClient } from "@/lib/github/client";
import { fetchRepoData } from "@/lib/github/sync";

const SYNC_WINDOW_DAYS = 90;

/** Called by Vercel Cron. Re-syncs every tracked repo with a server token. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const token = process.env.GITHUB_TOKEN;
  if (!token) return new Response("GITHUB_TOKEN not set", { status: 500 });

  const db = getDb();
  const gh = new GitHubClient(token);
  const since = new Date(Date.now() - SYNC_WINDOW_DAYS * 24 * 3_600_000);
  const results: Record<string, number | string> = {};

  for (const fullName of await listRepos(db)) {
    const [owner, repo] = fullName.split("/");
    if (!owner || !repo) continue;
    try {
      const data = await fetchRepoData(gh, owner, repo, since);
      await saveSync(db, fullName, data);
      results[fullName] = data.deployments.length;
    } catch (e) {
      results[fullName] = e instanceof Error ? e.message : "failed";
    }
  }
  return Response.json({ synced: results });
}
