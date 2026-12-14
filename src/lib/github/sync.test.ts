import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { server } from "@/test/msw";
import { GitHubClient } from "./client";
import { fetchRepoData, mapStatus } from "./sync";

const API = "https://api.github.com/repos/o/r";
const commit = (sha: string, date: string) => ({ sha, commit: { committer: { date } } });

describe("mapStatus", () => {
  it.each([
    ["success", "success"],
    ["inactive", "success"],
    ["failure", "failure"],
    ["error", "failure"],
    ["in_progress", null],
    ["pending", null],
  ])("%s -> %s", (state, expected) => {
    expect(mapStatus(state)).toBe(expected);
  });
});

describe("fetchRepoData", () => {
  it("links each deploy to commits since the last successful deploy", async () => {
    server.use(
      http.get(`${API}/deployments`, () =>
        HttpResponse.json([
          // returned newest first, like GitHub
          { id: 3, sha: "c3", environment: "production", created_at: "2026-01-03T10:00:00Z" },
          { id: 2, sha: "c2", environment: "production", created_at: "2026-01-02T10:00:00Z" },
          { id: 1, sha: "c1", environment: "production", created_at: "2026-01-01T10:00:00Z" },
          { id: 0, sha: "c0", environment: "production", created_at: "2025-12-01T10:00:00Z" },
        ]),
      ),
      http.get(`${API}/deployments/:id/statuses`, ({ params }) =>
        HttpResponse.json([
          { state: params.id === "2" ? "failure" : "success", created_at: "2026-01-01T00:00:00Z" },
        ]),
      ),
      http.get(`${API}/commits/c1`, () => HttpResponse.json(commit("c1", "2026-01-01T08:00:00Z"))),
      http.get(`${API}/commits/:sha/pulls`, ({ params }) =>
        HttpResponse.json(
          params.sha === "c3"
            ? [
                {
                  number: 7,
                  title: "Fix c3",
                  html_url: "https://github.com/o/r/pull/7",
                  user: { login: "ann" },
                },
              ]
            : [],
        ),
      ),
      http.get(`${API}/compare/:range`, ({ params }) => {
        const head = String(params.range).split("...")[1];
        return HttpResponse.json({
          commits:
            head === "c2"
              ? [commit("c2", "2026-01-02T06:00:00Z")]
              : [commit("c2", "2026-01-02T06:00:00Z"), commit("c3", "2026-01-03T09:00:00Z")],
        });
      }),
    );

    const data = await fetchRepoData(
      new GitHubClient("t"),
      "o",
      "r",
      new Date("2026-01-01T00:00:00Z"),
    );

    expect(data.deployments.map((d) => [d.id, d.status, d.commitShas])).toEqual([
      ["1", "success", ["c1"]],
      ["2", "failure", ["c2"]],
      // compared against c1 (last success), so includes c2 from the failed deploy
      ["3", "success", ["c2", "c3"]],
    ]);
    expect(data.commits.map((c) => c.sha).sort()).toEqual(["c1", "c2", "c3"]);
    expect(data.deployments[2]?.pullRequest).toEqual({
      number: 7,
      title: "Fix c3",
      author: "ann",
      url: "https://github.com/o/r/pull/7",
    });
    expect(data.deployments[0]?.pullRequest).toBeUndefined();
  });
});
