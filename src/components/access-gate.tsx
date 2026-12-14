import { signIn } from "@/auth";
import { EmptyState } from "@/components/states";
import type { Viewer } from "@/lib/access/viewer";

/** Shown instead of synced data when the viewer is not allowed to see it. */
export function AccessGate({ viewer }: { viewer: Exclude<Viewer, { status: "allowed" }> }) {
  if (viewer.status === "anonymous") {
    return (
      <EmptyState
        title="Sign in to see your repos"
        action={
          <form
            action={async () => {
              "use server";
              await signIn("github");
            }}
          >
            <button className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm text-white dark:bg-white dark:text-zinc-900">
              Sign in with GitHub
            </button>
          </form>
        }
      >
        Synced data can include private repos, so it is only shown to allowed GitHub accounts.
      </EmptyState>
    );
  }
  return (
    <EmptyState title="No access">
      {viewer.login ? <code>{viewer.login}</code> : "This account"} is not in{" "}
      <code>ALLOWED_LOGINS</code>. Try the{" "}
      <a href="/demo" className="underline">
        demo
      </a>{" "}
      instead.
    </EmptyState>
  );
}
