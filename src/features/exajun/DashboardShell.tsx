"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  Bot,
  Boxes,
  ChartNoAxesCombined,
  Factory,
  Hexagon,
  House,
  Orbit,
  Settings,
  TriangleAlert,
} from "lucide-react";
import { DashboardProvider, useDashboard } from "./DashboardContext";
import { DashboardHeader } from "./DashboardHeader";
import s from "./ExajunDashboard.module.css";
import shell from "./DashboardShell.module.css";

const navigation = [
  { label: "Dashboard", icon: House, destination: "dashboard" },
  { label: "Robots", icon: Bot, destination: "robots" },
  { label: "Fleet", icon: Boxes, destination: "fleet" },
  { label: "Factory", icon: Factory, destination: "factory" },
  { label: "Analytics", icon: ChartNoAxesCombined, destination: "analytics" },
  { label: "Alerts", icon: TriangleAlert, destination: "alerts" },
  { label: "Settings", icon: Settings, destination: "settings" },
  { label: "System", icon: Hexagon, destination: "system" },
];

export function DashboardShell({ children }: { children: ReactNode }) {
  return (
    <DashboardProvider>
      <Frame>{children}</Frame>
    </DashboardProvider>
  );
}
function Frame({ children }: { children: ReactNode }) {
  const { active, href } = useDashboard();
  return (
    <div className={`${s.workspace} ${shell.frame}`}>
      <a className={s.skipLink} href="#dashboard-content">
        Skip to content
      </a>
      <div className={s.commandCenter}>
        <aside
          className={`${s.panel} ${s.sidebar} ${shell.sidebar}`}
          aria-label="Exajun navigation"
        >
          <Link
            href={href("dashboard")}
            className={s.brand}
            aria-label="Exajun home"
          >
            <span className={s.brandMark}>
              <Orbit size={55} strokeWidth={1} aria-hidden="true" />
            </span>
            <strong>EXAJUN</strong>
            <span>ROBOT MANAGEMENT</span>
          </Link>
          <nav aria-label="Main navigation">
            {navigation.map(({ label, icon: Icon, destination }) => (
              <Link
                key={destination}
                href={href(destination)}
                title={label}
                className={`${s.navItem} ${active === destination ? s.activeNav : ""}`}
                aria-current={active === destination ? "page" : undefined}
              >
                <Icon size={20} aria-hidden="true" />
                <span>{label}</span>
              </Link>
            ))}
          </nav>
          <div className={s.sidebarEarth} aria-hidden="true" />
        </aside>
        <div className={s.dashboard}>
          <DashboardHeader />
          <div id="dashboard-content" tabIndex={-1}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
