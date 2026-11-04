"use client";

import { useState } from "react";
import { CollectionManager, type Field } from "./CollectionManager";
import { LocalImageField } from "./LocalImageField";
import { api, toast } from "./ui";

type Item = Record<string, unknown>;
type Opt = { value: string; label: string };

export function GalleryManager({ initial, services, maxUploadBytes }: { initial: Item[]; services: Opt[]; maxUploadBytes: number }) {
  const fields: Field[] = [
    { name: "caption", label: "Caption", type: "text", maxLength: 200, required: true },
    { name: "serviceSlug", label: "Service category", type: "select", options: services, required: true },
    { name: "afterImage", label: "After photograph (or a single before/after collage)", type: "image", folder: "gallery" },
    { name: "beforeImage", label: "Before photograph (optional: adds the drag-to-compare slider)", type: "image", folder: "gallery" },
    { name: "videoUrl", label: "Video link (optional)", type: "url", maxLength: 300, hint: "A YouTube or Vimeo link. Replaces the before/after slider for this entry." },
  ];
  return (
    <CollectionManager
      endpoint="/api/admin/gallery"
      fields={fields}
      titleKey="caption"
      subtitle={(it) => services.find((s) => s.value === it.serviceSlug)?.label ?? ""}
      toggleKey="published"
      toggleLabels={["Published", "Draft"]}
      initial={initial}
      newDefaults={{ caption: "", serviceSlug: services[0]?.value ?? "", beforeImage: "", afterImage: "", videoUrl: "" }}
      noun="Gallery entry"
      maxUploadBytes={maxUploadBytes}
    />
  );
}

export function TestimonialManager({ initial, services }: { initial: Item[]; services: Opt[] }) {
  const fields: Field[] = [
    { name: "displayName", label: "Display name (as approved by the client)", type: "text", maxLength: 80, required: true, hint: "e.g. “Sarah M.” Only use names clients have agreed to show." },
    { name: "location", label: "Location (optional)", type: "text", maxLength: 80 },
    { name: "serviceSlug", label: "Service (optional)", type: "select", options: services },
    { name: "rating", label: "Star rating", type: "select", required: true, options: [5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: `${"★".repeat(n)}${"☆".repeat(5 - n)}  (${n} of 5)` })) },
    { name: "text", label: "Review text", type: "textarea", maxLength: 1500, required: true, hint: "Paste the client's words exactly. Do not edit their meaning." },
  ];
  return (
    <CollectionManager endpoint="/api/admin/testimonials" fields={fields} titleKey="displayName" subtitle={(it) => `${"★".repeat(Number(it.rating ?? 5))} · ${String(it.text ?? "").slice(0, 80)}`} toggleKey="approved" toggleLabels={["Approved", "Pending"]} initial={initial.map((it) => ({ ...it, rating: String(it.rating ?? 5) }))} newDefaults={{ displayName: "", location: "", serviceSlug: "", rating: "5", text: "" }} noun="Testimonial" />
  );
}

export function FaqManager({ initial }: { initial: Item[] }) {
  const fields: Field[] = [
    { name: "question", label: "Question", type: "text", maxLength: 240, required: true },
    { name: "answer", label: "Answer", type: "textarea", maxLength: 2000, required: true },
  ];
  return <CollectionManager endpoint="/api/admin/faqs" fields={fields} titleKey="question" toggleKey="published" toggleLabels={["Published", "Hidden"]} initial={initial} newDefaults={{ question: "", answer: "" }} noun="FAQ" />;
}

export function ServiceManager({ initial, maxUploadBytes }: { initial: Item[]; maxUploadBytes: number }) {
  const fields: Field[] = [
    { name: "shortDescription", label: "Short description", type: "textarea", maxLength: 400, hint: "Leave empty to use the standard description." },
    { name: "image", label: "Service photograph", type: "image", folder: "pages", fallbackKey: "defaultImage" },
  ];
  return (
    <CollectionManager endpoint="/api/admin/services" idKey="slug" fields={fields} titleKey="title" subtitle={(it) => String(it.shortDescription || it.defaultSummary).slice(0, 90)} toggleKey="visible" toggleLabels={["Visible", "Hidden"]} initial={initial} allowCreate={false} allowDelete={false} noun="Service" maxUploadBytes={maxUploadBytes} />
  );
}

/** Each slot saves immediately on upload/remove so a replacement never silently fails to persist. */
export function SiteImagesManager({ initial, maxUploadBytes }: { initial: { key: string; group: string; label: string; image: string; fallback: string }[]; maxUploadBytes: number }) {
  const [slots, setSlots] = useState(initial);
  async function save(key: string, image: string) {
    const prev = slots;
    setSlots((s) => s.map((x) => (x.key === key ? { ...x, image } : x)));
    const res = await api(`/api/admin/site-images/${encodeURIComponent(key)}`, "PATCH", { image });
    if (!res.ok) {
      setSlots(prev);
      toast("error", `Not saved: ${res.error}`);
    } else toast("success", image ? "Image updated on the website." : "Default image restored.");
  }
  const groups = [...new Set(slots.map((s) => s.group))];
  return (
    <div className="space-y-10">
      {groups.map((g) => (
        <section key={g} aria-labelledby={`grp-${g}`}>
          <h2 id={`grp-${g}`} className="mb-4 font-display text-2xl text-navy">{g}</h2>
          <ul className="grid gap-5 xl:grid-cols-2">
            {slots.filter((s) => s.group === g).map((s) => (
              <li key={s.key} className="border border-line bg-white p-5">
                <LocalImageField label={s.label} value={s.image} fallback={s.fallback} folder="pages" maxBytes={maxUploadBytes} hint="Saves automatically. Remove to restore the default image." onChange={(url) => save(s.key, url ?? "")} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
