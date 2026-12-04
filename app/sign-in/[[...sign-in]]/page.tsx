"use client";
import { useState, type FormEvent } from "react";
import s from "./sign-in.module.css";
export default function SignInPage() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Unable to sign in.");
      // A full navigation clears all private client state across session changes.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/robots");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to sign in.");
      setBusy(false);
    }
  }
  return (
    <main className={s.page}>
      <form className={s.card} onSubmit={submit}>
        <p className={s.brand}>EXAJUN</p>
        <h1>Sign in</h1>
        <p>Use your account to access Robot Registry.</p>
        {error && (
          <p role="alert" className={s.error}>
            {error}
          </p>
        )}
        <label>
          Email address
          <input
            name="email"
            type="email"
            autoComplete="username"
            required
            maxLength={254}
            disabled={busy}
          />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
            maxLength={128}
            disabled={busy}
          />
        </label>
        <button type="submit" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
        <small>Contact your administrator if you need an account.</small>
      </form>
    </main>
  );
}
