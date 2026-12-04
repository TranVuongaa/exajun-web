import { cookies } from "next/headers";
import { apiUrl, SESSION_COOKIE, sameOrigin } from "@/src/lib/auth/server";
async function forward(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  if (!["GET", "HEAD"].includes(request.method) && !sameOrigin(request))
    return Response.json(
      { message: "Request origin is not allowed." },
      { status: 403 },
    );
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token)
    return Response.json({ message: "Sign in again." }, { status: 401 });
  const { path } = await params;
  if (path[0] === "auth" || path.some((part) => !/^[a-zA-Z0-9_-]+$/.test(part)))
    return Response.json({ message: "Invalid API path." }, { status: 400 });
  const headers = new Headers({ Authorization: `Bearer ${token}` });
  for (const name of ["content-type", "x-organization-id", "idempotency-key"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  try {
    const body = ["GET", "HEAD"].includes(request.method)
      ? undefined
      : await request.arrayBuffer();
    if (body && body.byteLength > 2200000)
      return Response.json({ message: "Request too large." }, { status: 413 });
    const upstream = await fetch(
      `${apiUrl()}/api/v1/${path.join("/")}${new URL(request.url).search}`,
      {
        method: request.method,
        headers,
        body,
        cache: "no-store",
        redirect: "manual",
        signal: AbortSignal.timeout(15000),
      },
    );
    const responseHeaders = new Headers({ "Cache-Control": "no-store" });
    for (const name of ["content-type", "content-disposition", "location"]) {
      const value = upstream.headers.get(name);
      if (value) responseHeaders.set(name, value);
    }
    return new Response(upstream.body, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch {
    return Response.json(
      { message: "API unavailable. Retry shortly." },
      { status: 503 },
    );
  }
}
export {
  forward as GET,
  forward as POST,
  forward as PUT,
  forward as PATCH,
  forward as DELETE,
};
