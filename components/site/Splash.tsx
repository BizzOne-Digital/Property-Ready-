import Image from "next/image";
import { logo } from "@/lib/site";

/**
 * First-visit splash, rendered on the server so it covers the page from the first paint.
 * The inline script decides synchronously, before paint:
 * - already seen this session, or reduced motion preferred -> splash hidden immediately
 * - otherwise -> page entrance animations wait (data-splash="on") until the curtain opens
 * Pure CSS choreography; no client bundle.
 */
const decide = `(() => {
  var d = document.documentElement, k = "prs-splash";
  try {
    if (sessionStorage.getItem(k) || matchMedia("(prefers-reduced-motion: reduce)").matches) { d.dataset.splash = "off"; return; }
    sessionStorage.setItem(k, "1");
  } catch (e) {}
  d.dataset.splash = "on";
  setTimeout(function () { d.dataset.splash = "done"; }, 2300);
})();`;

const letters = "PROPERTY READY SEAL CO.".split("");

export function Splash() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: decide }} />
      <div className="splash" aria-hidden="true">
        <div className="splash-panel splash-panel-top" />
        <div className="splash-panel splash-panel-bottom" />
        <div className="splash-content">
          <div className="splash-mark">
            <svg viewBox="0 0 200 200" className="splash-ring">
              <circle cx="100" cy="100" r="96" />
              <circle cx="100" cy="100" r="88" className="splash-ring-inner" />
            </svg>
            <span className="splash-logo">
              <Image src={logo} alt="" fill sizes="160px" priority className="object-cover" />
            </span>
            <span className="splash-glint" />
          </div>
          <p className="splash-word">
            {letters.map((ch, i) => (
              <span key={i} style={{ animationDelay: `${700 + i * 28}ms` }}>{ch === " " ? " " : ch}</span>
            ))}
          </p>
          <span className="splash-rule" />
          <p className="splash-tag">Beyond Clean · Mississauga</p>
        </div>
      </div>
    </>
  );
}
