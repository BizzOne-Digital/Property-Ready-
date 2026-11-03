import { SiteImagesManager } from "@/components/admin/Managers";
import { PageHeader } from "@/components/admin/PageHeader";
import { adminSiteImages } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/auth";
import { uploadMaxBytes } from "@/lib/env";

export default async function ImagesAdmin() {
  await requireAdminPage();
  const slots = await adminSiteImages();
  const max = uploadMaxBytes();
  return (
    <>
      <PageHeader title="Website Images" description={`Every photograph on the website, grouped by page. Hero backgrounds are shown full width, so landscape photos look best. Use landscape or portrait photos of at least 1600px on the longest side, up to ${Math.round(max / 1048576)} MB.`} />
      <SiteImagesManager initial={slots} maxUploadBytes={max} />
    </>
  );
}
