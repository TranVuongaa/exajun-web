"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { initialAlerts, palette, robots } from "./demo-data";
import s from "./RobotDashboard.module.css";

type IconName =
  | "home"
  | "robot"
  | "fleet"
  | "factory"
  | "chart"
  | "alert"
  | "settings"
  | "system"
  | "search"
  | "bell"
  | "arrow"
  | "chevron"
  | "user"
  | "help"
  | "logout"
  | "calendar"
  | "close"
  | "check";
function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    home: (
      <>
        <path d="m3 10 9-7 9 7v10H15v-7H9v7H3Z" />
      </>
    ),
    robot: (
      <>
        <rect x="5" y="6" width="14" height="12" rx="4" />
        <path d="M12 3v3M8 21h8M12 18v3M2 10v5m20-5v5M8 10v2m8-2v2M9 15h6" />
      </>
    ),
    fleet: (
      <>
        <path d="M3 9h18v12H3zM8 9V4h8v5M7 13h2m6 0h2M7 17h2m6 0h2" />
      </>
    ),
    factory: (
      <>
        <path d="M3 21V10l6 3V8l7 4V3h4v18ZM7 17h1m4 0h1m4 0h1" />
      </>
    ),
    chart: (
      <>
        <path d="M4 21v-7h3v7m4 0V9h3v12m4 0V4h3v17M3 9l5-5 5 1 6-4" />
      </>
    ),
    alert: (
      <>
        <path d="m12 3 10 18H2Z" />
        <path d="M12 9v5m0 3v1" />
      </>
    ),
    settings: (
      <>
        <path d="m9 3-1 3-3 1-2 3 2 2-1 3 2 3 3-1 3 3 3-3 3 1 2-3-1-3 2-2-2-3-3-1-1-3Z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
    system: (
      <>
        <path d="m12 2 9 5v10l-9 5-9-5V7Z" />
        <circle cx="12" cy="12" r="4" />
      </>
    ),
    search: (
      <>
        <circle cx="10" cy="10" r="7" />
        <path d="m15 15 6 6" />
      </>
    ),
    bell: (
      <>
        <path d="M5 9a7 7 0 0 1 14 0c0 8 3 8 3 10H2c0-2 3-2 3-10ZM9 22h6" />
      </>
    ),
    arrow: <path d="M3 12h17m-6-6 6 6-6 6" />,
    chevron: <path d="m6 9 6 6 6-6" />,
    user: (
      <>
        <circle cx="12" cy="7" r="4" />
        <path d="M4 21v-3a8 8 0 0 1 16 0v3Z" />
      </>
    ),
    help: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 3v1" />
      </>
    ),
    logout: (
      <>
        <path d="M10 3H4v18h6m4-14 5 5-5 5M8 12h13" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M7 2v6m10-6v6M3 11h18" />
      </>
    ),
    close: <path d="m6 6 12 12M6 18 18 6" />,
    check: <path d="m4 12 5 5L20 6" />,
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
function Panel({
  title,
  children,
  className = "",
  action,
  id,
}: {
  title: string;
  children: ReactNode;
  className?: string;
  action?: ReactNode;
  id?: string;
}) {
  return (
    <section id={id} className={`${s.panel} ${className}`}>
      <div className={s.panelHeader}>
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
function Status({ label, plain = false }: { label: string; plain?: boolean }) {
  const color =
    label === "Online"
      ? "green"
      : label === "Maintenance" || label === "Warning"
        ? "yellow"
        : label === "Error"
          ? "red"
          : "gray";
  return (
    <span className={`${s.status} ${s[color]} ${plain ? s.plain : ""}`}>
      <i />
      {label}
    </span>
  );
}
function Trend({ period }: { period: string }) {
  const values =
    period === "Last 24h"
      ? [
          44, 53, 65, 76, 75, 69, 75, 89, 93, 92, 96, 98, 92, 88, 85, 100, 111,
          120,
        ]
      : period === "Last 7 days"
        ? [
            40, 52, 48, 67, 62, 70, 72, 80, 76, 90, 86, 97, 88, 92, 96, 102, 99,
            112,
          ]
        : [
            25, 33, 30, 40, 45, 50, 47, 58, 62, 60, 74, 78, 76, 85, 88, 92, 98,
            106,
          ];
  const points = values
    .map((v, i) => `${48 + i * 23.2},${171 - v * 1.12}`)
    .join(" ");
  const reds = values
    .map(
      (v, i) =>
        `${48 + i * 23.2},${171 - (v * 0.72 + (i > 9 && i < 13 ? 22 : 0)) * 0.92}`,
    )
    .join(" ");
  return (
    <svg
      className={s.chart}
      viewBox="0 0 468 210"
      role="img"
      aria-label={`Efficiency and uptime performance for ${period}. Efficiency trends upward.`}
    >
      <defs>
        <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e71936" stopOpacity=".3" />
          <stop offset="100%" stopColor="#e71936" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cx="36" cy="20" r="4" fill="#eee" />
      <text x="47" y="24">
        Efficiency
      </text>
      <circle cx="124" cy="20" r="4" fill="#ed1836" />
      <text x="135" y="24">
        Uptime
      </text>
      {[0, 25, 50, 75, 100].map((v) => (
        <g key={v}>
          <line
            x1="48"
            x2="443"
            y1={171 - v * 1.12}
            y2={171 - v * 1.12}
            stroke="#ffffff"
            strokeOpacity=".1"
          />
          <text x="27" y={175 - v * 1.12} textAnchor="end">
            {v}%
          </text>
        </g>
      ))}
      {[48, 127, 206, 285, 364, 443].map((x, i) => (
        <g key={x}>
          <line
            x1={x}
            x2={x}
            y1="59"
            y2="171"
            stroke="#fff"
            strokeOpacity=".07"
          />
          <text x={x} y="193" textAnchor="middle">
            {period === "Last 24h"
              ? ["00:00", "04:00", "08:00", "12:00", "16:00", "20:00"][i]
              : period === "Last 7 days"
                ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][i]
                : ["01", "06", "12", "18", "24", "30"][i]}
          </text>
        </g>
      ))}
      <polygon points={`48,171 ${reds} 443,171`} fill="url(#chartFill)" />
      <polyline
        points={points}
        fill="none"
        stroke="#eaeaea"
        strokeWidth="1.7"
      />
      <polyline points={reds} fill="none" stroke="#ec1735" strokeWidth="1.8" />
      {values.map((v, i) => (
        <g key={i}>
          <circle cx={48 + i * 23.2} cy={171 - v * 1.12} r="2.5" fill="#eee" />
          <circle
            cx={48 + i * 23.2}
            cy={171 - (v * 0.72 + (i > 9 && i < 13 ? 22 : 0)) * 0.92}
            r="2.5"
            fill="#ed1836"
          />
        </g>
      ))}
      <rect
        x="269"
        y="8"
        width="65"
        height="29"
        rx="5"
        fill="#303139"
        stroke="#9a9ba4"
      />
      <text x="301" y="29" textAnchor="middle" className={s.chartValue}>
        {period === "Last 24h"
          ? "98.2%"
          : period === "Last 7 days"
            ? "96.7%"
            : "94.3%"}
      </text>
      <path d="m294 37 7 7 7-7" fill="#303139" />
    </svg>
  );
}

export function RobotDashboard() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [period, setPeriod] = useState("Last 24h");
  const [alerts, setAlerts] = useState(initialAlerts);
  const [count, setCount] = useState(1);
  const [enabled, setEnabled] = useState(false);
  const [segment, setSegment] = useState("Day");
  const [menuOpen, setMenuOpen] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const [chips, setChips] = useState(["Robotics", "AI", "Factory"]);
  const [toast, setToast] = useState("");
  const [modal, setModal] = useState<{
    title: string;
    description: string;
    restart?: boolean;
  } | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    if (modal) dialogRef.current?.showModal();
    else dialogRef.current?.close();
  }, [modal]);
  const filtered = robots.filter(
    (r) =>
      `${r.id} ${r.type} ${r.status} ${r.location}`
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (filter === "All" || r.type === filter || r.status === filter),
  );
  const showFleet = (type = "All") => {
    setFilter(type);
    document
      .getElementById("robotTable")
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  const navigation: [string, IconName, string][] = [
    ["Dashboard", "home", "dashboard"],
    ["Robots", "robot", "robotFleet"],
    ["Fleet", "fleet", "robotTable"],
    ["Factory", "factory", "robotTable"],
    ["Analytics", "chart", "performance"],
    ["Alerts", "alert", "alerts"],
    ["Settings", "settings", "inputs"],
    ["System", "system", "health"],
  ];
  return (
    <main className={s.workspace} id="dashboard">
      <a className={s.skipLink} href="#robotFleet">
        Skip to dashboard
      </a>
      <div className={s.topGrid}>
        <aside className={`${s.sidebar} ${s.panel}`}>
          <a href="#dashboard" className={s.brand} aria-label="Exajun home">
            <svg viewBox="0 0 90 55" aria-hidden="true">
              <ellipse
                cx="45"
                cy="29"
                rx="19"
                ry="18"
                transform="rotate(-30 45 29)"
                fill="none"
                stroke="#a6a9b2"
                strokeWidth="2"
              />
              <ellipse
                cx="45"
                cy="29"
                rx="34"
                ry="9"
                transform="rotate(-30 45 29)"
                fill="none"
                stroke="#e9ad25"
                strokeWidth="2"
              />
              <path
                d="m69 12 10-2-4 9"
                fill="none"
                stroke="#e9ad25"
                strokeWidth="2"
              />
            </svg>
            <strong>EXAJUN</strong>
            <span>ROBOT MANAGEMENT</span>
          </a>
          <nav aria-label="Main navigation">
            {navigation.map(([label, icon, target]) => (
              <a
                key={label}
                href={`#${target}`}
                onClick={() => {
                  setActiveNav(label);
                  if (label === "Robots" || label === "Fleet") setFilter("All");
                }}
                className={`${s.navItem} ${activeNav === label ? s.activeNav : ""}`}
                aria-current={activeNav === label ? "location" : undefined}
              >
                <Icon name={icon} />
                <span>{label}</span>
                {label === "Alerts" && alerts.length > 0 && (
                  <b className={s.badge}>{alerts.length}</b>
                )}
              </a>
            ))}
          </nav>
          <div className={s.sidebarPlanet} aria-hidden="true" />
        </aside>
        <div className={s.dashboard}>
          <header className={s.topbar}>
            <div className={s.globalSearch}>
              <Icon name="search" />
              <input
                ref={searchRef}
                aria-label="Search robots, devices, or commands"
                placeholder="Search robots, devices, or commands..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <kbd>⌘ + K</kbd>
            </div>
            <div className={s.account}>
              <button
                className={s.notificationButton}
                aria-label={`${alerts.length} notifications`}
                onClick={() =>
                  document
                    .getElementById("alerts")
                    ?.scrollIntoView({ behavior: "smooth", block: "center" })
                }
              >
                <Icon name="bell" size={25} />
                {alerts.length > 0 && (
                  <b className={s.badge}>{alerts.length}</b>
                )}
              </button>
              <div className={s.profileWrap}>
                <button
                  className={s.profile}
                  onClick={() => setProfileOpen(!profileOpen)}
                  aria-expanded={profileOpen}
                >
                  <span className={s.avatar}>
                    <Icon name="user" size={26} />
                  </span>
                  <span>
                    <strong>Vuong Tran</strong>
                    <small>Administrator</small>
                  </span>
                  <Icon name="chevron" size={17} />
                </button>
                {profileOpen && (
                  <div className={s.profileMenu}>
                    <strong>Vuong Tran</strong>
                    <span>Administrator · Demo workspace</span>
                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        setModal({
                          title: "Profile",
                          description:
                            "Vuong Tran · Administrator. This is a local design-system preview.",
                        });
                      }}
                    >
                      View profile
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>
          <section className={s.hero} aria-label="Robot management overview">
            <div className={s.heroArt} />
            <div className={s.heroCopy}>
              <h1>
                ROBOT
                <br />
                MANAGEMENT SYSTEM
              </h1>
              <p>
                Control <span>•</span> Monitor <span>•</span> Optimize
              </p>
              <i />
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
                    <div>
                      <dt>
                        <i className={s.grayDot} />
                        Online
                      </dt>
                      <dd>22</dd>
                    </div>
                    <div>
                      <dt>
                        <i className={s.whiteDot} />
                        Offline
                      </dt>
                      <dd>1</dd>
                    </div>
                    <div>
                      <dt>
                        <i className={s.yellowDot} />
                        Maintenance
                      </dt>
                      <dd>1</dd>
                    </div>
                  </dl>
                </div>
              </Panel>
              <Panel title="SYSTEM HEALTH" className={s.health} id="health">
                <div className={s.healthBody}>
                  <div
                    className={s.gauge}
                    role="meter"
                    aria-label="System health"
                    aria-valuenow={98}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <span>98%</span>
                  </div>
                  <div className={s.bars} aria-hidden="true">
                    {[19, 27, 35, 46, 32, 58, 43, 38, 57, 49, 70, 84].map(
                      (v, i) => (
                        <i key={i} style={{ height: `${v}%` }} />
                      ),
                    )}
                  </div>
                </div>
              </Panel>
            </div>
          </section>
          <div className={s.dashboardCards}>
            <Panel
              title="Robot Fleet"
              id="robotFleet"
              action={
                <button className={s.textButton} onClick={() => showFleet()}>
                  View All <Icon name="arrow" size={15} />
                </button>
              }
            >
              <div className={s.fleetGrid}>
                {[
                  ["Humanoid", "8", "humanoid"],
                  ["Robotic Arm", "10", "arm"],
                  ["AGV / AMR", "6", "vehicle"],
                ].map(([label, units, art]) => (
                  <button
                    key={label}
                    className={`${s.fleetCard} ${filter === label ? s.selectedCard : ""}`}
                    onClick={() => showFleet(label)}
                  >
                    <div
                      role="img"
                      aria-label={label}
                      className={`${s.robotArt} ${s[art]}`}
                    />
                    <div className={s.fleetLabel}>
                      <strong>{label}</strong>
                      <span>
                        <i />
                        {units} Units
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </Panel>
            <Panel
              title="Performance Trend"
              id="performance"
              action={
                <select
                  className={s.periodSelect}
                  aria-label="Performance period"
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                >
                  <option>Last 24h</option>
                  <option>Last 7 days</option>
                  <option>Last 30 days</option>
                </select>
              }
            >
              <Trend period={period} />
            </Panel>
            <Panel
              title="Alerts"
              id="alerts"
              action={
                <button
                  className={s.textButton}
                  onClick={() =>
                    setModal({
                      title: "All alerts",
                      description: alerts.length
                        ? alerts
                            .map((a) => `${a.title} — ${a.robot} · ${a.time}`)
                            .join("\n\n")
                        : "All alerts have been acknowledged.",
                    })
                  }
                >
                  View All <Icon name="arrow" size={15} />
                </button>
              }
            >
              <div className={s.alertList}>
                {alerts.map((a) => (
                  <div
                    className={`${s.alertRow} ${a.danger ? s.dangerAlert : ""}`}
                    key={a.title}
                  >
                    <span className={a.danger ? s.alertIcon : s.infoIcon}>
                      {a.danger ? <Icon name="alert" size={25} /> : "i"}
                    </span>
                    <button
                      className={s.alertCopy}
                      onClick={() =>
                        setModal({
                          title: a.title,
                          description: `${a.robot} · ${a.time}\n${a.danger ? "Servo load exceeded the operating threshold. Inspect this robot before resuming its task." : a.title === "Maintenance Due" ? "Scheduled maintenance is due. Review this robot’s service schedule." : "The assigned task has completed successfully."}`,
                        })
                      }
                    >
                      <strong>{a.title}</strong>
                      <span>
                        {a.robot} · {a.time}
                      </span>
                    </button>
                    <button
                      className={s.moreButton}
                      aria-label={`Acknowledge ${a.title}`}
                      onClick={() => {
                        setAlerts(
                          alerts.filter((item) => item.title !== a.title),
                        );
                        setToast("Alert acknowledged");
                      }}
                    >
                      ⋮
                    </button>
                  </div>
                ))}
                {alerts.length === 0 && (
                  <p className={s.empty}>All caught up. No active alerts.</p>
                )}
              </div>
            </Panel>
          </div>
        </div>
      </div>
      <div className={s.systemGrid}>
        <Panel title="Typography" className={s.typography}>
          <div className={s.typeBody}>
            <div>
              <div className={s.aa}>Aa</div>
              <strong>Plus Jakarta Sans</strong>
              <p>
                The quick brown fox
                <br />
                jumps over the lazy dog.
              </p>
            </div>
            <dl>
              {[
                ["H1", "32/40"],
                ["H2", "24/32"],
                ["H3", "20/28"],
                ["Body", "16/24"],
                ["Small", "14/20"],
                ["Caption", "12/16"],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Panel>
        <Panel title="Color Palette" className={s.palette}>
          <div className={s.paletteGrid}>
            {palette.map(([name, color]) => (
              <button
                className={s.swatch}
                key={name}
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(color);
                    setToast(`${name} ${color} copied`);
                  } catch {
                    setToast(`${name}: ${color}`);
                  }
                }}
                aria-label={`Copy ${name} ${color}`}
              >
                <i style={{ background: color }} />
                <strong>{name}</strong>
                <span>{color}</span>
              </button>
            ))}
          </div>
        </Panel>
        <Panel title="Buttons" className={s.buttons}>
          <div className={s.buttonStack}>
            <button
              className={s.primaryButton}
              onClick={() =>
                setModal({
                  title: "Confirm Action",
                  description: "Are you sure you want to\nrestart this robot?",
                  restart: true,
                })
              }
            >
              Primary Action <Icon name="arrow" size={17} />
            </button>
            <button
              className={s.secondaryButton}
              onClick={() => setToast("Secondary action selected")}
            >
              Secondary Button
            </button>
            <button
              className={s.ghostButton}
              onClick={() => setToast("Ghost button selected")}
            >
              Ghost Button
            </button>
            <button
              className={s.iconButton}
              aria-label="Open settings"
              onClick={() =>
                document
                  .getElementById("inputs")
                  ?.scrollIntoView({ behavior: "smooth", block: "center" })
              }
            >
              <Icon name="settings" size={18} />
            </button>
          </div>
        </Panel>
        <Panel title="Status & Tags" className={s.tags}>
          <div className={s.statusStack}>
            {["Online", "Offline", "Maintenance", "Error"].map((label) => (
              <Status key={label} label={label} />
            ))}
            <span className={s.beta}>Beta</span>
          </div>
        </Panel>
        <Panel title="Inputs" id="inputs" className={s.inputs}>
          <div className={s.inputStack}>
            <label className={s.inputWrap}>
              <Icon name="search" size={18} />
              <input
                aria-label="Filter robot table"
                placeholder="Search..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <select
              aria-label="Select robot type or status"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="All">Select Option</option>
              <option>Humanoid</option>
              <option>Robotic Arm</option>
              <option>AGV / AMR</option>
              <option>Online</option>
              <option>Offline</option>
            </select>
            <input type="date" aria-label="Select date" />
            <div className={s.inputBottom}>
              <button
                className={`${s.toggle} ${enabled ? s.toggleOn : ""}`}
                role="switch"
                aria-checked={enabled}
                aria-label="Enable automatic monitoring"
                onClick={() => {
                  setEnabled(!enabled);
                  setToast(
                    `Automatic monitoring ${!enabled ? "enabled" : "disabled"}`,
                  );
                }}
              >
                <i />
              </button>
              <div className={s.stepper}>
                <button
                  aria-label="Decrease quantity"
                  disabled={count === 1}
                  onClick={() => setCount(Math.max(1, count - 1))}
                >
                  −
                </button>
                <output aria-label="Quantity">{count}</output>
                <button
                  aria-label="Increase quantity"
                  disabled={count === 99}
                  onClick={() => setCount(Math.min(99, count + 1))}
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </Panel>
      </div>
      <div className={s.bottomGrid}>
        <Panel title="Cards" className={s.cardPanel}>
          <div className={s.detailCard}>
            <div
              className={`${s.robotArt} ${s.humanoid} ${s.detailArt}`}
              role="img"
              aria-label="White humanoid robot with red accents"
            />
            <div className={s.detailCopy}>
              <Status label="Online" plain />
              <h3>R-001</h3>
              <strong>Humanoid Robot</strong>
              <dl>
                <div>
                  <dt>⌘ &nbsp;Efficiency</dt>
                  <dd>98.5%</dd>
                </div>
                <div>
                  <dt>◇ &nbsp;Task Progress</dt>
                  <dd>76%</dd>
                </div>
                <div>
                  <dt>♧ &nbsp;Working Time</dt>
                  <dd>48h</dd>
                </div>
              </dl>
              <button
                className={s.secondaryButton}
                onClick={() =>
                  setModal({
                    title: "R-001 · Humanoid Robot",
                    description:
                      "Status: Online\nLocation: Line A\nEfficiency: 98.5%\nTask progress: 76%\nWorking time: 48 hours",
                  })
                }
              >
                View Details <Icon name="arrow" size={14} />
              </button>
            </div>
          </div>
        </Panel>
        <Panel
          title="Table"
          id="robotTable"
          className={s.tablePanel}
          action={
            filter !== "All" || query ? (
              <button
                className={s.textButton}
                onClick={() => {
                  setFilter("All");
                  setQuery("");
                }}
              >
                Clear filters <Icon name="close" size={13} />
              </button>
            ) : undefined
          }
        >
          <div className={s.tableScroll}>
            <table>
              <thead>
                <tr>
                  {[
                    "Robot ID",
                    "Type",
                    "Status",
                    "Location",
                    "Uptime",
                    "Action",
                  ].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id}>
                    <td>{r.id}</td>
                    <td>{r.type}</td>
                    <td>
                      <Status label={r.status} plain />
                    </td>
                    <td>{r.location}</td>
                    <td>{r.uptime}</td>
                    <td>
                      <button
                        className={s.rowAction}
                        aria-label={`View ${r.id}`}
                        onClick={() =>
                          setModal({
                            title: `${r.id} · ${r.type}`,
                            description: `Status: ${r.status}\nLocation: ${r.location}\nUptime: ${r.uptime}`,
                          })
                        }
                      >
                        ···
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <p className={s.empty}>No robots match your search.</p>
            )}
          </div>
          <div className={s.pagination}>
            <span>{filtered.length} demo robots</span>
            <button disabled aria-label="Previous page">
              ‹
            </button>
            <button aria-current="page">1</button>
            <button disabled aria-label="Next page">
              ›
            </button>
          </div>
        </Panel>
        <Panel title="Dialog" className={s.dialogPanel}>
          <div className={s.dialogExample}>
            <span className={s.warningIcon}>
              <Icon name={confirmed ? "check" : "alert"} size={35} />
            </span>
            <h3>{confirmed ? "Action Confirmed" : "Confirm Action"}</h3>
            <p>
              {confirmed ? (
                "Demo robot restart requested."
              ) : (
                <>
                  Are you sure you want to
                  <br />
                  restart this robot?
                </>
              )}
            </p>
            <div>
              <button
                className={s.ghostButton}
                onClick={() => {
                  setConfirmed(false);
                  setToast("Action cancelled");
                }}
              >
                Cancel
              </button>
              <button
                className={s.primaryButton}
                onClick={() => {
                  setConfirmed(true);
                  setToast("Demo restart confirmed for R-001");
                }}
              >
                Confirm
              </button>
            </div>
          </div>
        </Panel>
        <Panel title="Dropdown & Menu" className={s.menuPanel}>
          <button
            className={s.menuTrigger}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
          >
            <Icon name="user" size={17} />
            Profile
            <Icon name="chevron" size={13} />
          </button>
          {menuOpen && (
            <div className={s.sampleMenu}>
              {[
                ["Settings", "settings"],
                ["Help Center", "help"],
                ["Log out", "logout"],
              ].map(([label, icon]) => (
                <button
                  key={label}
                  onClick={() =>
                    setModal({
                      title: label,
                      description:
                        label === "Help Center"
                          ? "Explore the EXAJUN design system. Search the demo fleet, select a performance period, copy color tokens, and try the interactive controls."
                          : label === "Log out"
                            ? "This is a local demo. There is no signed-in session to end."
                            : "Automatic monitoring can be configured with the switch in the Inputs panel.",
                    })
                  }
                >
                  <Icon name={icon as IconName} size={15} />
                  {label}
                </button>
              ))}
            </div>
          )}
        </Panel>
        <div className={s.smallPanels}>
          <Panel title="Navigation Chip">
            <div className={s.chips}>
              {chips.map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    setChips(chips.filter((v) => v !== c));
                    setToast(`${c} filter removed`);
                  }}
                  aria-label={`Remove ${c} filter`}
                >
                  {c}
                </button>
              ))}
              <button
                aria-label="Add Automation filter"
                disabled={chips.includes("Automation")}
                onClick={() => setChips([...chips, "Automation"])}
              >
                +
              </button>
            </div>
          </Panel>
          <Panel title="Switch">
            <div className={s.segments} role="group" aria-label="Time interval">
              {["Day", "Week", "Month"].map((v) => (
                <button
                  key={v}
                  aria-pressed={segment === v}
                  className={segment === v ? s.selectedSegment : ""}
                  onClick={() => {
                    setSegment(v);
                    setPeriod(
                      v === "Day"
                        ? "Last 24h"
                        : v === "Week"
                          ? "Last 7 days"
                          : "Last 30 days",
                    );
                  }}
                >
                  {v}
                </button>
              ))}
            </div>
          </Panel>
        </div>
      </div>
      <dialog
        ref={dialogRef}
        className={s.modal}
        onCancel={() => setModal(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setModal(null);
        }}
        aria-labelledby="modalTitle"
      >
        <button
          className={s.closeModal}
          aria-label="Close dialog"
          onClick={() => setModal(null)}
        >
          <Icon name="close" />
        </button>
        <span className={s.warningIcon}>
          <Icon name={modal?.restart ? "alert" : "system"} size={35} />
        </span>
        <h2 id="modalTitle">{modal?.title}</h2>
        <p>{modal?.description}</p>
        <div className={s.modalActions}>
          <button className={s.ghostButton} onClick={() => setModal(null)}>
            {modal?.restart ? "Cancel" : "Close"}
          </button>
          {modal?.restart && (
            <button
              className={s.primaryButton}
              onClick={() => {
                setModal(null);
                setConfirmed(true);
                setToast("Demo restart confirmed for R-001");
              }}
            >
              Confirm
            </button>
          )}
        </div>
      </dialog>
      {toast && (
        <div className={s.toast} role="status">
          <Icon name="check" size={18} />
          {toast}
          <button
            aria-label="Dismiss notification"
            onClick={() => setToast("")}
          >
            <Icon name="close" size={15} />
          </button>
        </div>
      )}
    </main>
  );
}
