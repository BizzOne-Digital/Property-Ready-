"use client";

import { useId, useRef, useState } from "react";
import { ImagePlus, LoaderCircle, RefreshCw, Trash2 } from "lucide-react";
import { CmsImage } from "@/components/site/CmsImage";

export type UploadFolder = "products" | "gallery" | "pages" | "misc";
const ACCEPT = "image/jpeg,image/png,image/webp,image/gif";

/**
 * Admin image picker. Uploads to /api/upload (stored in MongoDB) and reports the saved public URL
 * through onChange. Removal reports null; the parent saves the record, and the server deletes the
 * old binary only after that save succeeds.
 */
export function LocalImageField({
  label,
  value,
  onChange,
  folder,
  fallback,
  hint,
  maxBytes,
}: {
  label: string;
  value: string | null | undefined;
  onChange: (url: string | null) => void;
  folder: UploadFolder;
  fallback?: string;
  hint?: string;
  maxBytes?: number;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function upload(file: File) {
    setError(null);
    setNotice(null);
    if (!ACCEPT.split(",").includes(file.type)) return setError("Please choose a JPEG, PNG, WebP or GIF image.");
    if (maxBytes && file.size > maxBytes) return setError(`This image is ${(file.size / 1048576).toFixed(1)} MB. The limit is ${(maxBytes / 1048576).toFixed(0)} MB.`);
    setBusy(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);
      // No Content-Type header: the browser sets the multipart boundary.
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; url?: string; error?: string };
      if (!res.ok || !body.url) throw new Error(body.error ?? (res.status === 413 ? "That image is too large." : "Upload failed. Please try again."));
      onChange(body.url);
      setNotice("Image uploaded. Remember to save your changes.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed. Please try again.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  const shown = value || fallback;
  return (
    <div>
      <p className="block text-xs font-semibold tracking-[0.08em] uppercase text-navy" id={`${id}-l`}>{label}</p>
      <div className="mt-1.5 flex flex-col gap-4 border border-dashed border-line bg-white p-3 sm:flex-row sm:items-center">
        <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-ivory sm:w-40" data-testid="image-preview">
          {shown ? (
            <CmsImage src={shown} alt={value ? `${label} preview` : `${label} (default image)`} fill sizes="160px" className="object-cover" />
          ) : (
            <div className="grid h-full place-items-center text-stone"><ImagePlus className="h-6 w-6" aria-hidden="true" /></div>
          )}
          {busy && (
            <div className="absolute inset-0 grid place-items-center bg-white/70" role="status">
              <LoaderCircle className="h-6 w-6 animate-spin text-navy" aria-hidden="true" />
              <span className="sr-only">Uploading…</span>
            </div>
          )}
          {!value && fallback && <span className="absolute bottom-1 left-1 bg-navy/80 px-1.5 py-0.5 text-[10px] text-ivory">Default</span>}
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <input ref={input} id={id} type="file" accept={ACCEPT} className="sr-only" aria-labelledby={`${id}-l`} aria-describedby={`${id}-msg`} onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} disabled={busy} />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => input.current?.click()} disabled={busy} className="inline-flex h-9 items-center gap-2 border border-line px-3 text-sm text-navy hover:border-navy disabled:opacity-60">
              {value ? <RefreshCw className="h-4 w-4" aria-hidden="true" /> : <ImagePlus className="h-4 w-4" aria-hidden="true" />}
              {busy ? "Uploading…" : value ? "Replace" : "Upload image"}
            </button>
            {value && (
              <button type="button" onClick={() => { onChange(null); setNotice("Image removed. Save to apply."); }} disabled={busy} className="inline-flex h-9 items-center gap-2 border border-line px-3 text-sm text-[#a3361f] hover:border-[#a3361f]">
                <Trash2 className="h-4 w-4" aria-hidden="true" /> Remove
              </button>
            )}
          </div>
          <div id={`${id}-msg`} aria-live="polite" className="text-xs">
            {error ? <p role="alert" className="text-[#a3361f]">{error}</p> : notice ? <p className="text-emerald-700">{notice}</p> : <p className="text-stone">{hint ?? "JPEG, PNG, WebP or GIF."}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
