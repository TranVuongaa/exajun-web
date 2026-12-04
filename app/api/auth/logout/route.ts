import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { apiUrl, SESSION_COOKIE, sameOrigin } from "@/src/lib/auth/server";
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return NextResponse.json(
      { message: "Request origin is not allowed." },
      { status: 403 },
    );
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (token) {
    try {
      const upstream = await fetch(`${apiUrl()}/api/v1/auth/logout`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
      });
      if (!upstream.ok && upstream.status !== 401)
        return NextResponse.json(
          { message: "Unable to revoke session. Retry shortly." },
          { status: 503 },
        );
    } catch {
      return NextResponse.json(
        { message: "Unable to revoke session. Retry shortly." },
        { status: 503 },
      );
    }
  }
  const response = new NextResponse(null, { status: 204 });
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: new URL(request.url).protocol === "https:",
    path: "/",
    maxAge: 0,
  });
  return response;
}
