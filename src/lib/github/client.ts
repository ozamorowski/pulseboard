import { z } from "zod";

const API = "https://api.github.com";

export class GitHubRateLimitError extends Error {
  constructor(public readonly resetAt: Date) {
    super(`GitHub rate limit hit, resets at ${resetAt.toISOString()}`);
    this.name = "GitHubRateLimitError";
  }
}

export class GitHubApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(`GitHub API ${status}: ${message}`);
    this.name = "GitHubApiError";
  }
}

const deploymentSchema = z.object({
  id: z.number(),
  sha: z.string(),
  environment: z.string(),
  created_at: z.coerce.date(),
});
const statusSchema = z.object({ state: z.string(), created_at: z.coerce.date() });
const commitSchema = z.object({
  sha: z.string(),
  commit: z.object({ committer: z.object({ date: z.coerce.date() }).nullable() }),
});
const pullSchema = z.object({
  number: z.number(),
  title: z.string(),
  html_url: z.string(),
  user: z.object({ login: z.string() }).nullable(),
});
const compareSchema = z.object({ commits: z.array(commitSchema) });

export type GhDeployment = z.infer<typeof deploymentSchema>;
export type GhDeploymentStatus = z.infer<typeof statusSchema>;
export type GhCommit = z.infer<typeof commitSchema>;
export type GhPull = z.infer<typeof pullSchema>;

function nextLink(header: string | null): string | null {
  const m = header?.match(/<([^>]+)>;\s*rel="next"/);
  return m?.[1] ?? null;
}

export class GitHubClient {
  constructor(
    private readonly token: string,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {}

  private async request(url: string): Promise<Response> {
    const res = await this.fetchImpl(url.startsWith("http") ? url : `${API}${url}`, {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${this.token}`,
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });
    if (
      (res.status === 403 || res.status === 429) &&
      res.headers.get("x-ratelimit-remaining") === "0"
    ) {
      const reset = Number(res.headers.get("x-ratelimit-reset") ?? 0);
      throw new GitHubRateLimitError(new Date(reset * 1000));
    }
    if (!res.ok) throw new GitHubApiError(res.status, await res.text());
    return res;
  }

  private async getAll<T>(path: string, schema: z.ZodType<T>, maxPages = 10): Promise<T[]> {
    const out: T[] = [];
    let url: string | null = path;
    for (let page = 0; url && page < maxPages; page++) {
      const res = await this.request(url);
      out.push(...z.array(schema).parse(await res.json()));
      url = nextLink(res.headers.get("link"));
    }
    return out;
  }

  listDeployments(owner: string, repo: string, environment?: string): Promise<GhDeployment[]> {
    const q = new URLSearchParams({ per_page: "100" });
    if (environment) q.set("environment", environment);
    return this.getAll(`/repos/${owner}/${repo}/deployments?${q}`, deploymentSchema);
  }

  async latestStatus(owner: string, repo: string, id: number): Promise<GhDeploymentStatus | null> {
    const res = await this.request(`/repos/${owner}/${repo}/deployments/${id}/statuses?per_page=1`);
    return z.array(statusSchema).parse(await res.json())[0] ?? null;
  }

  async compare(owner: string, repo: string, base: string, head: string): Promise<GhCommit[]> {
    const res = await this.request(`/repos/${owner}/${repo}/compare/${base}...${head}`);
    return compareSchema.parse(await res.json()).commits;
  }

  /** PRs that contain this commit (merged PR first). */
  async pullsForCommit(owner: string, repo: string, sha: string): Promise<GhPull[]> {
    const res = await this.request(`/repos/${owner}/${repo}/commits/${sha}/pulls`);
    return z.array(pullSchema).parse(await res.json());
  }

  async getCommit(owner: string, repo: string, sha: string): Promise<GhCommit> {
    const res = await this.request(`/repos/${owner}/${repo}/commits/${sha}`);
    return commitSchema.parse(await res.json());
  }
}
