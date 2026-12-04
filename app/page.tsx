import { Suspense } from "react";
import { requireUser } from "@/src/lib/auth/server";
import { SessionProvider } from "@/src/lib/auth/session";
import { ExajunDashboard } from "@/src/features/exajun/ExajunDashboard";

async function AuthenticatedDashboard() {
  const user = await requireUser();
  return (
    <SessionProvider user={user}>
      <ExajunDashboard />
    </SessionProvider>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<p role="status">Loading…</p>}>
      <AuthenticatedDashboard />
    </Suspense>
  );
}
