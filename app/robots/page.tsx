import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { Registry } from "@/src/features/robot-registry/Registry";
async function ProtectedRegistry() {
  await auth.protect();
  return <Registry />;
}
export default function RobotsPage() {
  return (
    <Suspense fallback={<p role="status">Loading Robot Registry…</p>}>
      <ProtectedRegistry />
    </Suspense>
  );
}
