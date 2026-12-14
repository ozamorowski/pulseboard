import { connection } from "next/server";
import { auth, isAllowedLogin } from "@/auth";

export type Viewer =
  | { status: "anonymous" }
  | { status: "forbidden"; login: string | undefined }
  | { status: "allowed"; login: string };

/** Who is looking at synced data. Request-time only. */
export async function getViewer(): Promise<Viewer> {
  await connection();
  const session = await auth().catch(() => null);
  if (!session) return { status: "anonymous" };
  if (!isAllowedLogin(session.login)) return { status: "forbidden", login: session.login };
  return { status: "allowed", login: session.login! };
}
