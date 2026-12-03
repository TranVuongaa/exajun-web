import { type ButtonHTMLAttributes, type ReactNode } from "react";
import s from "./ExajunDashboard.module.css";

export function Panel({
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
    <section
      id={id}
      tabIndex={id ? -1 : undefined}
      className={`${s.panel} ${className}`}
      aria-label={title}
    >
      <header className={s.panelHeader}>
        <h2>{title}</h2>
        {action}
      </header>
      {children}
    </section>
  );
}

export function Button({
  variant = "secondary",
  className = "",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "icon";
}) {
  return (
    <button
      type="button"
      {...props}
      className={`${s.button} ${s[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export function Status({
  label,
  plain = false,
}: {
  label: string;
  plain?: boolean;
}) {
  const tone =
    label === "Online"
      ? "success"
      : label === "Maintenance" || label === "Warning"
        ? "warning"
        : label === "Error"
          ? "danger"
          : "muted";
  return (
    <span
      className={`${s.status} ${plain ? s.statusPlain : ""}`}
      data-tone={tone}
    >
      <i aria-hidden="true" />
      {label}
    </span>
  );
}

export function RobotArt({
  type,
  className = "",
}: {
  type: "humanoid" | "arm" | "vehicle";
  className?: string;
}) {
  const descriptions = {
    humanoid: "White humanoid robot with red ear accents",
    arm: "Yellow industrial robotic arm",
    vehicle: "White autonomous mobile robot",
  };
  return (
    <div
      role="img"
      aria-label={descriptions[type]}
      className={`${s.robotArt} ${s[type]} ${className}`}
    />
  );
}
