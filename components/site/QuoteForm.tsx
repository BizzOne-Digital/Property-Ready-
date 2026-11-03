"use client";

import { useId, useRef, useState } from "react";
import { ArrowRight, Check, LoaderCircle } from "lucide-react";
import { cleaningTypes, business } from "@/lib/site";
import { quoteSchema } from "@/lib/validation";

type Errors = Partial<Record<string, string>>;
type State = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; message: string };

const todayLocal = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

export function QuoteForm({ defaultType = "" }: { defaultType?: string }) {
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<State>({ kind: "idle" });
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const uid = useId();
  const id = (n: string) => `${uid}-${n}`;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const parsed = quoteSchema.safeParse(data);
    if (!parsed.success) {
      const next: Errors = {};
      for (const i of parsed.error.issues) next[String(i.path[0])] ??= i.message;
      setErrors(next);
      const first = formRef.current?.querySelector<HTMLElement>(`[name="${Object.keys(next)[0]}"]`);
      first?.focus();
      return;
    }
    setErrors({});
    setState({ kind: "sending" });
    try {
      const res = await fetch("/api/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; fields?: Errors };
      if (res.ok && body.ok) {
        setState({ kind: "sent" });
        formRef.current?.reset();
      } else {
        if (body.fields) setErrors(body.fields);
        setState({ kind: "error", message: body.error ?? "We couldn't send your request. Please try again." });
      }
    } catch {
      setState({ kind: "error", message: "You appear to be offline. Please check your connection and try again." });
    }
    requestAnimationFrame(() => statusRef.current?.focus());
  }

  if (state.kind === "sent") {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="flex min-h-[30rem] flex-col justify-center outline-none">
        <span className="grid h-14 w-14 place-items-center rounded-full border border-gold text-gold-ink">
          <Check className="h-6 w-6" aria-hidden="true" />
        </span>
        <h3 className="mt-8 text-display-sm text-navy">Thank you. Your request is with us.</h3>
        <p className="mt-4 max-w-md leading-relaxed text-stone">
          A member of our team will review the details and contact you to prepare your tailored quote. If your cleaning is time-sensitive, call us at{" "}
          <a className="link-rule text-navy" href={business.phoneHref}>{business.phoneDisplay}</a>.
        </p>
        <button type="button" onClick={() => setState({ kind: "idle" })} className="btn btn-ghost mt-10 self-start">
          Send another request
        </button>
      </div>
    );
  }

  const field = (name: string) => ({
    id: id(name),
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? id(`${name}-err`) : undefined,
  });
  const err = (name: string) => errors[name] && <p id={id(`${name}-err`)} className="field-error">{errors[name]}</p>;

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-x-8 gap-y-8 sm:grid-cols-2" aria-label="Free quote request">
      <div>
        <label htmlFor={id("name")} className="field-label">Full name</label>
        <input {...field("name")} className="field" autoComplete="name" required maxLength={100} />
        {err("name")}
      </div>
      <div>
        <label htmlFor={id("phone")} className="field-label">Phone number</label>
        <input {...field("phone")} className="field" type="tel" autoComplete="tel" inputMode="tel" required maxLength={25} />
        {err("phone")}
      </div>
      <div>
        <label htmlFor={id("email")} className="field-label">Email address</label>
        <input {...field("email")} className="field" type="email" autoComplete="email" required maxLength={254} />
        {err("email")}
      </div>
      <div>
        <label htmlFor={id("propertyLocation")} className="field-label">Property location</label>
        <input {...field("propertyLocation")} className="field" autoComplete="address-level2" placeholder="e.g. Mississauga, Erin Mills" required maxLength={160} />
        {err("propertyLocation")}
      </div>
      <div>
        <label htmlFor={id("cleaningType")} className="field-label">Type of cleaning</label>
        <select {...field("cleaningType")} className="field" defaultValue={defaultType} required>
          <option value="" disabled>Select a service</option>
          {cleaningTypes.map((t) => <option key={t}>{t}</option>)}
        </select>
        {err("cleaningType")}
      </div>
      <div>
        <label htmlFor={id("preferredDate")} className="field-label">Preferred date</label>
        <input {...field("preferredDate")} className="field" type="date" min={todayLocal()} required />
        {err("preferredDate")}
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={id("additionalDetails")} className="field-label">
          Additional details <span className="font-normal tracking-normal normal-case text-stone">(optional)</span>
        </label>
        <textarea {...field("additionalDetails")} className="field" rows={4} maxLength={2000} placeholder="Size of the property, number of rooms, areas needing extra attention, access notes…" />
        {err("additionalDetails")}
      </div>

      {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={id("website")}>Website</label>
        <input id={id("website")} name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-col gap-5 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-sm text-xs leading-relaxed text-stone">
          Your details are used only to prepare and discuss your quote. See our <a href="/privacy" className="underline underline-offset-2">Privacy Policy</a>.
        </p>
        <button type="submit" className="btn btn-navy min-w-64" disabled={state.kind === "sending"} aria-busy={state.kind === "sending"}>
          {state.kind === "sending" ? (
            <>
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> Sending…
            </>
          ) : (
            <>
              Request My Free Quote <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </button>
      </div>
      <div ref={statusRef} tabIndex={-1} aria-live="polite" className="outline-none sm:col-span-2">
        {state.kind === "error" && <p role="alert" className="border-l-2 border-[#a3361f] bg-[#a3361f]/5 px-4 py-3 text-sm text-[#7d2816]">{state.message}</p>}
      </div>
    </form>
  );
}
