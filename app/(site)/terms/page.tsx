import { LegalPage } from "@/components/site/Legal";
import { pageMeta } from "@/lib/seo";
import { business } from "@/lib/site";

export const revalidate = 300;
export const metadata = pageMeta({ title: "Terms of Service", description: "Terms that apply to the use of the Property Ready Seal Co. website and quote requests.", path: "/terms" });

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      path="/terms"
      intro="The terms that apply when you use this website."
      sections={[
        { h: "Using this website", p: [`This website is operated by ${business.name}, based in Mississauga, Ontario. By using it, you agree to use it lawfully and not to interfere with its operation or security.`] },
        { h: "Quotes", p: ["Submitting a quote request does not create a booking or a binding agreement. Quotes are prepared based on the information you provide, and the final scope, schedule and price of any cleaning are confirmed directly with you before work begins."] },
        { h: "Website content", p: ["Service descriptions on this website are provided for general information. Photographs on this website are of our own cleaning work."] },
        { h: "External links", p: ["This website links to and embeds third-party services, including WhatsApp, Google Maps and Google Forms. We are not responsible for the content or practices of those services."] },
        { h: "Changes", p: ["We may update these terms from time to time. The current version will always be available on this page."] },
        { h: "Contact", p: [`Questions about these terms can be sent to ${business.email}.`] },
      ]}
    />
  );
}
