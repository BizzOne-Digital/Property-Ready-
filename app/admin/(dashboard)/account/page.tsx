import { PasswordForm } from "@/components/admin/AuthForms";
import { PageHeader } from "@/components/admin/PageHeader";
import { requireAdminPage } from "@/lib/auth";

export default async function AccountPage() {
  const admin = await requireAdminPage();
  return (
    <>
      <PageHeader title="Account" description="Manage your sign-in details. Sessions expire automatically after 8 hours." />
      <section className="border border-line bg-white p-6">
        <dl className="mb-8 grid gap-1 text-sm">
          <dt className="text-xs font-semibold tracking-[0.08em] uppercase text-stone">Signed in as</dt>
          <dd className="font-medium text-navy">{admin.email}</dd>
        </dl>
        <h2 className="mb-5 font-display text-2xl text-navy">Change password</h2>
        <PasswordForm />
      </section>
    </>
  );
}
