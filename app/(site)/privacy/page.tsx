import { LegalPage } from "@/components/site/Legal";
import { pageMeta } from "@/lib/seo";
import { business } from "@/lib/site";

export const revalidate = 300;
export const metadata = pageMeta({ title: "Privacy Policy", description: "How Property Ready Seal Co. collects, uses and protects the information you share when requesting a cleaning quote.", path: "/privacy" });

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      path="/privacy"
      intro="How we handle the information you share with us."
      sections={[
        { h: "Information we collect", p: ["When you request a quote, we collect the details you provide: your name, phone number, email address, property location, the type of cleaning requested, your preferred date and any additional details you choose to include.", "If you contact us by phone, WhatsApp or email, we receive the information contained in that communication. Our booking form is provided by Google Forms and is subject to Google's privacy policy."] },
        { h: "How we use it", p: ["We use your information only to respond to your enquiry, prepare your quote, schedule and deliver your cleaning, and communicate with you about our services. We do not sell your personal information."] },
        { h: "How we protect it", p: ["Quote requests are stored in a secured database that is accessible only to authorised members of our team through a protected administration system. We retain enquiries only for as long as needed to provide our services and meet our obligations."] },
        { h: "Third-party services", p: ["This website embeds Google Maps and Google Forms. These services may set their own cookies or collect usage information in accordance with their own policies."] },
        { h: "Your choices", p: [`You may ask us to access, correct or delete the personal information we hold about you by emailing ${business.email}.`] },
        { h: "Contact", p: [`Questions about this policy can be sent to ${business.email} or by calling ${business.phoneDisplay}.`] },
      ]}
    />
  );
}
