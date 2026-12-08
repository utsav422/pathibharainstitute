import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { RichContent } from "@/components/site/rich-content";
import { serverGet } from "@/lib/server-api";
import type { ContactInformation } from "@/lib/types";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Terms and conditions for using the Pathibhara Institute of Training and Skills website and submitting inquiries.",
  alternates: { canonical: "/terms" },
};

const content = `
<p>By using this website, you agree to these terms. If you do not agree, please do not use the website.</p>

<h2>About this website</h2>
<p>This website is operated by Pathibhara Institute of Training and Skills, located in Damak-6, Jhapa, Nepal. It provides information about our training programmes, services, notices and activities.</p>

<h2>Information accuracy</h2>
<p>We aim to keep information accurate and current. However, course details, schedules, fees, intakes and service availability may change. Information on this website is for general guidance and should be confirmed directly with the institute before you rely on it or make any payment.</p>

<h2>Accreditation and affiliations</h2>
<p>Any accreditation, affiliation or recognition mentioned on this website is described as provided by the institute. Accreditation status may be subject to administrative verification, renewal or change. Please confirm the current status directly with the institute and the relevant authority before enrolment.</p>

<h2>Inquiries and applications</h2>
<p>Submitting an inquiry or application form does not create a contract, guarantee admission, or reserve a place. Admission is subject to eligibility, availability, document verification and the institute's admission process.</p>

<h2>Acceptable use</h2>
<ul>
  <li>Do not submit false, misleading or unlawful information.</li>
  <li>Do not attempt to disrupt, probe or gain unauthorised access to the website or its systems.</li>
  <li>Do not copy or reuse website content for commercial purposes without permission.</li>
</ul>

<h2>Intellectual property</h2>
<p>Unless otherwise stated, the content, design and branding on this website belong to the institute and may not be reproduced without written permission. Third-party images and logos remain the property of their respective owners.</p>

<h2>External links</h2>
<p>This website may link to third-party websites. We are not responsible for their content, availability or practices.</p>

<h2>Limitation of liability</h2>
<p>To the extent permitted by law, the institute is not liable for losses arising from reliance on general website information or from interruptions, errors or technical issues affecting the website.</p>

<h2>Governing law</h2>
<p>These terms are governed by the laws of Nepal. Any dispute is subject to the jurisdiction of the appropriate courts in Nepal.</p>

<h2>Changes to these terms</h2>
<p>We may update these terms from time to time. Continued use of the website means you accept the updated terms.</p>
`;

export default async function TermsPage() {
  const contact = await serverGet<ContactInformation>("/contact");
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Terms of Use"
        description="The conditions that apply when you use this website and submit inquiries."
        breadcrumb={[{ label: "Terms" }]}
      />
      <section className="section bg-canvas">
        <div className="container-page max-w-3xl">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">Last updated: December 2026</p>
          <div className="mt-6 rounded-[var(--radius-xl)] border border-line bg-surface p-6 sm:p-9">
            <RichContent html={content} className="prose-article" />
            {contact?.phone ? (
              <p className="mt-8 text-sm text-muted">
                Questions? Call{" "}
                <a href={`tel:${contact.phone.replace(/\s+/g, "")}`} className="font-medium text-primary hover:underline">
                  {contact.phone}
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
