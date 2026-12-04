"use client";

import { useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowRight,
  Bell,
  Bot,
  Boxes,
  CalendarDays,
  ChartNoAxesCombined,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Factory,
  Gauge,
  Hexagon,
  House,
  Info,
  LogOut,
  Minus,
  MoreHorizontal,
  MoreVertical,
  Orbit,
  Plus,
  Search,
  Settings,
  TriangleAlert,
  UserRound,
  Workflow,
  X,
} from "lucide-react";
import { Button, Panel, RobotArt, Status } from "./components";
import { PerformanceChart } from "./PerformanceChart";
import {
  fleet,
  initialAlerts,
  palette,
  robots,
  type Period,
  type Robot,
} from "./demo-data";
import s from "./ExajunDashboard.module.css";

const navigation = [
  { label: "Dashboard", icon: House, target: "dashboard" },
  { label: "Robots", icon: Bot, target: "robot-table" },
  { label: "Fleet", icon: Boxes, target: "fleet" },
  { label: "Factory", icon: Factory, target: "robot-card" },
  { label: "Analytics", icon: ChartNoAxesCombined, target: "performance" },
  { label: "Alerts", icon: TriangleAlert, target: "alerts" },
  { label: "Settings", icon: Settings, target: "inputs" },
  { label: "System", icon: Hexagon, target: "health" },
] as const;
const typeScale = [
  ["H1", "32/40"],
  ["H2", "24/32"],
  ["H3", "20/28"],
  ["Body", "16/24"],
  ["Small", "14/20"],
  ["Caption", "12/16"],
];
type Modal =
  | { kind: "restart" }
  | { kind: "robot"; robot: Robot }
  | { kind: "info"; title: string; body: string }
  | { kind: "alert"; alert: (typeof initialAlerts)[number] };

export function ExajunDashboard() {
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [period, setPeriod] = useState<Period>("Day");
  const [alerts, setAlerts] =
    useState<ReadonlyArray<(typeof initialAlerts)[number]>>(initialAlerts);
  const [monitoring, setMonitoring] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [date, setDate] = useState("");
  const [chips, setChips] = useState(["Robotics", "AI", "Factory"]);
  const [menuOpen, setMenuOpen] = useState(true);
  const [modal, setModal] = useState<Modal | null>(null);
  const [toast, setToast] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const focusAfterClose = useRef<string | null>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(""), 4000);
    return () => clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    if (modal) dialogRef.current?.showModal();
    else dialogRef.current?.close();
  }, [modal]);

  const filteredRobots = robots.filter(
    (robot) =>
      (filter === "All" || robot.type === filter || robot.status === filter) &&
      Object.values(robot)
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const clearFilters = () => {
    setQuery("");
    setFilter("All");
  };
  const showInfo = (title: string, body: string) =>
    setModal({ kind: "info", title, body });
  const acknowledge = (id: string) => {
    focusAfterClose.current = "alerts";
    setAlerts((current) => current.filter((alert) => alert.id !== id));
    setModal(null);
    setToast("Alert acknowledged");
  };
  const copyColor = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setToast(`${hex} copied to clipboard`);
    } catch {
      showInfo(
        "Copy color",
        `Clipboard access is unavailable. Select and copy this value: ${hex}`,
      );
    }
  };
  const resetChips = () => {
    const next = ["Robotics", "AI", "Factory"].find(
      (chip) => !chips.includes(chip),
    );
    if (next) setChips((current) => [...current, next]);
    else setToast("All available navigation chips are shown");
  };

  return (
    <main className={s.workspace} id="dashboard">
      <a className={s.skipLink} href="#fleet">
        Skip to dashboard content
      </a>
      <div className={s.commandCenter}>
        <aside
          className={`${s.panel} ${s.sidebar}`}
          aria-label="Exajun navigation"
        >
          <a href="#dashboard" className={s.brand} aria-label="Exajun home">
            <span className={s.brandMark}>
              <Orbit size={55} strokeWidth={1} aria-hidden="true" />
            </span>
            <strong>EXAJUN</strong>
            <span>ROBOT MANAGEMENT</span>
          </a>
          <nav aria-label="Main navigation">
            {navigation.map(({ label, icon: Icon, target }) => (
              <a
                key={label}
                href={label === "Robots" ? "/robots" : `#${target}`}
                className={`${s.navItem} ${activeNav === label ? s.activeNav : ""}`}
                aria-current={activeNav === label ? "location" : undefined}
                onClick={() => {
                  setActiveNav(label);
                  if (label === "Robots" || label === "Fleet") clearFilters();
                }}
              >
                <Icon size={20} aria-hidden="true" />
                <span>{label}</span>
                {label === "Alerts" && alerts.length > 0 && (
                  <b className={s.badge}>{alerts.length}</b>
                )}
              </a>
            ))}
          </nav>
          <div className={s.sidebarEarth} aria-hidden="true" />
        </aside>

        <div className={s.dashboard}>
          <header className={s.topbar}>
            <label className={s.globalSearch}>
              <Search size={21} aria-hidden="true" />
              <input
                ref={searchRef}
                aria-label="Search robots, devices, or commands"
                placeholder="Search robots, devices, or commands..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <kbd>⌘ + K</kbd>
            </label>
            <div className={s.account}>
              <a
                className={s.notificationButton}
                href="#alerts"
                aria-label={`${alerts.length} notifications`}
                onClick={() => setActiveNav("Alerts")}
              >
                <Bell size={25} aria-hidden="true" />
                {alerts.length > 0 && (
                  <b className={s.badge}>{alerts.length}</b>
                )}
              </a>
              <details className={s.accountDetails}>
                <summary className={s.profile} aria-label="Account menu">
                  <span className={s.avatar}>
                    <UserRound size={29} aria-hidden="true" />
                  </span>
                  <span>
                    <strong>Vuong Tran</strong>
                    <small>Administrator</small>
                  </span>
                  <ChevronDown size={18} aria-hidden="true" />
                </summary>
                <div className={s.accountMenu}>
                  <strong>Vuong Tran</strong>
                  <span>Administrator · Demo profile</span>
                  <Button
                    variant="ghost"
                    onClick={() =>
                      showInfo(
                        "Exajun profile",
                        "This is a local design system preview. The sample administrator account is not connected to an authentication service.",
                      )
                    }
                  >
                    View profile <ArrowRight size={15} />
                  </Button>
                </div>
              </details>
            </div>
          </header>

          <section className={s.hero} aria-label="Robot management overview">
            <div className={s.heroArt} aria-hidden="true" />
            <div className={s.heroCopy}>
              <h1>
                ROBOT
                <br />
                MANAGEMENT SYSTEM
              </h1>
              <p>
                Control <span>•</span> Monitor <span>•</span> Optimize
              </p>
              <div className={s.heroRule} />
            </div>
            <div className={s.overviewPanels}>
              <Panel
                title="FLEET OVERVIEW"
                className={s.overview}
                action={
                  <span className={s.live}>
                    <i />
                    Live
                  </span>
                }
              >
                <div className={s.overviewBody}>
                  <div>
                    <strong className={s.total}>24</strong>
                    <span>Total Robots</span>
                  </div>
                  <dl>
                    {[
                      ["Online", 22],
                      ["Offline", 1],
                      ["Maintenance", 1],
                    ].map(([label, count]) => (
                      <div key={label}>
                        <dt>
                          <i data-status={label} />
                          {label}
                        </dt>
                        <dd>{count}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </Panel>
              <Panel title="SYSTEM HEALTH" className={s.health} id="health">
                <div className={s.healthBody}>
                  <div
                    className={s.gauge}
                    role="meter"
                    aria-label="System health, sample value"
                    aria-valuenow={98}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <span>98%</span>
                  </div>
                  <div className={s.healthBars} aria-hidden="true">
                    {[16, 23, 29, 43, 55, 40, 29, 51, 45, 67, 82].map(
                      (height, i) => (
                        <i key={i} style={{ height: `${height}%` }} />
                      ),
                    )}
                  </div>
                </div>
              </Panel>
            </div>
          </section>

          <div className={s.dashboardGrid}>
            <Panel
              title="Robot Fleet"
              id="fleet"
              action={
                <a
                  href="#robot-table"
                  className={s.textAction}
                  onClick={clearFilters}
                >
                  View All <ArrowRight size={14} />
                </a>
              }
            >
              <div className={s.fleetGrid}>
                {fleet.map((item) => (
                  <button
                    key={item.name}
                    className={s.fleetCard}
                    aria-pressed={filter === item.name}
                    onClick={() => {
                      setFilter(filter === item.name ? "All" : item.name);
                      document
                        .getElementById("robot-table")
                        ?.scrollIntoView({ block: "nearest" });
                    }}
                  >
                    <RobotArt type={item.art} />
                    <div className={s.fleetLabel}>
                      <strong>{item.name}</strong>
                      <span>
                        <i />
                        {item.units} Units
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </Panel>
            <Panel
              title="Performance Trend"
              id="performance"
              className={s.performancePanel}
              action={
                <select
                  className={s.periodSelect}
                  aria-label="Performance period"
                  value={period}
                  onChange={(event) => setPeriod(event.target.value as Period)}
                >
                  <option value="Day">Last 24h</option>
                  <option value="Week">Last 7 days</option>
                  <option value="Month">Last 30 days</option>
                </select>
              }
            >
              <PerformanceChart period={period} />
            </Panel>
            <Panel
              title="Alerts"
              id="alerts"
              action={
                <button
                  className={s.textAction}
                  onClick={() =>
                    showInfo(
                      "All alerts",
                      alerts.length
                        ? alerts
                            .map(
                              (alert) =>
                                `${alert.title} · ${alert.robot} · ${alert.time}`,
                            )
                            .join("\n\n")
                        : "All alerts have been acknowledged.",
                    )
                  }
                >
                  View All <ArrowRight size={14} />
                </button>
              }
            >
              <div className={s.alerts}>
                {alerts.map((alert) => (
                  <article
                    key={alert.id}
                    className={s.alert}
                    data-tone={alert.tone}
                  >
                    {alert.tone === "danger" ? (
                      <TriangleAlert
                        className={s.alertDanger}
                        size={28}
                        aria-hidden="true"
                      />
                    ) : (
                      <Info
                        className={s.alertInfo}
                        size={28}
                        aria-hidden="true"
                      />
                    )}
                    <button
                      className={s.alertCopy}
                      onClick={() => setModal({ kind: "alert", alert })}
                    >
                      <strong>{alert.title}</strong>
                      <span>
                        {alert.robot} · {alert.time}
                      </span>
                    </button>
                    <button
                      className={s.iconAction}
                      aria-label={`Details for ${alert.title}`}
                      onClick={() => setModal({ kind: "alert", alert })}
                    >
                      <MoreVertical size={18} />
                    </button>
                  </article>
                ))}
                {!alerts.length && (
                  <p className={s.emptyState}>
                    <Check size={22} />
                    All caught up
                    <br />
                    <button
                      className={s.textAction}
                      onClick={() => setAlerts(initialAlerts)}
                    >
                      Reset demo alerts
                    </button>
                  </p>
                )}
              </div>
            </Panel>
          </div>
        </div>
      </div>

      <div className={s.componentGrid}>
        <Panel title="Typography" className={s.typePanel}>
          <div className={s.typography}>
            <div>
              <span className={s.aa}>Aa</span>
              <strong>Plus Jakarta Sans</strong>
              <p>
                The quick brown fox
                <br />
                jumps over the lazy dog.
              </p>
            </div>
            <dl>
              {typeScale.map(([name, size]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{size}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Panel>
        <Panel title="Color Palette" className={s.palettePanel}>
          <div className={s.palette}>
            {palette.map(([name, hex, token]) => (
              <button
                key={name}
                onClick={() => copyColor(hex)}
                aria-label={`Copy ${name} ${hex}`}
              >
                <i style={{ backgroundColor: `var(--${token})` }} />
                <strong>{name}</strong>
                <span>{hex}</span>
              </button>
            ))}
          </div>
        </Panel>
        <Panel title="Buttons">
          <div className={s.buttonStack}>
            <Button
              variant="primary"
              onClick={() => setModal({ kind: "restart" })}
            >
              Primary Action <ArrowRight size={18} />
            </Button>
            <Button
              onClick={() =>
                showInfo(
                  "Secondary action",
                  "Use secondary buttons for supporting actions. This example opens a dialog using the Exajun design system.",
                )
              }
            >
              Secondary Button
            </Button>
            <Button
              variant="ghost"
              onClick={() => setToast("Ghost button selected")}
            >
              Ghost Button
            </Button>
            <Button
              variant="icon"
              aria-label="Design system settings"
              onClick={() =>
                document
                  .getElementById("inputs")
                  ?.scrollIntoView({ block: "center" })
              }
            >
              <Settings size={17} />
            </Button>
          </div>
        </Panel>
        <Panel title="Status & Tags">
          <div className={s.statusList}>
            {["Online", "Offline", "Maintenance", "Error"].map((label) => (
              <Status key={label} label={label} />
            ))}
            <span className={s.beta}>Beta</span>
          </div>
        </Panel>
        <Panel title="Inputs" id="inputs">
          <div className={s.inputs}>
            <label className={s.inputWrap}>
              <Search size={18} aria-hidden="true" />
              <input
                aria-label="Search sample robots"
                placeholder="Search..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            <div className={s.selectWrap}>
              <select
                aria-label="Filter robots"
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
              >
                <option value="All">Select Option</option>
                {[
                  "Humanoid",
                  "Robotic Arm",
                  "AGV / AMR",
                  "Online",
                  "Offline",
                  "Warning",
                ].map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
              <ChevronDown size={15} aria-hidden="true" />
            </div>
            <label
              className={`${s.inputWrap} ${s.dateWrap}`}
              data-filled={Boolean(date)}
            >
              <CalendarDays size={15} aria-hidden="true" />
              <span>Select date</span>
              <input
                aria-label="Select date"
                type="date"
                value={date}
                onChange={(event) => {
                  setDate(event.target.value);
                  if (event.target.value)
                    setToast(`Selected date: ${event.target.value}`);
                }}
              />
            </label>
            <div className={s.inputFooter}>
              <button
                className={s.toggle}
                role="switch"
                aria-checked={monitoring}
                aria-label="Enable automatic monitoring"
                onClick={() => setMonitoring(!monitoring)}
              >
                <span />
              </button>
              <div className={s.stepper}>
                <button
                  aria-label="Decrease quantity"
                  disabled={quantity === 1}
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                >
                  <Minus size={15} />
                </button>
                <output aria-label="Quantity">{quantity}</output>
                <button
                  aria-label="Increase quantity"
                  disabled={quantity === 99}
                  onClick={() =>
                    setQuantity((value) => Math.min(99, value + 1))
                  }
                >
                  <Plus size={15} />
                </button>
              </div>
            </div>
          </div>
        </Panel>
      </div>

      <div className={s.bottomGrid}>
        <Panel title="Cards" id="robot-card" className={s.cardPanel}>
          <div className={s.robotCard}>
            <RobotArt type="humanoid" />
            <div className={s.robotCardBody}>
              <Status label="Online" plain />
              <h3>
                R-001
                <br />
                <span>Humanoid Robot</span>
              </h3>
              <dl>
                <div>
                  <dt>
                    <Gauge size={12} />
                    Efficiency
                  </dt>
                  <dd>98.5%</dd>
                </div>
                <div>
                  <dt>
                    <Workflow size={12} />
                    Task Progress
                  </dt>
                  <dd>76%</dd>
                </div>
                <div>
                  <dt>
                    <Activity size={12} />
                    Working Time
                  </dt>
                  <dd>48h</dd>
                </div>
              </dl>
              <Button
                variant="ghost"
                onClick={() => setModal({ kind: "robot", robot: robots[0] })}
              >
                View Details <ArrowRight size={14} />
              </Button>
            </div>
          </div>
        </Panel>
        <Panel
          title="Table"
          id="robot-table"
          className={s.tablePanel}
          action={
            (query || filter !== "All") && (
              <button className={s.textAction} onClick={clearFilters}>
                Clear filters <X size={13} />
              </button>
            )
          }
        >
          <div className={s.tableScroll}>
            <table aria-label="Sample robot fleet">
              <thead>
                <tr>
                  {[
                    "Robot ID",
                    "Type",
                    "Status",
                    "Location",
                    "Uptime",
                    "Action",
                  ].map((label) => (
                    <th scope="col" key={label}>
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredRobots.map((robot) => (
                  <tr key={robot.id}>
                    <td>{robot.id}</td>
                    <td>{robot.type}</td>
                    <td>
                      <Status label={robot.status} plain />
                    </td>
                    <td>{robot.location}</td>
                    <td>{robot.uptime}</td>
                    <td>
                      <button
                        className={s.rowAction}
                        aria-label={`View ${robot.id}`}
                        onClick={() => setModal({ kind: "robot", robot })}
                      >
                        <MoreHorizontal size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
                {!filteredRobots.length && (
                  <tr>
                    <td colSpan={6} className={s.noResults}>
                      No robots match your search.
                      <br />
                      <button className={s.textAction} onClick={clearFilters}>
                        Clear filters
                      </button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <nav className={s.pagination} aria-label="Table pagination">
            <span className="sr-only">
              All {filteredRobots.length} matching sample robots are on page 1.
              Additional pages are unavailable in this preview.
            </span>
            <button aria-label="Previous page" disabled>
              <ChevronLeft size={14} />
            </button>
            <button aria-label="Page 1" aria-current="page">
              1
            </button>
            {[2, 3].map((page) => (
              <button
                key={page}
                aria-label={`Page ${page}, unavailable in demo`}
                disabled
              >
                {page}
              </button>
            ))}
            <span>...</span>
            <button aria-label="Page 10, unavailable in demo" disabled>
              10
            </button>
            <button aria-label="Next page" disabled>
              <ChevronRight size={14} />
            </button>
          </nav>
        </Panel>
        <Panel title="Dialog" className={s.dialogPanel}>
          <div className={s.dialogSample}>
            <TriangleAlert
              size={37}
              className={s.warningIcon}
              aria-hidden="true"
            />
            <h3>Confirm Action</h3>
            <p>
              Are you sure you want to
              <br />
              restart this robot?
            </p>
            <div>
              <Button
                variant="ghost"
                onClick={() =>
                  setToast("Restart cancelled. No robot was changed.")
                }
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={() => setModal({ kind: "restart" })}
              >
                Confirm
              </Button>
            </div>
          </div>
        </Panel>
        <Panel title="Dropdown & Menu" className={s.menuPanel}>
          <button
            className={s.menuTrigger}
            aria-expanded={menuOpen}
            aria-controls="sample-menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <UserRound size={18} />
            Profile
            <ChevronDown size={14} />
          </button>
          {menuOpen && (
            <div className={s.sampleMenu} id="sample-menu">
              <button
                onClick={() =>
                  document
                    .getElementById("inputs")
                    ?.scrollIntoView({ block: "center" })
                }
              >
                <Settings size={16} />
                Settings
              </button>
              <button
                onClick={() =>
                  showInfo(
                    "Help Center",
                    "Explore the Exajun design system. Search the sample fleet, select a performance period, copy color tokens, and try the interactive controls. All data is local to this preview.",
                  )
                }
              >
                <CircleHelp size={16} />
                Help Center
              </button>
              <button
                onClick={() =>
                  showInfo(
                    "Demo account",
                    "You are viewing a local design system preview. There is no signed-in session to log out of.",
                  )
                }
              >
                <LogOut size={16} />
                Log out
              </button>
            </div>
          )}
        </Panel>
        <div className={s.miniPanels}>
          <Panel title="Navigation Chip">
            <div className={s.chips}>
              {chips.map((chip) => (
                <button
                  key={chip}
                  aria-label={`Remove ${chip} filter`}
                  onClick={(event) => {
                    (
                      event.currentTarget
                        .nextElementSibling as HTMLButtonElement | null
                    )?.focus();
                    setChips((current) =>
                      current.filter((item) => item !== chip),
                    );
                  }}
                >
                  {chip}
                </button>
              ))}
              <button aria-label="Add navigation chip" onClick={resetChips}>
                <Plus size={13} />
              </button>
            </div>
            <button
              className={s.addChip}
              aria-label="Restore a navigation chip"
              onClick={resetChips}
            >
              <Plus size={13} />
            </button>
          </Panel>
          <Panel title="Switch">
            <div
              className={s.segments}
              role="group"
              aria-label="Performance time range"
            >
              {(["Day", "Week", "Month"] as const).map((value) => (
                <button
                  key={value}
                  aria-pressed={period === value}
                  onClick={() => setPeriod(value)}
                >
                  {value}
                </button>
              ))}
            </div>
          </Panel>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className={s.modal}
        onClose={() => {
          setModal(null);
          if (focusAfterClose.current) {
            document.getElementById(focusAfterClose.current)?.focus();
            focusAfterClose.current = null;
          }
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            const bounds = event.currentTarget.getBoundingClientRect();
            if (
              event.clientX < bounds.left ||
              event.clientX > bounds.right ||
              event.clientY < bounds.top ||
              event.clientY > bounds.bottom
            )
              setModal(null);
          }
        }}
        aria-labelledby="modal-title"
      >
        <button
          className={s.modalClose}
          aria-label="Close dialog"
          onClick={() => setModal(null)}
        >
          <X size={20} />
        </button>
        {modal?.kind === "restart" && (
          <>
            <TriangleAlert size={40} className={s.warningIcon} />
            <h2 id="modal-title">Confirm Action</h2>
            <p>
              Restart R-001, Humanoid Robot?
              <br />
              This is a demo action. No hardware is connected.
            </p>
            <div className={s.modalActions}>
              <Button variant="ghost" onClick={() => setModal(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  setModal(null);
                  setToast("Demo restart confirmed for R-001");
                }}
              >
                Confirm
              </Button>
            </div>
          </>
        )}
        {modal?.kind === "robot" && (
          <>
            <Bot size={36} />
            <h2 id="modal-title">
              {modal.robot.id} · {modal.robot.type}
            </h2>
            <Status label={modal.robot.status} />
            <p>
              Location: {modal.robot.location}
              <br />
              Uptime: {modal.robot.uptime}
              <br />
              Sample fleet data
            </p>
            <Button variant="primary" onClick={() => setModal(null)}>
              Done
            </Button>
          </>
        )}
        {modal?.kind === "info" && (
          <>
            <Info size={32} />
            <h2 id="modal-title">{modal.title}</h2>
            <p>{modal.body}</p>
            <Button variant="primary" onClick={() => setModal(null)}>
              Got it
            </Button>
          </>
        )}
        {modal?.kind === "alert" && (
          <>
            <TriangleAlert size={34} className={s.warningIcon} />
            <h2 id="modal-title">{modal.alert.title}</h2>
            <p>
              {modal.alert.robot} · {modal.alert.time}
              <br />
              Acknowledge to remove this sample alert.
            </p>
            <div className={s.modalActions}>
              <Button variant="ghost" onClick={() => setModal(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={() => acknowledge(modal.alert.id)}
              >
                Acknowledge
              </Button>
            </div>
          </>
        )}
      </dialog>
      <div className={s.liveRegion} aria-live="polite" aria-atomic="true">
        {toast && (
          <div className={s.toast}>
            <Check size={18} />
            <span>{toast}</span>
            <button
              aria-label="Dismiss notification"
              onClick={() => setToast("")}
            >
              <X size={16} />
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
