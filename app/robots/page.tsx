import { Suspense } from "react";
import { requireUser } from "@/src/lib/auth/server";
import { SessionProvider } from "@/src/lib/auth/session";
import { Registry } from "@/src/features/robot-registry/Registry";
async function ProtectedRegistry() {
  const user = await requireUser();
  return (
    <SessionProvider user={user}>
      <Registry />
    </SessionProvider>
  );
}
export default function RobotsPage() {
  return (
    <Suspense fallback={<p role="status">Loading Robot Registry…</p>}>
      <ProtectedRegistry />
    </Suspense>
  );
}
