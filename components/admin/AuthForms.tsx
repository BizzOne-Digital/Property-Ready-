"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { api, btnPrimary, inputCls, labelCls, toast } from "./ui";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).catch(() => null);
    const body = res ? ((await res.json().catch(() => ({}))) as { ok?: boolean; error?: string }) : { error: "Network error. Please try again." };
    setBusy(false);
    if (res?.ok && body.ok) { router.replace("/admin"); router.refresh(); }
    else setError(body.error ?? "Sign-in failed.");
  }
  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <label className="block">
        <span className={labelCls}>Email</span>
        <input name="email" type="email" autoComplete="username" required className={inputCls} aria-invalid={error ? true : undefined} />
      </label>
      <label className="block">
        <span className={labelCls}>Password</span>
        <input name="password" type="password" autoComplete="current-password" required className={inputCls} aria-invalid={error ? true : undefined} />
      </label>
      <div aria-live="assertive">{error && <p role="alert" className="border-l-2 border-[#a3361f] bg-[#a3361f]/5 px-3 py-2 text-sm text-[#7d2816]">{error}</p>}</div>
      <button type="submit" disabled={busy} className={`${btnPrimary} h-11 w-full`}>{busy && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />} Sign in</button>
    </form>
  );
}

export function PasswordForm() {
  const [busy, setBusy] = useState(false);
  const [fields, setFields] = useState<Record<string, string>>({});
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (d.newPassword !== d.confirmPassword) return setFields({ confirmPassword: "Passwords do not match." });
    setBusy(true);
    const res = await api("/api/admin/account", "PATCH", { currentPassword: d.currentPassword, newPassword: d.newPassword });
    setBusy(false);
    if (!res.ok) {
      setFields(res.fields ?? {});
      return toast("error", res.error);
    }
    setFields({});
    form.reset();
    toast("success", "Password updated. Other devices have been signed out.");
  }
  const f = (name: string, label: string, auto: string) => (
    <label className="block">
      <span className={labelCls}>{label}</span>
      <input name={name} type="password" autoComplete={auto} required minLength={name === "currentPassword" ? 1 : 12} className={inputCls} aria-invalid={fields[name] ? true : undefined} />
      {fields[name] && <span className="mt-1 block text-xs text-[#a3361f]">{fields[name]}</span>}
    </label>
  );
  return (
    <form onSubmit={onSubmit} className="max-w-md space-y-5">
      {f("currentPassword", "Current password", "current-password")}
      {f("newPassword", "New password (12+ characters)", "new-password")}
      {f("confirmPassword", "Confirm new password", "new-password")}
      <button type="submit" disabled={busy} className={btnPrimary}>{busy && <LoaderCircle className="h-4 w-4 animate-spin" />} Update password</button>
    </form>
  );
}
