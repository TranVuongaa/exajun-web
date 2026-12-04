"use client";
import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import Link from "next/link";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { Button as SharedButton } from "../exajun/components";
import { ApiError } from "@/src/lib/api/registry";
import s from "./Registry.module.css";
export function Button({
  className = "",
  ...props
}: ComponentProps<typeof SharedButton>) {
  return <SharedButton {...props} className={`${s.button} ${className}`} />;
}
export function Panel({
  title,
  children,
  action,
  className = "",
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <section className={`${s.panel} ${className}`} aria-label={title}>
      <header className={s.panelHead}>
        <h2>{title}</h2>
        {action}
      </header>
      {children}
    </section>
  );
}
export function Badge({ value }: { value: string }) {
  return (
    <span
      className={s.badge}
      data-tone={
        ["active", "valid", "online", "succeeded", "approved"].includes(value)
          ? "success"
          : ["pending", "queued", "processing", "rotation_pending"].includes(
                value,
              )
            ? "warning"
            : ["failed", "expired", "revoked", "offline", "rejected"].includes(
                  value,
                )
              ? "danger"
              : "muted"
      }
    >
      {value.replaceAll("_", " ")}
    </span>
  );
}
export function Timestamp({ value }: { value?: string | null }) {
  if (!value) return <span>Not available</span>;
  return (
    <time
      dateTime={value}
      title={new Date(value).toISOString()}
      suppressHydrationWarning
    >
      {new Date(value).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      })}
    </time>
  );
}
export function ErrorBox({
  error,
  retry,
}: {
  error?: ApiError | string;
  retry?: () => void;
}) {
  if (!error) return null;
  const message = typeof error === "string" ? error : error.message;
  return (
    <div className={s.error} role="alert">
      <p>{message}</p>
      {error instanceof ApiError && error.status === 401 ? (
        <Link href="/sign-in?redirect_url=%2Frobots">Sign in again</Link>
      ) : (
        retry && <Button onClick={retry}>Retry</Button>
      )}
      {error instanceof ApiError && error.status === 409 && (
        <p>
          Your draft is preserved. Reload the latest record and review it before
          submitting again.
        </p>
      )}
    </div>
  );
}
export function Loading({ label = "Loading data…" }: { label?: string }) {
  return (
    <div className={s.skeleton} role="status">
      {label}
    </div>
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return <div className={s.empty}>{children}</div>;
}
export function Pagination({
  page,
  pageSize,
  total,
  change,
}: {
  page: number;
  pageSize: number;
  total: number;
  change: (page: number, pageSize: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <footer className={s.pagination}>
      <label>
        Rows per page{" "}
        <select
          aria-label="Rows per page"
          value={pageSize}
          onChange={(e) => change(1, Number(e.target.value))}
        >
          {[6, 12, 24, 50, 100].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <span>
        {total && page <= pages ? (page - 1) * pageSize + 1 : 0} –{" "}
        {Math.min(page * pageSize, total)} of {total}
      </span>
      <Button
        variant="icon"
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => change(page - 1, pageSize)}
      >
        <ChevronLeft size={16} />
      </Button>
      <span>
        Page {page} / {pages}
      </span>
      <Button
        variant="icon"
        aria-label="Next page"
        disabled={page >= pages}
        onClick={() => change(page + 1, pageSize)}
      >
        <ChevronRight size={16} />
      </Button>
    </footer>
  );
}
export function Modal({
  title,
  children,
  busy,
  close,
}: {
  title: string;
  children: ReactNode;
  busy: boolean;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    const trigger = document.activeElement as HTMLElement | null;
    dialog?.showModal();
    return () => {
      dialog?.close();
      trigger?.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={s.dialog}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <header>
        <h2>{title}</h2>
        <Button
          variant="icon"
          aria-label="Close dialog"
          disabled={busy}
          onClick={close}
        >
          <X size={20} />
        </Button>
      </header>
      {children}
    </dialog>
  );
}
export function SearchField({
  value,
  change,
  label,
  placeholder,
}: {
  value: string;
  change: (v: string) => void;
  label: string;
  placeholder?: string;
}) {
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [draft, setDraft] = useState({ source: value, text: value });
  if (draft.source !== value) setDraft({ source: value, text: value });
  useEffect(
    () => () => {
      if (timeout.current) clearTimeout(timeout.current);
    },
    [],
  );
  return (
    <input
      aria-label={label}
      value={draft.text}
      placeholder={placeholder}
      maxLength={100}
      onChange={(e) => {
        const text = e.target.value;
        setDraft({ source: value, text });
        if (timeout.current) clearTimeout(timeout.current);
        timeout.current = setTimeout(() => change(text), 300);
      }}
    />
  );
}
