import Image from "next/image";
import Link from "next/link";
import { logo } from "@/lib/site";

/** The business's badge logo. Its JPEG has a white ground, so it sits in a white circle with a fine gold ring. */
export function Monogram({ className = "h-11 w-11", priority = false }: { className?: string; priority?: boolean }) {
  return (
    <span className={`relative block shrink-0 overflow-hidden rounded-full bg-white ring-1 ring-gold/60 ${className}`} aria-hidden="true">
      <Image src={logo} alt="" fill sizes="96px" priority={priority} className="scale-[1.06] object-cover" />
    </span>
  );
}

export function Wordmark({ tone = "light" }: { tone?: "light" | "dark" }) {
  const sub = tone === "light" ? "text-ivory/60" : "text-stone";
  return (
    <Link href="/" className="group flex items-center gap-3" aria-label="Property Ready Seal Co., home">
      <Monogram priority className="h-12 w-12 transition-transform duration-700 group-hover:rotate-[8deg] md:h-14 md:w-14" />
      <span className="leading-none">
        <span className="block font-display text-[1.35rem] font-medium tracking-[0.01em]">Property Ready</span>
        <span className={`mt-1 block text-[0.6rem] font-semibold uppercase tracking-[0.34em] ${sub}`}>Seal Co. · Mississauga</span>
      </span>
    </Link>
  );
}

/** Rotating text seal used as the brand's signature device. Decorative only. */
export function Seal({ className = "relative h-32 w-32" }: { className?: string }) {
  const text = "PROPERTY READY · SEAL CO. · BEYOND CLEAN · ";
  return (
    <div className={className} aria-hidden="true">
      <svg viewBox="0 0 120 120" className="seal-ring absolute inset-0 h-full w-full">
        <defs>
          <path id="seal-path" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0" />
        </defs>
        <text fontSize="8.6" letterSpacing="3.1" fill="currentColor" fontFamily="var(--font-manrope), sans-serif" fontWeight="600">
          <textPath href="#seal-path">{text}</textPath>
        </text>
      </svg>
      <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full">
        <circle cx="60" cy="60" r="33" fill="none" stroke="var(--color-gold)" strokeWidth=".7" />
        <text x="60" y="68" textAnchor="middle" fontFamily="var(--font-cormorant), Georgia, serif" fontSize="25" fontStyle="italic" fill="var(--color-gold)">
          PRS
        </text>
      </svg>
    </div>
  );
}
