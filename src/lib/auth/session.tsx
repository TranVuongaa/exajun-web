"use client";
import { createContext, useContext, type ReactNode } from "react";
const SessionContext = createContext<{
  id: string;
  email: string;
  name: string;
} | null>(null);
export function SessionProvider({
  user,
  children,
}: {
  user: { id: string; email: string; name: string };
  children: ReactNode;
}) {
  return (
    <SessionContext.Provider value={user}>{children}</SessionContext.Provider>
  );
}
export function useSession() {
  const user = useContext(SessionContext);
  if (!user) throw new Error("Session provider missing");
  return user;
}
export async function signOut() {
  const response = await fetch("/api/auth/logout", { method: "POST" });
  if (!response.ok) throw new Error("Unable to sign out. Retry shortly.");
  // A full navigation clears all private client state across session changes.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign("/sign-in");
}
