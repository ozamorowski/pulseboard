const STEPS: { env: string; what: string }[] = [
  { env: "DATABASE_URL", what: "Postgres connection (Neon adds it for you)" },
  {
    env: "GITHUB_TOKEN",
    what: "fine-grained token, read-only Contents, Deployments, Pull requests",
  },
  { env: "TRACKED_REPOS", what: "repos to sync, e.g. owner/repo,owner/other" },
  { env: "CRON_SECRET", what: "random string protecting the sync endpoint" },
  { env: "ALLOWED_LOGINS", what: "GitHub usernames allowed to view synced data" },
];

/** Checklist of env vars, ticked when set. Never shows values. */
export function SetupSteps({ present }: { present: Record<string, boolean> }) {
  return (
    <ol className="mx-auto mt-4 max-w-xl space-y-2 text-left text-sm">
      {STEPS.map((s) => (
        <li key={s.env} className="flex gap-2">
          <span aria-hidden className={present[s.env] ? "text-green-600" : "text-zinc-400"}>
            {present[s.env] ? "✓" : "○"}
          </span>
          <span>
            <code className="font-medium">{s.env}</code>{" "}
            <span className="sr-only">{present[s.env] ? "(set)" : "(missing)"}</span>
            <span className="text-zinc-500"> — {s.what}</span>
          </span>
        </li>
      ))}
      <li className="flex gap-2">
        <span aria-hidden className="text-zinc-400">
          ○
        </span>
        <span className="text-zinc-500">
          Run the first sync:{" "}
          <code>
            curl -H &quot;Authorization: Bearer $CRON_SECRET&quot; https://your-app/api/cron/sync
          </code>
          . After that it runs daily.
        </span>
      </li>
    </ol>
  );
}

export function envPresence(): Record<string, boolean> {
  return Object.fromEntries(
    ["DATABASE_URL", "GITHUB_TOKEN", "TRACKED_REPOS", "CRON_SECRET", "ALLOWED_LOGINS"].map((k) => [
      k,
      Boolean(process.env[k] ?? (k === "DATABASE_URL" ? process.env.POSTGRES_URL : undefined)),
    ]),
  );
}
