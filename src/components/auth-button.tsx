import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { auth, signIn, signOut } from "@/auth";

async function getSession() {
  // Session is per request; Auth.js also reads crypto, which must not run during prerender.
  await connection();
  try {
    return await auth();
  } catch (e) {
    unstable_rethrow(e); // let Next.js handle its own control-flow errors (prerender, redirects)
    // Misconfigured auth (e.g. missing AUTH_SECRET) must not take down public pages like /demo.
    console.error(e);
    return null;
  }
}

export async function AuthButton() {
  const session = await getSession();

  if (session) {
    return (
      <form
        action={async () => {
          "use server";
          await signOut();
        }}
      >
        <button className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm dark:border-zinc-700">
          Sign out <span className="hidden sm:inline">{session.user?.name}</span>
        </button>
      </form>
    );
  }

  return (
    <form
      action={async () => {
        "use server";
        await signIn("github");
      }}
    >
      <button className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm text-white dark:bg-white dark:text-zinc-900">
        Sign in<span className="hidden sm:inline"> with GitHub</span>
      </button>
    </form>
  );
}
