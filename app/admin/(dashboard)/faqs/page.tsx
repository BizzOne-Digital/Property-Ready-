import { FaqManager } from "@/components/admin/Managers";
import { PageHeader } from "@/components/admin/PageHeader";
import { listForAdmin } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/auth";
import { FAQ } from "@/models/FAQ";

export default async function FaqAdmin() {
  await requireAdminPage();
  const items = await listForAdmin(FAQ);
  return (
    <>
      <PageHeader title="FAQs" description="Questions shown on the homepage, service pages and the FAQ page. Use the arrows to change their order." />
      <FaqManager initial={items} />
    </>
  );
}
