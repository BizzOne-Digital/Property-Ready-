"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CheckCircle2, LoaderCircle, TriangleAlert, X } from "lucide-react";

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string; fields?: Record<string, string>; status: number };

/** JSON fetch to our own API. Same-origin, so the session cookie and Origin header go along automatically. */
export async function api<T = Record<string, unknown>>(url: string, method = "GET", body?: unknown): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
    const data = (await res.json().catch(() => ({}))) as T & { ok?: boolean; error?: string; fields?: Record<string, string> };
    if (res.status === 401) {
      // Session expired mid-edit: a full navigation drops any stale client state.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/admin/login");
    }
    if (!res.ok || data.ok === false) return { ok: false, error: data.error ?? "Request failed.", fields: data.fields, status: res.status };
    return { ok: true, data };
  } catch {
    return { ok: false, error: "Network error. Check your connection and try again.", status: 0 };
  }
}

// ---- Toasts: a tiny external store so any component can notify. ----
type Toast = { id: number; kind: "success" | "error"; message: string };
let toasts: Toast[] = [];
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
export function toast(kind: Toast["kind"], message: string) {
  const id = Date.now() + Math.random();
  toasts = [...toasts, { id, kind, message }];
  emit();
  setTimeout(() => {
    toasts = toasts.filter((t) => t.id !== id);
    emit();
  }, kind === "error" ? 7000 : 3500);
}

export function Toaster() {
  const list = useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => toasts,
    () => toasts,
  );
  return (
    <div className="pointer-events-none fixed right-4 bottom-4 z-[100] flex w-[min(92vw,24rem)] flex-col gap-2" aria-live="polite">
      {list.map((t) => (
        <div key={t.id} role={t.kind === "error" ? "alert" : "status"} className={`pointer-events-auto flex items-start gap-3 border-l-4 bg-white px-4 py-3 text-sm shadow-lg ${t.kind === "error" ? "border-[#a3361f]" : "border-emerald-600"}`}>
          {t.kind === "error" ? <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#a3361f]" aria-hidden="true" /> : <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />}
          <p className="flex-1 text-charcoal">{t.message}</p>
        </div>
      ))}
    </div>
  );
}

/** Button that asks for confirmation in a native modal dialog before running a destructive action. */
export function ConfirmButton({ onConfirm, label, title, body, className = "", children }: { onConfirm: () => Promise<void> | void; label: string; title: string; body: string; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <button type="button" onClick={() => ref.current?.showModal()} className={className} aria-label={label}>
        {children}
      </button>
      <dialog ref={ref} className="m-auto w-[min(92vw,26rem)] bg-white p-0 shadow-2xl backdrop:bg-navy/60" aria-labelledby={`${label}-t`}>
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <h2 id={`${label}-t`} className="font-display text-2xl text-navy">{title}</h2>
            <button type="button" onClick={() => ref.current?.close()} aria-label="Cancel" className="text-stone hover:text-navy"><X className="h-4 w-4" /></button>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-stone">{body}</p>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={() => ref.current?.close()} className="h-10 border border-line px-4 text-sm" autoFocus>Cancel</button>
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                await onConfirm();
                setBusy(false);
                ref.current?.close();
              }}
              className="flex h-10 items-center gap-2 bg-[#a3361f] px-4 text-sm font-semibold text-white disabled:opacity-60"
            >
              {busy && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />} Delete
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}

export function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);
}

export const inputCls = "mt-1.5 block w-full border border-line bg-white px-3 py-2.5 text-sm text-charcoal focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy aria-[invalid=true]:border-[#a3361f]";
export const labelCls = "block text-xs font-semibold tracking-[0.08em] uppercase text-navy";
export const btnPrimary = "inline-flex h-10 items-center justify-center gap-2 bg-navy px-4 text-sm font-semibold text-ivory transition-colors hover:bg-navy-soft disabled:opacity-60";
export const btnSecondary = "inline-flex h-10 items-center justify-center gap-2 border border-line bg-white px-4 text-sm font-medium text-navy transition-colors hover:border-navy disabled:opacity-60";
