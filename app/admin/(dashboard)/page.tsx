import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { adminServices, listQuotes, quoteCounts } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/auth";
import { GalleryItem } from "@/models/GalleryItem";

export default async function Overview() {
  const admin = await requireAdminPage();
  const [counts, recent, services, galleryCount] = await Promise.all([quoteCounts(), listQuotes({ page: 1 }), adminServices(), GalleryItem.countDocuments()]);
  const stats = [
    { label: "Total enquiries", value: counts.total, href: "/admin/quotes?status=" },
    { label: "New", value: counts.byStatus.New ?? 0, href: "/admin/quotes?status=New", highlight: (counts.byStatus.New ?? 0) > 0 },
    { label: "In progress", value: counts.byStatus["In Progress"] ?? 0, href: "/admin/quotes?status=In%20Progress" },
    { label: "Gallery items", value: galleryCount, href: "/admin/gallery" },
    { label: "Published services", value: services.filter((s) => s.visible).length, href: "/admin/services" },
  ];
  return (
    <>
      <PageHeader title="Overview" description={`Welcome back, ${admin.name}. Here's what needs your attention.`} />
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className={`border bg-white p-5 transition-colors hover:border-navy ${s.highlight ? "border-gold" : "border-line"}`}>
            <dt className="text-xs font-semibold tracking-[0.08em] uppercase text-stone">{s.label}</dt>
            <dd className="mt-3 font-display text-5xl leading-none text-navy tabular-nums">{s.value}</dd>
          </Link>
        ))}
      </dl>
      <section className="mt-10 border border-line bg-white">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-2xl text-navy">Recent quote requests</h2>
          <Link href="/admin/quotes" className="inline-flex items-center gap-1 text-sm font-medium text-navy hover:underline">View all <ArrowRight className="h-4 w-4" /></Link>
        </div>
        {recent.rows.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-stone">No quote requests yet. New enquiries from the website will appear here.</p>
        ) : (
          <ul className="divide-y divide-line">
            {recent.rows.slice(0, 6).map((q) => (
              <li key={q.id}>
                <Link href={`/admin/quotes?q=${encodeURIComponent(q.email)}`} className="flex flex-wrap items-center gap-x-6 gap-y-1 px-5 py-4 hover:bg-ivory/50">
                  <span className="min-w-40 font-medium text-navy">{q.name}</span>
                  <span className="text-sm text-stone">{q.cleaningType}</span>
                  <span className="text-sm text-stone">{q.propertyLocation}</span>
                  <span className={`ml-auto px-2 py-1 text-[11px] font-semibold uppercase ${q.status === "New" ? "bg-gold/20 text-gold-ink" : "bg-ivory text-stone"}`}>{q.status}</span>
                  <time className="text-xs text-stone" dateTime={q.createdAt}>{new Date(q.createdAt).toLocaleDateString("en-CA", { month: "short", day: "numeric" })}</time>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
