import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";

declare module "next-auth" {
  interface Session {
    /** GitHub username of the signed-in user. */
    login?: string;
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  // Sign-in only identifies the user; repo data is fetched with the server-side GITHUB_TOKEN.
  providers: [GitHub({ authorization: { params: { scope: "read:user" } } })],
  callbacks: {
    jwt({ token, profile }) {
      if (profile && typeof profile.login === "string") token.login = profile.login;
      return token;
    },
    session({ session, token }) {
      return { ...session, login: typeof token.login === "string" ? token.login : undefined };
    },
  },
});

/** Logins allowed to view synced (possibly private) repo data: ALLOWED_LOGINS="alice,bob". */
export function isAllowedLogin(
  login: string | undefined,
  env = process.env.ALLOWED_LOGINS,
): boolean {
  if (!login || !env) return false;
  return env
    .split(",")
    .map((l) => l.trim().toLowerCase())
    .includes(login.toLowerCase());
}
