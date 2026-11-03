import Link from "next/link";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { QuotesTable } from "@/components/admin/QuotesTable";
import { inputCls } from "@/components/admin/ui";
import { listQuotes } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/auth";

const FILTERS = [["", "Active"], ["New", "New"], ["Contacted", "Contacted"], ["In Progress", "In progress"], ["Completed", "Completed"], ["Archived", "Archived"]] as const;

export default async function QuotesPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireAdminPage();
  const sp = await searchParams;
  const status = sp.status ?? "";
  const q = sp.q ?? "";
  const { rows, total, page, pages } = await listQuotes({ status, q, page: Number(sp.page) || 1 });
  const href = (over: Record<string, string | number>) => `/admin/quotes?${new URLSearchParams({ status, q, page: "1", ...Object.fromEntries(Object.entries(over).map(([k, v]) => [k, String(v)])) })}`;

  return (
    <>
      <PageHeader title="Quote Requests" description="Enquiries submitted through the website quote form. Customer details are private; handle them with care." />
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Filter by status" className="flex flex-wrap gap-1">
          {FILTERS.map(([value, label]) => (
            <Link key={label} href={href({ status: value })} aria-current={status === value ? "page" : undefined} className={`px-3 py-2 text-sm ${status === value ? "bg-navy text-ivory" : "bg-white text-navy hover:bg-ivory"}`}>{label}</Link>
          ))}
        </nav>
        <form className="flex items-center gap-2" role="search">
          <input type="hidden" name="status" value={status} />
          <label className="relative block">
            <span className="sr-only">Search enquiries</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 mt-0.5 h-4 w-4 -translate-y-1/2 text-stone" aria-hidden="true" />
            <input name="q" defaultValue={q} maxLength={80} placeholder="Name, email, phone, location" className={`${inputCls} !mt-0 w-72 pl-9`} />
          </label>
          <button className="h-10 bg-navy px-4 text-sm font-semibold text-ivory">Search</button>
        </form>
      </div>
      <p className="mb-3 text-xs text-stone">{total} {total === 1 ? "enquiry" : "enquiries"}</p>
      <QuotesTable key={`${status}-${q}-${page}`} rows={rows} />
      {pages > 1 && (
        <nav aria-label="Pagination" className="mt-6 flex items-center justify-between text-sm">
          {page > 1 ? <Link href={href({ page: page - 1 })} className="border border-line bg-white px-4 py-2 hover:border-navy">Previous</Link> : <span />}
          <span className="text-stone">Page {page} of {pages}</span>
          {page < pages ? <Link href={href({ page: page + 1 })} className="border border-line bg-white px-4 py-2 hover:border-navy">Next</Link> : <span />}
        </nav>
      )}
    </>
  );
}
