"use client";
import { useEffect, useRef, useState } from "react";
import { Bell, Search, UserCircle } from "lucide-react";
import { signOut, useSession } from "@/src/lib/auth/session";
import {
  ApiError,
  useResource,
  type ApiClient,
  type Page,
  type Notification,
  type SearchResult,
} from "@/src/lib/api/registry";
import { Button, ErrorBox, Timestamp } from "../robot-registry/ui";
import { useDashboard } from "./DashboardContext";
import s from "../robot-registry/Registry.module.css";
import shell from "./DashboardShell.module.css";

export function DashboardHeader() {
  const {
    api,
    me,
    org,
    revision,
    refresh,
    navigateRegistry: update,
    changeOrganization,
    profile,
  } = useDashboard();
  const user = useSession();
  const [actionError, setActionError] = useState<ApiError>();
  const [paging, setPaging] = useState({ scope: api.scope, page: 1 });
  const notificationPage = paging.scope === api.scope ? paging.page : 1;
  const setNotificationPage = (change: (page: number) => number) =>
    setPaging({ scope: api.scope, page: change(notificationPage) });
  const notifications = useResource<
    Page<Notification> & { unreadCount: number }
  >(
    api,
    me ? `/notifications?pageSize=10&page=${notificationPage}` : null,
    revision,
  );
  return (
    <>
      <header className={`${s.topbar} ${shell.header}`}>
        <GlobalSearch
          key={api.scope}
          api={api}
          enabled={!!me}
          choose={(result) => {
            if (result.kind === "robot")
              update({ tab: "robots", robotId: result.id }, false);
            else
              update({
                tab: "robots",
                robotId: undefined,
                [result.kind === "site" ? "siteId" : "groupId"]: result.id,
              });
          }}
        />
        <details className={s.popover}>
          <summary
            aria-label={`Notifications${notifications.data?.unreadCount ? `, ${notifications.data.unreadCount} unread` : ""}`}
          >
            <Bell size={23} />
            {!!notifications.data?.unreadCount && (
              <span className={s.unread}>{notifications.data.unreadCount}</span>
            )}
          </summary>
          <div>
            <h3>Notifications</h3>
            <ErrorBox error={notifications.error} retry={refresh} />
            {notifications.data?.items.length ? (
              notifications.data.items.map((n) => (
                <button
                  key={n.id}
                  onClick={() => {
                    void api
                      .request(`/notifications/${n.id}`, {
                        method: "PATCH",
                        body: { read: true },
                      })
                      .then(() => {
                        refresh();
                        if (n.robotId)
                          update({ tab: "robots", robotId: n.robotId }, false);
                      })
                      .catch((e) => setActionError(e as ApiError));
                  }}
                >
                  <strong>
                    {n.readAt ? "" : "● "}
                    {n.message}
                  </strong>
                  <Timestamp value={n.createdAt} />
                </button>
              ))
            ) : (
              <p>
                {notifications.loading
                  ? "Loading notifications…"
                  : notifications.error || !me
                    ? "Notifications unavailable."
                    : "No notifications."}
              </p>
            )}
            {notifications.data && (
              <div className={s.notificationPaging}>
                <Button
                  aria-label="Previous notifications"
                  disabled={notificationPage <= 1}
                  onClick={() => setNotificationPage((n) => n - 1)}
                >
                  Previous
                </Button>
                <span>
                  {notificationPage} /{" "}
                  {Math.max(1, Math.ceil(notifications.data.total / 10))}
                </span>
                <Button
                  aria-label="Next notifications"
                  disabled={notificationPage * 10 >= notifications.data.total}
                  onClick={() => setNotificationPage((n) => n + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </div>
        </details>
        <details className={s.popover}>
          <summary className={s.account} aria-label="Account menu">
            <UserCircle size={32} />
            <span>
              {me?.name ?? user.name}
              <small>{me?.role ?? "Loading profile"}</small>
            </span>
          </summary>
          <div>
            <p>{me?.email ?? user.email}</p>
            {me && (
              <label>
                Organization
                <select
                  aria-label="Organization"
                  value={org || me.orgId}
                  onChange={(e) => {
                    setActionError(undefined);
                    changeOrganization(e.target.value);
                  }}
                >
                  {me.orgs.map((o) => (
                    <option key={o.orgId} value={o.orgId}>
                      {o.name} · {o.role}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <Button
              onClick={() =>
                void signOut().catch((error) =>
                  setActionError(new ApiError(503, error.message)),
                )
              }
            >
              Sign out
            </Button>
          </div>
        </details>
      </header>
      <ErrorBox error={profile.error ?? actionError} retry={refresh} />
    </>
  );
}
function GlobalSearch({
  api,
  enabled,
  choose,
}: {
  api: ApiClient;
  enabled: boolean;
  choose: (item: SearchResult) => void;
}) {
  const [value, setValue] = useState("");
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        ref.current?.querySelector("input")?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    const timer = setTimeout(() => setQuery(value.trim()), 300);
    return () => clearTimeout(timer);
  }, [value]);
  const results = useResource<SearchResult[]>(
    api,
    enabled && query
      ? `/registry/search?q=${encodeURIComponent(query)}&limit=20`
      : null,
  );
  return (
    <div className={s.globalSearch} ref={ref}>
      <Search size={20} />
      <input
        aria-label="Search robots, serials, sites, groups"
        placeholder="Search robots, serials, sites, groups…"
        value={value}
        maxLength={100}
        disabled={!enabled}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setValue("");
          if (e.key === "ArrowDown") {
            e.preventDefault();
            ref.current
              ?.querySelector<HTMLButtonElement>("[data-result]")
              ?.focus();
          }
        }}
      />
      {value.trim() && (
        <div className={s.searchResults}>
          <ErrorBox error={results.error} />
          {results.loading || query !== value.trim() ? (
            <p>Searching…</p>
          ) : results.data?.length ? (
            results.data.map((item, i) => (
              <button
                data-result
                key={`${item.kind}:${item.id}`}
                onClick={() => {
                  choose(item);
                  setValue("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setValue("");
                  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                    e.preventDefault();
                    const nodes =
                      ref.current?.querySelectorAll<HTMLButtonElement>(
                        "[data-result]",
                      );
                    const next = i + (e.key === "ArrowDown" ? 1 : -1);
                    nodes?.[next]?.focus();
                  }
                }}
              >
                <small>{item.kind}</small>
                {item.label}
              </button>
            ))
          ) : (
            <p>No results.</p>
          )}
        </div>
      )}
    </div>
  );
}
