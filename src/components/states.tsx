import Link from "next/link";

interface StateProps {
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
}

function StateBox({
  title,
  children,
  action,
  tone,
}: StateProps & { tone: "neutral" | "warn" | "error" }) {
  const border = {
    neutral: "border-zinc-200 dark:border-zinc-800",
    warn: "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30",
    error: "border-red-300 bg-red-50 dark:border-red-900 dark:bg-red-950/30",
  }[tone];
  return (
    <div
      role={tone === "neutral" ? "status" : "alert"}
      className={`rounded-xl border border-dashed p-10 text-center ${border}`}
    >
      <p className="font-medium">{title}</p>
      {children && <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{children}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function EmptyState(props: StateProps) {
  return <StateBox tone="neutral" {...props} />;
}

export function ErrorState(props: StateProps) {
  return <StateBox tone="error" {...props} />;
}

export function RateLimitState({ resetAt }: { resetAt: Date }) {
  const time = resetAt.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
  return (
    <StateBox tone="warn" title="GitHub rate limit reached">
      Showing the last synced data. GitHub allows more requests at {time} UTC.
    </StateBox>
  );
}

export function BackLink() {
  return (
    <Link href="/" className="text-sm font-medium underline">
      Back to home
    </Link>
  );
}

export function DashboardSkeleton() {
  const block = "animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-900";
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className={`h-8 w-72 ${block}`} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className={`h-32 ${block}`} />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className={`h-72 ${block}`} />
        ))}
      </div>
      <div className={`h-96 ${block}`} />
    </div>
  );
}
