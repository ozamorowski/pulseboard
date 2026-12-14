import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { server } from "@/test/msw";
import { GitHubApiError, GitHubClient, GitHubRateLimitError } from "./client";

const API = "https://api.github.com";
const dep = (id: number) => ({
  id,
  sha: `sha${id}`,
  environment: "production",
  created_at: "2026-01-01T00:00:00Z",
});

describe("GitHubClient", () => {
  it("follows pagination links and sends auth header", async () => {
    let auth: string | null = null;
    server.use(
      http.get(`${API}/repos/o/r/deployments`, ({ request }) => {
        auth = request.headers.get("authorization");
        const page = new URL(request.url).searchParams.get("page");
        if (page === "2") return HttpResponse.json([dep(3)]);
        return HttpResponse.json([dep(1), dep(2)], {
          headers: { link: `<${API}/repos/o/r/deployments?page=2>; rel="next"` },
        });
      }),
    );
    const list = await new GitHubClient("t0k").listDeployments("o", "r");
    expect(list.map((d) => d.id)).toEqual([1, 2, 3]);
    expect(list[0]?.created_at).toBeInstanceOf(Date);
    expect(auth).toBe("Bearer t0k");
  });

  it("throws GitHubRateLimitError when quota is exhausted", async () => {
    server.use(
      http.get(`${API}/repos/o/r/deployments`, () =>
        HttpResponse.json(
          { message: "rate limited" },
          {
            status: 403,
            headers: { "x-ratelimit-remaining": "0", "x-ratelimit-reset": "1800000000" },
          },
        ),
      ),
    );
    const err = await new GitHubClient("t").listDeployments("o", "r").catch((e: unknown) => e);
    expect(err).toBeInstanceOf(GitHubRateLimitError);
    expect((err as GitHubRateLimitError).resetAt.getTime()).toBe(1_800_000_000_000);
  });

  it("throws GitHubApiError on other failures", async () => {
    server.use(
      http.get(`${API}/repos/o/r/commits/x`, () => new HttpResponse("nope", { status: 404 })),
    );
    await expect(new GitHubClient("t").getCommit("o", "r", "x")).rejects.toBeInstanceOf(
      GitHubApiError,
    );
  });
});
