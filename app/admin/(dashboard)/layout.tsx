import type { Metadata } from "next";
import { Sidebar } from "@/components/admin/Sidebar";
import { Toaster } from "@/components/admin/ui";
import { quoteCounts } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdminPage();
  const counts = await quoteCounts().catch(() => ({ byStatus: {} as Record<string, number> }));
  return (
    <div className="min-h-screen bg-[#f7f6f3] lg:flex">
      <Sidebar name={admin.email} newCount={counts.byStatus.New ?? 0} />
      <main id="main" className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-12 lg:py-12">{children}</main>
      <Toaster />
    </div>
  );
}
