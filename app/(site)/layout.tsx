import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { Splash } from "@/components/site/Splash";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Splash />
      <a href="#main" className="sr-only z-[60] bg-gold px-4 py-3 text-navy focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
