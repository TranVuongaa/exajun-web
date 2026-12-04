"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { signOut } from "@/src/lib/auth/session";
import {
  Bot as RobotIcon,
  Search,
  Upload,
  Download,
  Plus,
  Bell,
  UserCircle,
  Menu,
  Server,
  ChartNoAxesCombined,
  LayoutDashboard,
  Cpu,
  FlaskConical,
  Layers,
  Settings,
  CircleHelp,
  Hourglass,
  Archive,
  CheckCircle2,
  MoreHorizontal,
  ArrowUpDown,
  Users,
} from "lucide-react";
import {
  ApiError,
  catalog,
  useRegistryApi,
  useResource,
  type ApiClient,
  type Profile,
  type Summary,
  type Robot,
  type Group,
  type Registration,
  type Audit,
  type Page,
  type Notification,
  type Model,
  type Owner,
  type Site,
  type SearchResult,
  type Operation,
} from "@/src/lib/api/registry";
import {
  Panel,
  Button,
  Badge,
  ErrorBox,
  Loading,
  Empty,
  Pagination,
  SearchField,
  Timestamp,
} from "./ui";
import { RegistryDialog, type DialogState } from "./RegistryDialog";
import { RobotDetail, AuditList } from "./RobotDetail";
import s from "./Registry.module.css";
export function Registry() {
  const params = useSearchParams();
  const router = useRouter();
  const org = params.get("org") ?? "";
  const profileApi = useRegistryApi(org);
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => setRevision((n) => n + 1), []);
  const profile = useResource<Profile>(profileApi, "/me", revision);
  const me = profile.data;
  const api = useRegistryApi(org || me?.orgId || "");
  const [dialog, setDialog] = useState<DialogState>();
  const [menu, setMenu] = useState(false);
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState<ApiError>();
  const [exporting, setExporting] = useState(false);
  const [operation, setOperation] = useState<Operation>();
  const update = useCallback(
    (values: Record<string, string | number | undefined>, reset = true) => {
      const next = new URLSearchParams(params.toString());
      if (reset) next.set("page", "1");
      for (const [key, value] of Object.entries(values)) {
        if (value === undefined || value === "") next.delete(key);
        else next.set(key, String(value));
      }
      router.push(`/robots?${next.toString()}`, { scroll: false });
    },
    [params, router],
  );
  const tab = ["robots", "groups", "requests", "audit"].includes(
    params.get("tab") ?? "",
  )
    ? params.get("tab")!
    : "robots";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const pageSize = [6, 12, 24, 50, 100].includes(Number(params.get("pageSize")))
    ? Number(params.get("pageSize"))
    : 6;
  const filters = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
    sort: params.get("sort") ?? "displayId:asc",
  });
  for (const key of ["q", "type", "lifecycle", "siteId", "groupId"])
    if (params.get(key)) filters.set(key, params.get(key)!);
  const inventoryPath = `/robots?${filters}`;
  const inventory = useResource<Page<Robot>>(
    api,
    me && tab === "robots" ? inventoryPath : null,
    revision,
  );
  const summary = useResource<Summary>(
    api,
    me ? "/registry/summary" : null,
    revision,
  );
  const groupPath = `/groups?page=${page}&pageSize=${pageSize}&q=${encodeURIComponent(params.get("q") ?? "")}`;
  const groupList = useResource<Page<Group>>(
    api,
    me && tab === "groups" ? groupPath : null,
    revision,
  );
  const requestPath = `/registration-requests?page=${page}&pageSize=${pageSize}&status=${encodeURIComponent(params.get("status") ?? "pending")}`;
  const requests = useResource<Page<Registration>>(
    api,
    me && tab === "requests" ? requestPath : null,
    revision,
  );
  const auditQuery = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  });
  for (const key of ["robotId", "action", "actorId", "from", "to"])
    if (params.get(`audit_${key}`))
      auditQuery.set(key, params.get(`audit_${key}`)!);
  const audit = useResource<Page<Audit>>(
    api,
    me && tab === "audit" ? `/audit-events?${auditQuery}` : null,
    revision,
  );
  const [notificationPage, setNotificationPage] = useState(1);
  const notifications = useResource<
    Page<Notification> & { unreadCount: number }
  >(
    api,
    me ? `/notifications?pageSize=10&page=${notificationPage}` : null,
    revision,
  );
  const [catalogs, setCatalogs] = useState<{
    scope: string;
    models: Model[];
    owners: Owner[];
    sites: Site[];
    groups: Group[];
    error?: ApiError;
  }>();
  const ready = !!me;
  useEffect(() => {
    if (!ready) return;
    const controller = new AbortController();
    void Promise.all([
      catalog<Model>(api, "/robot-models", controller.signal),
      catalog<Owner>(api, "/owners", controller.signal),
      catalog<Site>(api, "/sites", controller.signal),
      catalog<Group>(api, "/groups", controller.signal),
    ])
      .then(([models, owners, sites, groups]) => {
        if (!controller.signal.aborted)
          setCatalogs({ scope: api.scope, models, owners, sites, groups });
      })
      .catch((e: ApiError) => {
        if (!controller.signal.aborted)
          setCatalogs((old) => ({
            scope: api.scope,
            models: old?.scope === api.scope ? old.models : [],
            owners: old?.scope === api.scope ? old.owners : [],
            sites: old?.scope === api.scope ? old.sites : [],
            groups: old?.scope === api.scope ? old.groups : [],
            error: e,
          }));
      });
    return () => controller.abort();
  }, [api, ready, revision]);
  const options = catalogs?.scope === api.scope ? catalogs : undefined;
  const selectionKey = `${api.scope}:${inventoryPath}:${tab}`;
  const [selection, setSelection] = useState<{ key: string; ids: string[] }>({
    key: "",
    ids: [],
  });
  const selected = selection.key === selectionKey ? selection.ids : [];
  const rows = inventory.data?.items ?? [];
  const selectedRows = rows.filter((r) => selected.includes(r.id));
  const select = (ids: string[]) => setSelection({ key: selectionKey, ids });
  const all = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (all.current)
      all.current.indeterminate =
        selected.length > 0 && selected.length < rows.length;
  }, [selected.length, rows.length]);
  const id = params.get("robotId") ?? rows[0]?.id;
  const detailTab = params.get("detailTab") ?? "identity";
  const can = (permission: string) => !!me?.permissions.includes(permission);
  const selectRobot = (robotId: string) => update({ robotId }, false);
  const open = (value: DialogState) => {
    setActionError(undefined);
    setDialog(value);
  };
  async function download() {
    setExporting(true);
    setActionError(undefined);
    try {
      const query = new URLSearchParams(filters);
      query.delete("page");
      query.delete("pageSize");
      if (selected.length) query.set("ids", selected.join(","));
      const blob = await api.request<Blob>(`/robots/export?${query}`, {
        download: true,
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "robot-registry.csv";
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      setActionError(e as ApiError);
    } finally {
      setExporting(false);
    }
  }
  const pageChange = (n: number, size: number) =>
    update({ page: n, pageSize: size }, false);
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return (
    <div className={s.shell}>
      <aside className={`${s.sidebar} ${menu ? s.mobileOpen : ""}`}>
        <Link href="/" className={s.logo}>
          <span>◌ EXAJUN</span>
          <small>ROBOT MANAGEMENT</small>
        </Link>
        <nav aria-label="Main navigation">
          <Link href="/robots" aria-current="page">
            <RobotIcon />
            Robot Registry
          </Link>
          {[
            [Server, "Device Management"],
            [ChartNoAxesCombined, "Telemetry"],
            [LayoutDashboard, "Robot Dashboard"],
            [Cpu, "Firmware & OTA"],
            [FlaskConical, "Test Management"],
            [Layers, "AI Integration"],
          ].map(([Icon, label]) => {
            const Glyph = Icon as typeof RobotIcon;
            return (
              <button
                key={String(label)}
                title="Not implemented"
                onClick={() => {
                  setNotice(`${label}: not implemented.`);
                  setMenu(false);
                }}
              >
                <Glyph />
                {String(label)}
              </button>
            );
          })}
        </nav>
        <nav className={s.sidebarBottom} aria-label="Support">
          {[
            [Settings, "Settings"],
            [CircleHelp, "Help"],
          ].map(([Icon, label]) => {
            const Glyph = Icon as typeof RobotIcon;
            return (
              <button
                key={String(label)}
                onClick={() => setNotice(`${label}: not implemented.`)}
              >
                <Glyph />
                {String(label)}
              </button>
            );
          })}
          <Link href="/">Design system dashboard</Link>
        </nav>
      </aside>
      <div className={s.workspace}>
        <header className={s.topbar}>
          <Button
            variant="icon"
            className={s.menuToggle}
            aria-label="Toggle navigation"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            <Menu />
          </Button>
          <GlobalSearch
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
          {me?.demo && <span className={s.demo}>DEMO • Sample data</span>}
          <details className={s.popover}>
            <summary
              aria-label={`Notifications${notifications.data?.unreadCount ? `, ${notifications.data.unreadCount} unread` : ""}`}
            >
              <Bell size={23} />
              {!!notifications.data?.unreadCount && (
                <span className={s.unread}>
                  {notifications.data.unreadCount}
                </span>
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
                            update(
                              { tab: "robots", robotId: n.robotId },
                              false,
                            );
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
                <p>No notifications.</p>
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
            <summary className={s.account}>
              <UserCircle size={32} />
              <span>
                {me?.name ?? "Account"}
                <small>{me?.role ?? "Loading profile"}</small>
              </span>
            </summary>
            <div>
              <p>{me?.email}</p>
              {me && (
                <label>
                  Organization
                  <select
                    aria-label="Organization"
                    value={org || me.orgId}
                    onChange={(e) => {
                      setDialog(undefined);
                      setOperation(undefined);
                      update({
                        org: e.target.value,
                        robotId: undefined,
                        groupId: undefined,
                        siteId: undefined,
                      });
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
        <main className={s.main}>
          <div className={s.pageHead}>
            <div>
              <h1>Robot Registry</h1>
              <p>Identity, ownership and lifecycle</p>
            </div>
            <div className={s.actions}>
              {can("import") && (
                <Button onClick={() => open({ kind: "import" })}>
                  <Upload size={18} />
                  Import CSV
                </Button>
              )}
              <Button
                disabled={!me || exporting || tab !== "robots"}
                onClick={() => void download()}
              >
                <Download size={18} />
                {exporting
                  ? "Exporting…"
                  : selected.length
                    ? `Export ${selected.length} selected`
                    : "Export"}
              </Button>
              {can("register") && (
                <Button
                  variant="primary"
                  disabled={!options || !!options.error}
                  onClick={() => open({ kind: "register" })}
                >
                  <Plus size={20} />
                  Register Robot
                </Button>
              )}
            </div>
          </div>
          {notice && (
            <div className={s.notice} role="status">
              {notice}
              <button aria-label="Dismiss notice" onClick={() => setNotice("")}>
                ×
              </button>
            </div>
          )}
          <ErrorBox error={profile.error ?? actionError} retry={refresh} />
          <ErrorBox error={options?.error} retry={refresh} />
          {profile.loading ? (
            <Loading label="Loading your Registry membership…" />
          ) : !me ? (
            <Empty>
              Registry access is unavailable. Your database account must have a
              Registry organization membership.
            </Empty>
          ) : (
            <>
              <div className={s.contentGrid}>
                <div className={s.inventoryColumn}>
                  <ErrorBox error={summary.error} retry={refresh} />
                  <div className={s.stats}>
                    {(
                      [
                        {
                          key: "total",
                          label: "TOTAL REGISTERED",
                          icon: RobotIcon,
                        },
                        { key: "active", label: "ACTIVE", icon: CheckCircle2 },
                        { key: "pending", label: "PENDING", icon: Hourglass },
                        { key: "retired", label: "RETIRED", icon: Archive },
                      ] as const
                    ).map(({ key, label, icon: Icon }) => (
                      <button
                        className={s.stat}
                        key={key}
                        onClick={() =>
                          update({
                            tab: "robots",
                            lifecycle: key === "total" ? undefined : key,
                            robotId: undefined,
                          })
                        }
                      >
                        <Icon size={28} data-tone={key} />
                        <div>
                          <span>{label}</span>
                          <strong>{summary.data?.[key] ?? "—"}</strong>
                        </div>
                        {me.demo && <small className={s.demo}>DEMO</small>}
                      </button>
                    ))}
                  </div>
                  <nav className={s.tabs} aria-label="Registry sections">
                    {[
                      ["robots", `All robots (${summary.data?.total ?? "—"})`],
                      ["groups", `Groups (${summary.data?.groupCount ?? "—"})`],
                      [
                        "requests",
                        `Registration requests (${summary.data?.pendingRequestCount ?? "—"})`,
                      ],
                      ["audit", "Audit log"],
                    ].map(([value, label]) => (
                      <button
                        key={value}
                        aria-current={tab === value ? "page" : undefined}
                        onClick={() => update({ tab: value, q: undefined })}
                      >
                        {label}
                      </button>
                    ))}
                  </nav>
                  {tab === "robots" && (
                    <Panel
                      title={`Robot Inventory (${rows.length} of ${inventory.data?.total ?? "—"})`}
                      action={me.demo && <span className={s.demo}>DEMO</span>}
                    >
                      <div className={s.filters}>
                        <SearchField
                          value={params.get("q") ?? ""}
                          label="Search inventory"
                          placeholder="Search by ID, name, serial…"
                          change={(value) =>
                            update({ q: value, robotId: undefined })
                          }
                        />
                        <label className="sr-only" htmlFor="robot-type">
                          Type
                        </label>
                        <select
                          id="robot-type"
                          value={params.get("type") ?? ""}
                          onChange={(e) =>
                            update({ type: e.target.value, robotId: undefined })
                          }
                        >
                          <option value="">Type: All</option>
                          {[...new Set(options?.models.map((m) => m.type))].map(
                            (type) => (
                              <option key={type}>{type}</option>
                            ),
                          )}
                        </select>
                        <label className="sr-only" htmlFor="robot-lifecycle">
                          Lifecycle
                        </label>
                        <select
                          id="robot-lifecycle"
                          value={params.get("lifecycle") ?? ""}
                          onChange={(e) =>
                            update({
                              lifecycle: e.target.value,
                              robotId: undefined,
                            })
                          }
                        >
                          <option value="">Lifecycle: All</option>
                          {["active", "pending", "retired"].map((status) => (
                            <option key={status}>{status}</option>
                          ))}
                        </select>
                        <label className="sr-only" htmlFor="robot-site">
                          Site
                        </label>
                        <select
                          id="robot-site"
                          value={params.get("siteId") ?? ""}
                          onChange={(e) =>
                            update({
                              siteId: e.target.value,
                              robotId: undefined,
                            })
                          }
                        >
                          <option value="">Site: All</option>
                          {options?.sites.map((site) => (
                            <option key={site.id} value={site.id}>
                              {site.plantName} / {site.lineName}
                            </option>
                          ))}
                        </select>
                      </div>
                      {(params.get("groupId") ||
                        params.get("q") ||
                        params.get("type") ||
                        params.get("lifecycle") ||
                        params.get("siteId")) && (
                        <button
                          className={s.textButton}
                          onClick={() =>
                            update({
                              q: undefined,
                              type: undefined,
                              lifecycle: undefined,
                              siteId: undefined,
                              groupId: undefined,
                              robotId: undefined,
                            })
                          }
                        >
                          Clear filters
                          {params.get("groupId")
                            ? " · group filter active"
                            : ""}
                        </button>
                      )}
                      {selected.length > 0 && (
                        <div className={s.selection}>
                          {selected.length} selected
                          {can("manageGroups") && (
                            <Button
                              disabled={selectedRows.some(
                                (r) => r.lifecycle === "retired",
                              )}
                              onClick={() =>
                                open({ kind: "assign", selected: selectedRows })
                              }
                            >
                              <Users size={15} />
                              Assign groups
                            </Button>
                          )}
                          <button onClick={() => select([])}>
                            Clear selection
                          </button>
                        </div>
                      )}
                      <ErrorBox error={inventory.error} retry={refresh} />
                      {inventory.error && inventory.data && (
                        <p className={s.stale}>
                          Stale snapshot · Last updated{" "}
                          {new Date(inventory.updatedAt!).toLocaleString()}
                        </p>
                      )}
                      {inventory.loading || inventory.refreshing ? (
                        <Loading />
                      ) : rows.length ? (
                        <div
                          className={s.tableScroll}
                          role="region"
                          aria-label="Robot inventory table"
                          tabIndex={0}
                        >
                          <table>
                            <thead>
                              <tr>
                                <th>
                                  <input
                                    ref={all}
                                    aria-label="Select all robots on this page"
                                    type="checkbox"
                                    checked={
                                      rows.length > 0 &&
                                      selected.length === rows.length
                                    }
                                    onChange={(e) =>
                                      select(
                                        e.target.checked
                                          ? rows.map((r) => r.id)
                                          : [],
                                      )
                                    }
                                  />
                                </th>
                                <th>
                                  <button
                                    onClick={() =>
                                      update({
                                        sort:
                                          params.get("sort") ===
                                          "displayId:desc"
                                            ? "displayId:asc"
                                            : "displayId:desc",
                                      })
                                    }
                                  >
                                    Robot ID <ArrowUpDown size={13} />
                                  </button>
                                </th>
                                <th>Name</th>
                                <th>Type</th>
                                <th>Serial</th>
                                <th>Site</th>
                                <th>Lifecycle</th>
                                <th>Last seen</th>
                                <th>Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {rows.map((robot) => (
                                <tr
                                  key={robot.id}
                                  data-selected={id === robot.id}
                                >
                                  <td>
                                    <input
                                      type="checkbox"
                                      aria-label={`Select ${robot.displayId}`}
                                      checked={selected.includes(robot.id)}
                                      onChange={(e) =>
                                        select(
                                          e.target.checked
                                            ? [...selected, robot.id]
                                            : selected.filter(
                                                (i) => i !== robot.id,
                                              ),
                                        )
                                      }
                                    />
                                  </td>
                                  <td>
                                    <button
                                      className={s.rowLink}
                                      onClick={() => selectRobot(robot.id)}
                                    >
                                      {robot.displayId}
                                    </button>
                                  </td>
                                  <td>
                                    <button
                                      className={s.rowName}
                                      onClick={() => selectRobot(robot.id)}
                                    >
                                      <RobotIcon size={19} />
                                      {robot.name}
                                    </button>
                                  </td>
                                  <td>{robot.type}</td>
                                  <td>{robot.serial}</td>
                                  <td>
                                    {robot.site ? (
                                      <>
                                        {robot.site.plantName}
                                        <br />
                                        {robot.site.lineName}
                                      </>
                                    ) : (
                                      "Unassigned"
                                    )}
                                  </td>
                                  <td>
                                    <Badge value={robot.lifecycle} />
                                  </td>
                                  <td>
                                    <Badge value={robot.connectivity} />
                                    <small>
                                      <Timestamp value={robot.lastSeenAt} />
                                    </small>
                                  </td>
                                  <td>
                                    <details className={s.rowMenu}>
                                      <summary
                                        aria-label={`Actions for ${robot.displayId}`}
                                      >
                                        <MoreHorizontal size={19} />
                                      </summary>
                                      <div>
                                        <button
                                          onClick={() => selectRobot(robot.id)}
                                        >
                                          View identity
                                        </button>
                                        {can("edit") && (
                                          <button
                                            disabled={
                                              robot.lifecycle === "retired"
                                            }
                                            onClick={() =>
                                              open({ kind: "edit", robot })
                                            }
                                          >
                                            Edit identity
                                          </button>
                                        )}
                                        {can("manageGroups") && (
                                          <button
                                            disabled={
                                              robot.lifecycle === "retired"
                                            }
                                            onClick={() =>
                                              open({ kind: "assign", robot })
                                            }
                                          >
                                            Assign group
                                          </button>
                                        )}
                                        {can("archive") && (
                                          <button
                                            disabled={
                                              robot.lifecycle === "retired"
                                            }
                                            onClick={() =>
                                              open({ kind: "archive", robot })
                                            }
                                          >
                                            Archive
                                          </button>
                                        )}
                                      </div>
                                    </details>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <Empty>
                          {inventory.error
                            ? "Inventory unavailable."
                            : "No robots match these filters."}
                          {!inventory.error && can("register") && (
                            <Button onClick={() => open({ kind: "register" })}>
                              Register a robot
                            </Button>
                          )}
                        </Empty>
                      )}
                      {inventory.data && (
                        <Pagination
                          page={page}
                          pageSize={pageSize}
                          total={inventory.data.total}
                          change={pageChange}
                        />
                      )}
                    </Panel>
                  )}
                  {tab === "groups" && (
                    <Panel
                      title="Groups"
                      action={
                        can("manageGroups") && (
                          <Button onClick={() => open({ kind: "createGroup" })}>
                            <Plus size={16} />
                            Create Group
                          </Button>
                        )
                      }
                    >
                      <div className={s.filters}>
                        <SearchField
                          label="Search groups"
                          placeholder="Search groups…"
                          value={params.get("q") ?? ""}
                          change={(q) => update({ q })}
                        />
                      </div>
                      <ErrorBox error={groupList.error} retry={refresh} />
                      {groupList.loading ? (
                        <Loading />
                      ) : groupList.data?.items.length ? (
                        <ul className={s.cards}>
                          {groupList.data.items.map((group) => (
                            <li key={group.id}>
                              <div>
                                <h3>{group.name}</h3>
                                <p>{group.description || "No description"}</p>
                                <span>{group.memberCount} members</span>
                              </div>
                              <div className={s.actions}>
                                <Button
                                  onClick={() =>
                                    update({
                                      tab: "robots",
                                      groupId: group.id,
                                      q: undefined,
                                      robotId: undefined,
                                    })
                                  }
                                >
                                  View members
                                </Button>
                                {can("manageGroups") && (
                                  <>
                                    <Button
                                      onClick={() =>
                                        open({ kind: "editGroup", group })
                                      }
                                    >
                                      Edit group
                                    </Button>
                                    <Button
                                      disabled={group.memberCount > 0}
                                      title={
                                        group.memberCount
                                          ? "Remove assignments before deleting"
                                          : undefined
                                      }
                                      onClick={() =>
                                        open({ kind: "deleteGroup", group })
                                      }
                                    >
                                      Delete group
                                    </Button>
                                  </>
                                )}
                              </div>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <Empty>No groups found.</Empty>
                      )}
                      {groupList.data && (
                        <Pagination
                          page={page}
                          pageSize={pageSize}
                          total={groupList.data.total}
                          change={pageChange}
                        />
                      )}
                    </Panel>
                  )}
                  {tab === "requests" && (
                    <Panel title="Registration Requests">
                      <div className={s.filters}>
                        <label>
                          Status{" "}
                          <select
                            value={params.get("status") ?? "pending"}
                            onChange={(e) => update({ status: e.target.value })}
                          >
                            {["pending", "approved", "rejected"].map(
                              (status) => (
                                <option key={status}>{status}</option>
                              ),
                            )}
                          </select>
                        </label>
                      </div>
                      <ErrorBox error={requests.error} retry={refresh} />
                      {requests.loading ? (
                        <Loading />
                      ) : requests.data?.items.length ? (
                        <ul className={s.cards}>
                          {requests.data.items.map((request) => (
                            <li key={request.id}>
                              <div>
                                <button
                                  className={s.rowLink}
                                  onClick={() => selectRobot(request.robotId)}
                                >
                                  {request.displayId} · {request.robotName}
                                </button>
                                <p>
                                  <Badge value={request.status} /> Requested by{" "}
                                  {request.requestedBy}
                                </p>
                                <Timestamp value={request.requestedAt} />
                                {request.reason && <p>{request.reason}</p>}
                                {request.decidedAt && (
                                  <p>
                                    Reviewed by {request.decidedBy} ·{" "}
                                    <Timestamp value={request.decidedAt} />
                                  </p>
                                )}
                              </div>
                              {can("reviewRequests") &&
                                request.status === "pending" && (
                                  <div className={s.actions}>
                                    <Button
                                      onClick={() =>
                                        open({ kind: "approve", request })
                                      }
                                    >
                                      Approve
                                    </Button>
                                    <Button
                                      onClick={() =>
                                        open({ kind: "reject", request })
                                      }
                                    >
                                      Reject
                                    </Button>
                                  </div>
                                )}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <Empty>
                          No {params.get("status") ?? "pending"} requests.
                        </Empty>
                      )}
                      {requests.data && (
                        <Pagination
                          page={page}
                          pageSize={pageSize}
                          total={requests.data.total}
                          change={pageChange}
                        />
                      )}
                    </Panel>
                  )}
                  {tab === "audit" && (
                    <Panel title="Audit Log">
                      <div className={s.filters}>
                        {["action", "actorId", "robotId"].map((key) => (
                          <SearchField
                            key={key}
                            label={`Audit ${key}`}
                            placeholder={key}
                            value={params.get(`audit_${key}`) ?? ""}
                            change={(value) =>
                              update({ [`audit_${key}`]: value })
                            }
                          />
                        ))}
                        <label>
                          From
                          <input
                            type="datetime-local"
                            value={localDateTime(params.get("audit_from"))}
                            onChange={(e) =>
                              update({
                                audit_from: e.target.value
                                  ? new Date(e.target.value).toISOString()
                                  : undefined,
                              })
                            }
                          />
                        </label>
                        <label>
                          To
                          <input
                            type="datetime-local"
                            value={localDateTime(params.get("audit_to"))}
                            onChange={(e) =>
                              update({
                                audit_to: e.target.value
                                  ? new Date(e.target.value).toISOString()
                                  : undefined,
                              })
                            }
                          />
                        </label>
                      </div>
                      <ErrorBox error={audit.error} retry={refresh} />
                      {audit.loading ? (
                        <Loading />
                      ) : (
                        <AuditList items={audit.data?.items ?? []} />
                      )}
                      <small>
                        Times shown in {timezone}. Audit records cannot be
                        edited.
                      </small>
                      {audit.data && (
                        <Pagination
                          page={page}
                          pageSize={pageSize}
                          total={audit.data.total}
                          change={pageChange}
                        />
                      )}
                    </Panel>
                  )}
                </div>
                <RobotDetail
                  key={`${api.scope}:${id ?? ""}`}
                  api={api}
                  id={id}
                  tab={detailTab}
                  revision={revision}
                  refresh={refresh}
                  setTab={(value) => update({ detailTab: value }, false)}
                  open={open}
                  permissions={me.permissions}
                  operationId={
                    operation && operation.robotId === id
                      ? operation.id
                      : undefined
                  }
                />
              </div>
            </>
          )}
        </main>
      </div>
      {dialog && (
        <RegistryDialog
          key={`${api.scope}:${dialog.kind}:${dialog.robot?.id ?? dialog.group?.id ?? dialog.request?.id ?? ""}`}
          dialog={dialog}
          api={api}
          models={options?.models ?? []}
          owners={options?.owners ?? []}
          sites={options?.sites ?? []}
          groups={options?.groups ?? []}
          close={() => setDialog(undefined)}
          done={(robot, op) => {
            setDialog(undefined);
            if (robot) update({ tab: "robots", robotId: robot.id }, false);
            if (op) setOperation(op);
            setNotice(
              op
                ? "DEMO operation queued. Waiting for API confirmation."
                : "Saved successfully.",
            );
            refresh();
          }}
        />
      )}
    </div>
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

function localDateTime(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}
