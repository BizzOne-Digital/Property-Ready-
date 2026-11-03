"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, Eye, EyeOff, LoaderCircle, Plus, Trash2 } from "lucide-react";
import { LocalImageField, type UploadFolder } from "./LocalImageField";
import { api, btnPrimary, btnSecondary, ConfirmButton, inputCls, labelCls, toast, useUnsavedWarning } from "./ui";

export type Field =
  | { name: string; label: string; type: "text" | "textarea" | "url"; maxLength: number; required?: boolean; hint?: string }
  | { name: string; label: string; type: "select"; options: { value: string; label: string }[]; required?: boolean }
  | { name: string; label: string; type: "image"; folder: UploadFolder; fallbackKey?: string };

type Item = Record<string, unknown> & { order?: number };

type Props = {
  endpoint: string; // e.g. /api/admin/gallery
  idKey?: string; // "id" or "slug"
  fields: Field[];
  titleKey: string;
  subtitle?: (item: Item) => string;
  toggleKey: string; // published / approved / visible
  toggleLabels: [on: string, off: string];
  initial: Item[];
  allowCreate?: boolean;
  allowDelete?: boolean;
  newDefaults?: Item;
  noun: string;
  maxUploadBytes?: number;
};

function Editor({ fields, value, onChange, errors, maxUploadBytes }: { fields: Field[]; value: Item; onChange: (v: Item) => void; errors: Record<string, string>; maxUploadBytes?: number }) {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {fields.map((f) => {
        const err = errors[f.name];
        const common = { "aria-invalid": err ? true : undefined, "aria-describedby": err ? `${f.name}-err` : undefined };
        const v = (value[f.name] as string) ?? "";
        const wide = f.type === "textarea" || f.type === "image" ? "md:col-span-2" : "";
        if (f.type === "image") {
          return (
            <div key={f.name} className={wide}>
              <LocalImageField label={f.label} value={v} folder={f.folder} fallback={f.fallbackKey ? (value[f.fallbackKey] as string) : undefined} maxBytes={maxUploadBytes} onChange={(url) => onChange({ ...value, [f.name]: url ?? "" })} />
              {err && <p id={`${f.name}-err`} className="mt-1 text-xs text-[#a3361f]">{err}</p>}
            </div>
          );
        }
        return (
          <label key={f.name} className={`block ${wide}`}>
            <span className={labelCls}>{f.label}{"required" in f && f.required && <span className="text-[#a3361f]"> *</span>}</span>
            {f.type === "select" ? (
              <select {...common} className={inputCls} value={v} onChange={(e) => onChange({ ...value, [f.name]: e.target.value })}>
                {!f.required && <option value="">None</option>}
                {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            ) : f.type === "textarea" ? (
              <textarea {...common} className={`${inputCls} min-h-28`} maxLength={f.maxLength} value={v} onChange={(e) => onChange({ ...value, [f.name]: e.target.value })} />
            ) : (
              <input {...common} type={f.type === "url" ? "url" : "text"} className={inputCls} maxLength={f.maxLength} value={v} onChange={(e) => onChange({ ...value, [f.name]: e.target.value })} />
            )}
            {"hint" in f && f.hint && !err && <span className="mt-1 block text-xs text-stone">{f.hint}</span>}
            {err && <span id={`${f.name}-err`} className="mt-1 block text-xs text-[#a3361f]">{err}</span>}
          </label>
        );
      })}
    </div>
  );
}

const pick = (item: Item, fields: Field[]) => Object.fromEntries(fields.map((f) => [f.name, item[f.name] ?? ""]));

export function CollectionManager(p: Props) {
  const idKey = p.idKey ?? "id";
  const [items, setItems] = useState<Item[]>(p.initial);
  const [open, setOpen] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, Item>>({});
  const [errors, setErrors] = useState<Record<string, Record<string, string>>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [creating, setCreating] = useState<Item | null>(null);
  useUnsavedWarning(Object.keys(drafts).length > 0 || creating !== null);

  const keyOf = (it: Item) => String(it[idKey]);
  const url = (it: Item) => `${p.endpoint}/${encodeURIComponent(keyOf(it))}`;

  async function save(it: Item) {
    const k = keyOf(it);
    const draft = drafts[k];
    if (!draft) return;
    setBusy(k);
    const res = await api<{ item?: Item }>(url(it), "PATCH", draft);
    setBusy(null);
    if (!res.ok) {
      setErrors((e) => ({ ...e, [k]: res.fields ?? {} }));
      return toast("error", res.error);
    }
    setItems((list) => list.map((x) => (keyOf(x) === k ? { ...x, ...draft, ...(res.data.item ?? {}) } : x)));
    setDrafts(({ [k]: _d, ...rest }) => (void _d, rest));
    setErrors(({ [k]: _e, ...rest }) => (void _e, rest));
    toast("success", `${p.noun} saved.`);
  }

  async function patch(it: Item, data: Item, message: string) {
    const k = keyOf(it);
    setBusy(k);
    const res = await api(url(it), "PATCH", data);
    setBusy(null);
    if (!res.ok) return toast("error", res.error);
    setItems((list) => list.map((x) => (keyOf(x) === k ? { ...x, ...data } : x)));
    toast("success", message);
  }

  async function move(index: number, dir: -1 | 1) {
    const j = index + dir;
    if (j < 0 || j >= items.length) return;
    const reordered = [...items];
    [reordered[index], reordered[j]] = [reordered[j], reordered[index]];
    const withOrder = reordered.map((it, i) => ({ ...it, order: i }));
    setItems(withOrder);
    // Persist only the two positions that changed.
    const results = await Promise.all([withOrder[index], withOrder[j]].map((it) => api(url(it), "PATCH", { order: it.order })));
    const failed = results.find((r) => !r.ok);
    if (failed && !failed.ok) toast("error", failed.error);
  }

  async function remove(it: Item) {
    const res = await api(url(it), "DELETE");
    if (!res.ok) return toast("error", res.error);
    setItems((list) => list.filter((x) => keyOf(x) !== keyOf(it)));
    toast("success", `${p.noun} deleted.`);
  }

  async function create() {
    if (!creating) return;
    setBusy("new");
    const res = await api<{ item: Item }>(p.endpoint, "POST", { ...creating, order: items.length });
    setBusy(null);
    if (!res.ok) {
      setErrors((e) => ({ ...e, new: res.fields ?? {} }));
      return toast("error", res.error);
    }
    setItems((list) => [...list, res.data.item]);
    setCreating(null);
    setErrors(({ new: _n, ...rest }) => (void _n, rest));
    toast("success", `${p.noun} added.`);
  }

  return (
    <div className="space-y-4">
      {p.allowCreate !== false && (
        <div>
          {creating ? (
            <div className="border border-navy bg-white p-5">
              <p className="mb-5 font-display text-2xl text-navy">New {p.noun.toLowerCase()}</p>
              <Editor fields={p.fields} value={creating} onChange={setCreating} errors={errors.new ?? {}} maxUploadBytes={p.maxUploadBytes} />
              <div className="mt-6 flex gap-2">
                <button type="button" onClick={create} disabled={busy === "new"} className={btnPrimary}>{busy === "new" && <LoaderCircle className="h-4 w-4 animate-spin" />} Add {p.noun.toLowerCase()}</button>
                <button type="button" onClick={() => setCreating(null)} className={btnSecondary}>Cancel</button>
              </div>
            </div>
          ) : (
            <button type="button" onClick={() => setCreating({ ...(p.newDefaults ?? {}) })} className={btnPrimary}><Plus className="h-4 w-4" aria-hidden="true" /> Add {p.noun.toLowerCase()}</button>
          )}
        </div>
      )}

      {items.length === 0 && !creating && (
        <div className="border border-dashed border-line bg-white px-6 py-14 text-center">
          <p className="font-display text-2xl text-navy">Nothing here yet.</p>
          <p className="mt-2 text-sm text-stone">Add your first {p.noun.toLowerCase()} to get started.</p>
        </div>
      )}

      <ul className="space-y-3">
        {items.map((it, i) => {
          const k = keyOf(it);
          const isOpen = open === k;
          const on = Boolean(it[p.toggleKey]);
          const value = { ...pick(it, p.fields), ...(p.fields.some((f) => f.type === "image" && f.fallbackKey) ? Object.fromEntries(p.fields.flatMap((f) => (f.type === "image" && f.fallbackKey ? [[f.fallbackKey, it[f.fallbackKey]]] : []))) : {}), ...(drafts[k] ?? {}) };
          return (
            <li key={k} className="border border-line bg-white">
              <div className="flex flex-wrap items-center gap-3 p-4">
                <div className="flex flex-col">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${String(it[p.titleKey])} up`} className="grid h-6 w-7 place-items-center text-stone hover:text-navy disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label={`Move ${String(it[p.titleKey])} down`} className="grid h-6 w-7 place-items-center text-stone hover:text-navy disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5" /></button>
                </div>
                <button type="button" onClick={() => setOpen(isOpen ? null : k)} aria-expanded={isOpen} className="min-w-0 flex-1 text-left">
                  <span className="block truncate font-medium text-navy">{String(it[p.titleKey] || "Untitled")}</span>
                  {p.subtitle && <span className="block truncate text-xs text-stone">{p.subtitle(it)}</span>}
                </button>
                {drafts[k] && <span className="text-xs font-semibold text-amber-700">Unsaved</span>}
                <span className={`px-2 py-1 text-[11px] font-semibold tracking-wide uppercase ${on ? "bg-emerald-50 text-emerald-700" : "bg-ivory text-stone"}`}>{on ? p.toggleLabels[0] : p.toggleLabels[1]}</span>
                <button type="button" onClick={() => patch(it, { [p.toggleKey]: !on }, on ? `${p.noun} hidden.` : `${p.noun} is now live.`)} disabled={busy === k} className={btnSecondary} aria-label={on ? `Hide ${String(it[p.titleKey])}` : `Publish ${String(it[p.titleKey])}`}>
                  {on ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  <span className="hidden sm:inline">{on ? "Hide" : "Publish"}</span>
                </button>
                {p.allowDelete !== false && (
                  <ConfirmButton label={`Delete ${String(it[p.titleKey])}`} title={`Delete this ${p.noun.toLowerCase()}?`} body="This permanently removes it from the website. This cannot be undone." onConfirm={() => remove(it)} className={`${btnSecondary} !text-[#a3361f]`}>
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </ConfirmButton>
                )}
                <button type="button" onClick={() => setOpen(isOpen ? null : k)} aria-label={isOpen ? "Collapse" : "Edit"} className="grid h-10 w-10 place-items-center text-navy">
                  <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                </button>
              </div>
              {isOpen && (
                <div className="border-t border-line p-5">
                  <Editor fields={p.fields} value={value} onChange={(v) => setDrafts((d) => ({ ...d, [k]: pick(v, p.fields) }))} errors={errors[k] ?? {}} maxUploadBytes={p.maxUploadBytes} />
                  <div className="mt-6 flex gap-2">
                    <button type="button" onClick={() => save(it)} disabled={!drafts[k] || busy === k} className={btnPrimary}>{busy === k && <LoaderCircle className="h-4 w-4 animate-spin" />} Save changes</button>
                    {drafts[k] && <button type="button" onClick={() => setDrafts(({ [k]: _d, ...rest }) => (void _d, rest))} className={btnSecondary}>Discard</button>}
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
