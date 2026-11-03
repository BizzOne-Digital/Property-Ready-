"use client";

import { useState } from "react";
import { ChevronDown, Mail, Phone } from "lucide-react";
import { api, toast } from "./ui";
import type { QuoteRow } from "@/lib/admin-data";

const STATUSES = ["New", "Contacted", "In Progress", "Completed", "Archived"] as const;
const tone: Record<string, string> = {
  New: "bg-gold/20 text-gold-ink",
  Contacted: "bg-sky-50 text-sky-800",
  "In Progress": "bg-amber-50 text-amber-800",
  Completed: "bg-emerald-50 text-emerald-800",
  Archived: "bg-ivory text-stone",
};

export function QuotesTable({ rows }: { rows: QuoteRow[] }) {
  const [data, setData] = useState(rows);
  const [open, setOpen] = useState<string | null>(null);

  async function setStatus(id: string, status: string) {
    const prev = data;
    setData((d) => d.map((r) => (r.id === id ? { ...r, status: status as QuoteRow["status"] } : r)));
    const res = await api(`/api/admin/quotes/${id}`, "PATCH", { status });
    if (!res.ok) {
      setData(prev);
      toast("error", res.error);
    } else toast("success", `Marked as ${status}.`);
  }

  if (!data.length) return <div className="border border-dashed border-line bg-white px-6 py-16 text-center text-sm text-stone">No enquiries match these filters.</div>;

  return (
    <ul className="divide-y divide-line border border-line bg-white">
      {data.map((q) => {
        const isOpen = open === q.id;
        return (
          <li key={q.id}>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-4 py-4">
              <button type="button" onClick={() => setOpen(isOpen ? null : q.id)} aria-expanded={isOpen} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                <ChevronDown className={`h-4 w-4 shrink-0 text-stone transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block truncate font-medium text-navy">{q.name}</span>
                  <span className="block truncate text-xs text-stone">{q.cleaningType} · {q.propertyLocation}</span>
                </span>
              </button>
              <span className="hidden text-xs text-stone md:block">Preferred {new Date(`${q.preferredDate}T12:00:00Z`).toLocaleDateString("en-CA", { month: "short", day: "numeric", year: "numeric" })}</span>
              <time className="text-xs text-stone" dateTime={q.createdAt}>Received {new Date(q.createdAt).toLocaleDateString("en-CA", { month: "short", day: "numeric" })}</time>
              <label className="flex items-center gap-2">
                <span className="sr-only">Status for {q.name}</span>
                <select value={q.status} onChange={(e) => setStatus(q.id, e.target.value)} className={`h-9 border-0 px-2 text-xs font-semibold uppercase ${tone[q.status]}`}>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </label>
            </div>
            {isOpen && (
              <div className="grid gap-6 border-t border-line bg-[#fbfaf8] px-4 py-5 text-sm md:grid-cols-3 md:pl-11">
                <div className="space-y-2">
                  <a href={`tel:${q.phone}`} className="flex items-center gap-2 text-navy hover:underline"><Phone className="h-4 w-4" aria-hidden="true" /> {q.phone}</a>
                  <a href={`mailto:${q.email}`} className="flex items-center gap-2 break-all text-navy hover:underline"><Mail className="h-4 w-4 shrink-0" aria-hidden="true" /> {q.email}</a>
                </div>
                <dl className="space-y-1 text-stone">
                  <div><dt className="inline font-semibold text-charcoal">Location: </dt><dd className="inline">{q.propertyLocation}</dd></div>
                  <div><dt className="inline font-semibold text-charcoal">Service: </dt><dd className="inline">{q.cleaningType}</dd></div>
                  <div><dt className="inline font-semibold text-charcoal">Preferred date: </dt><dd className="inline">{q.preferredDate}</dd></div>
                  <div><dt className="inline font-semibold text-charcoal">Submitted: </dt><dd className="inline">{new Date(q.createdAt).toLocaleString("en-CA")}</dd></div>
                </dl>
                <div>
                  <p className="font-semibold text-charcoal">Additional details</p>
                  <p className="mt-1 whitespace-pre-wrap text-stone">{q.additionalDetails || "None provided."}</p>
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
