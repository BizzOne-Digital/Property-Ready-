import { GalleryManager } from "@/components/admin/Managers";
import { PageHeader } from "@/components/admin/PageHeader";
import { listForAdmin } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/auth";
import { uploadMaxBytes } from "@/lib/env";
import { services } from "@/lib/site";
import { GalleryItem } from "@/models/GalleryItem";

export default async function GalleryAdmin() {
  await requireAdminPage();
  const items = await listForAdmin(GalleryItem);
  return (
    <>
      <PageHeader title="Gallery" description="Before-and-after photographs from real cleanings. Entries stay as drafts until you publish them. Only upload genuine photos of your own work." />
      <GalleryManager initial={items} services={services.map((s) => ({ value: s.slug, label: s.title }))} maxUploadBytes={uploadMaxBytes()} />
    </>
  );
}
