import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { ExajunDashboard } from "@/src/features/exajun/ExajunDashboard";

async function AuthenticatedDashboard() {
  await auth.protect();
  return <ExajunDashboard />;
}

export default function Home() {
  return (
    <Suspense fallback={<p role="status">Loading…</p>}>
      <AuthenticatedDashboard />
    </Suspense>
  );
}
