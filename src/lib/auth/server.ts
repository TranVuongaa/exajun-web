import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
export const SESSION_COOKIE = "exajun_session";
export const apiUrl = () => process.env.API_URL ?? "http://localhost:3001";
export type SessionUser = { id: string; email: string; name: string };
export async function requireUser(): Promise<SessionUser> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) redirect("/sign-in");
  const response = await fetch(`${apiUrl()}/api/v1/auth/session`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  if (response.status === 401) redirect("/sign-in");
  if (!response.ok)
    throw new Error(
      "Authentication is temporarily unavailable. Retry shortly.",
    );
  return response.json();
}
export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return (
    origin === new URL(request.url).origin &&
    request.headers.get("sec-fetch-site") !== "cross-site"
  );
}
