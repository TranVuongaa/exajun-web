import { Suspense, type ReactNode } from "react";
import { requireUser } from "@/src/lib/auth/server";
import { SessionProvider } from "@/src/lib/auth/session";
import { DashboardShell } from "@/src/features/exajun/DashboardShell";

async function AuthenticatedLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  return (
    <SessionProvider user={user}>
      <DashboardShell>{children}</DashboardShell>
    </SessionProvider>
  );
}
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<p role="status">Loading dashboard…</p>}>
      <AuthenticatedLayout>{children}</AuthenticatedLayout>
    </Suspense>
  );
}
