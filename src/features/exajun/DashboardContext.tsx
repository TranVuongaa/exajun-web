"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  useRegistryApi,
  useResource,
  type Profile,
} from "@/src/lib/api/registry";

export const dashboardSections = [
  "dashboard",
  "fleet",
  "factory",
  "analytics",
  "alerts",
  "settings",
  "system",
] as const;
export type DashboardSection = (typeof dashboardSections)[number];

function useDashboardState() {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const org = params.get("org") ?? "";
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => setRevision((value) => value + 1), []);
  const profileApi = useRegistryApi(org);
  const profile = useResource<Profile>(profileApi, "/me", revision);
  const me = profile.data;
  const api = useRegistryApi(org || me?.orgId || "");
  const requested = params.get("section");
  const section =
    dashboardSections.find((value) => value === requested) ?? "dashboard";
  const active = pathname === "/robots" ? "robots" : section;
  const scopedOrg = org || me?.orgId || "";
  const href = (destination: string) => {
    const next = new URLSearchParams();
    if (scopedOrg) next.set("org", scopedOrg);
    if (destination !== "dashboard" && destination !== "robots")
      next.set("section", destination);
    const path = destination === "robots" ? "/robots" : "/";
    return `${path}${next.size ? `?${next}` : ""}`;
  };
  const navigateRegistry = (
    values: Record<string, string | number | undefined>,
    reset = true,
  ) => {
    const next = new URLSearchParams(
      pathname === "/robots" ? params.toString() : "",
    );
    if (scopedOrg) next.set("org", scopedOrg);
    if (reset) next.set("page", "1");
    for (const [key, value] of Object.entries(values)) {
      if (value === undefined || value === "") next.delete(key);
      else next.set(key, String(value));
    }
    router.push(`/robots?${next}`, { scroll: false });
  };
  const changeOrganization = (nextOrg: string) => {
    // Carry only the current section/tab into a new organization. Record IDs,
    // filters and pagination belong to the old scope.
    const next = new URLSearchParams({ org: nextOrg });
    if (pathname === "/robots") {
      const tab = params.get("tab");
      if (tab) next.set("tab", tab);
    } else if (section !== "dashboard") next.set("section", section);
    router.push(`${pathname}?${next}`, { scroll: false });
  };
  return {
    org,
    profile,
    me,
    api,
    revision,
    refresh,
    section,
    active,
    href,
    navigateRegistry,
    changeOrganization,
  };
}
const DashboardContext = createContext<ReturnType<
  typeof useDashboardState
> | null>(null);
export function DashboardProvider({ children }: { children: ReactNode }) {
  const value = useDashboardState();
  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
}
export function useDashboard() {
  const value = useContext(DashboardContext);
  if (!value) throw new Error("Dashboard provider missing");
  return value;
}
