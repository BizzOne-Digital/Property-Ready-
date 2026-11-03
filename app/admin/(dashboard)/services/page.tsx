import { ServiceManager } from "@/components/admin/Managers";
import { PageHeader } from "@/components/admin/PageHeader";
import { adminServices } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/auth";
import { uploadMaxBytes } from "@/lib/env";

export default async function ServicesAdmin() {
  await requireAdminPage();
  const items = await adminServices();
  return (
    <>
      <PageHeader title="Services" description="Adjust the short description, photograph, visibility and order of each service. Service names, pages and layouts are managed by the website developer." />
      <ServiceManager initial={items} maxUploadBytes={uploadMaxBytes()} />
    </>
  );
}
