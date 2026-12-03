import "server-only";
import { siteUrl } from "./site";

/**
 * Optional new-enquiry alert. Works only when NOTIFY_WEBHOOK_URL is set (e.g. a Zapier/Make/GHL inbound
 * webhook that emails the team). The form never depends on it, and no customer details are sent: only
 * the enquiry id and service, so the team opens the dashboard for the rest.
 */
export async function notifyNewQuote(id: string, cleaningType: string) {
  const url = process.env.NOTIFY_WEBHOOK_URL;
  if (!url) return;
  await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event: "quote.created", id, cleaningType, dashboard: `${siteUrl}/admin/quotes` }),
    signal: AbortSignal.timeout(4000),
  });
}
