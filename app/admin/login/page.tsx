import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/AuthForms";
import { Monogram } from "@/components/site/Brand";
import { AmbientNavy } from "@/components/site/Sections";
import { adminFromToken, SESSION_COOKIE } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default async function LoginPage() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (token && (await adminFromToken(token).catch(() => null))) redirect("/admin");
  return (
    <main className="grain relative isolate grid min-h-screen place-items-center overflow-hidden bg-navy px-4 py-12">
      <AmbientNavy />
      <div className="relative w-full max-w-sm bg-white p-8 shadow-2xl">
        <div className="mb-8 flex items-center gap-3 text-navy">
          <Monogram className="h-11 w-11" />
          <div>
            <p className="font-display text-xl">Property Ready Seal Co.</p>
            <p className="text-[10px] tracking-[0.24em] uppercase text-stone">Administration</p>
          </div>
        </div>
        <h1 className="mb-6 font-display text-3xl text-navy">Sign in</h1>
        <LoginForm />
      </div>
    </main>
  );
}
