import Link from "next/link";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { AmbientNavy } from "@/components/site/Sections";

export default function NotFound() {
  return (
    <>
    <Header />
    <main id="main">
    <section className="grain relative isolate flex min-h-[80svh] items-center overflow-hidden bg-navy pt-40 pb-24 text-ivory">
      <AmbientNavy />
      <div className="shell relative">
        <p className="eyebrow text-gold">Error 404</p>
        <h1 className="mt-6 max-w-3xl text-display-lg">This page has been <em className="text-gold">tidied away.</em></h1>
        <p className="mt-6 max-w-lg text-lead text-ivory/70">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link href="/" className="btn btn-gold">Return Home</Link>
          <Link href="/contact" className="btn btn-ghost-light">Contact Us</Link>
        </div>
      </div>
    </section>
    </main>
    <Footer />
    </>
  );
}
