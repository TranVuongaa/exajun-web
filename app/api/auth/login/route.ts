import { NextResponse } from "next/server";
import { apiUrl, SESSION_COOKIE, sameOrigin } from "@/src/lib/auth/server";
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return NextResponse.json(
      { message: "Request origin is not allowed." },
      { status: 403 },
    );
  try {
    const raw = await request.text();
    if (raw.length > 4096)
      return NextResponse.json(
        { message: "Request too large." },
        { status: 413 },
      );
    const upstream = await fetch(`${apiUrl()}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: raw,
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    const data = await upstream.json();
    if (!upstream.ok)
      return NextResponse.json(data, {
        status: upstream.status,
        headers: { "Cache-Control": "no-store" },
      });
    const response = NextResponse.json(
      { user: data.user },
      { headers: { "Cache-Control": "no-store" } },
    );
    response.cookies.set(SESSION_COOKIE, data.token, {
      httpOnly: true,
      secure: new URL(request.url).protocol === "https:",
      sameSite: "lax",
      path: "/",
      expires: new Date(data.expiresAt),
    });
    return response;
  } catch {
    return NextResponse.json(
      { message: "Sign-in service unavailable. Retry shortly." },
      { status: 503 },
    );
  }
}
