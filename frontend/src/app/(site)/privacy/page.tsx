import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { RichContent } from "@/components/site/rich-content";
import { serverGet } from "@/lib/server-api";
import type { ContactInformation } from "@/lib/types";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Pathibhara Institute of Training and Skills collects, uses and protects personal information submitted through this website.",
  alternates: { canonical: "/privacy" },
};

const content = `
<p>Pathibhara Institute of Training and Skills respects your privacy. This policy explains what information we collect through this website, why we collect it, and how we handle it.</p>

<h2>Information we collect</h2>
<p>When you submit an inquiry or application form, we collect the information you provide, such as your name, phone number, email address, course or service of interest and your message. We may also receive basic technical information such as your browser type and the pages you visit.</p>

<h2>How we use your information</h2>
<ul>
  <li>To respond to inquiries and process applications for courses or services.</li>
  <li>To contact you about admissions, schedules, fees and related updates.</li>
  <li>To improve the content, safety and usability of this website.</li>
  <li>To comply with legal and administrative requirements.</li>
</ul>

<h2>Cookies and local storage</h2>
<p>This website uses limited browser storage to remember whether you have dismissed a notice popup, so that it does not repeatedly interrupt your visit. We do not use advertising cookies. Administrators of the website use secure, HttpOnly cookies strictly for authentication.</p>

<h2>Sharing and disclosure</h2>
<p>We do not sell your personal information. Information may be shared with service providers who help us operate the website (for example, hosting and email providers) only to the extent necessary, or where required by law.</p>

<h2>Data retention and security</h2>
<p>We retain inquiry information only as long as needed for the purpose it was collected or as required by applicable rules. We use reasonable technical and organisational measures to protect information, but no method of transmission over the internet is completely secure.</p>

<h2>Your choices</h2>
<p>You may contact us to request access to, correction of, or deletion of the personal information you have submitted, subject to legal obligations.</p>

<h2>Third-party links and embeds</h2>
<p>This website may include links or embedded maps and social media content from third parties. Their privacy practices are governed by their own policies.</p>

<h2>Changes to this policy</h2>
<p>We may update this policy from time to time. The latest version will always be available on this page.</p>

<h2>Contact</h2>
<p>If you have questions about this privacy policy, please contact us using the details on our contact page.</p>
`;

export default async function PrivacyPage() {
  const contact = await serverGet<ContactInformation>("/contact");
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Privacy Policy"
        description="How we handle the information you share with us through this website."
        breadcrumb={[{ label: "Privacy" }]}
      />
      <section className="section bg-canvas">
        <div className="container-page max-w-3xl">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">Last updated: December 2026</p>
          <div className="mt-6 rounded-[var(--radius-xl)] border border-line bg-surface p-6 sm:p-9">
            <RichContent html={content} className="prose-article" />
            {contact?.email ? (
              <p className="mt-8 text-sm text-muted">
                Questions? Email{" "}
                <a href={`mailto:${contact.email}`} className="font-medium text-primary hover:underline">
                  {contact.email}
                </a>
                .
              </p>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}
