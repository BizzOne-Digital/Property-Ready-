import { TestimonialManager } from "@/components/admin/Managers";
import { PageHeader } from "@/components/admin/PageHeader";
import { listForAdmin } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/auth";
import { services } from "@/lib/site";
import { Testimonial } from "@/models/Testimonial";

export default async function TestimonialsAdmin() {
  await requireAdminPage();
  const items = await listForAdmin(Testimonial);
  return (
    <>
      <PageHeader title="Testimonials" description="Add genuine reviews from real clients, with their permission. Only approved testimonials appear on the website; the section stays hidden until at least one is approved." />
      <TestimonialManager initial={items} services={services.map((s) => ({ value: s.slug, label: s.title }))} />
    </>
  );
}
