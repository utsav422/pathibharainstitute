import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { InquiryForm } from "@/components/site/inquiry-form";
import { LocationMap } from "@/components/site/location-map";
import { Reveal } from "@/components/ui/reveal";
import { serverGet } from "@/lib/server-api";
import type { ContactInformation } from "@/lib/types";

export const metadata: Metadata = {
  title: "Contact the Institute",
  description:
    "Contact Pathibhara Institute of Training and Skills in Damak-6, Jhapa, Nepal. Call, email or send an inquiry about courses and services.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const contact = await serverGet<ContactInformation>("/contact");

  const details = [
    {
      icon: MapPin,
      label: "Visit us",
      value: contact?.address || "Thana Road, Damak-6, Jhapa, Nepal",
    },
    {
      icon: Phone,
      label: "Call us",
      value: contact?.phone || "+977 9709162274",
      href: contact?.phone ? `tel:${contact.phone.replace(/\s+/g, "")}` : undefined,
      secondary: contact?.telephone || contact?.alt_phone || undefined,
    },
    {
      icon: Mail,
      label: "Email us",
      value: contact?.email || "info@pathibharainstitute.org.np",
      href: contact?.email ? `mailto:${contact.email}` : undefined,
    },
    {
      icon: Clock,
      label: "Office hours",
      value: contact?.office_hours || "Sunday – Friday, 9:00 AM – 5:00 PM",
    },
  ];

  return (
    <>
      <PageHero
        eyebrow="Get in touch"
        title="We would be glad to hear from you"
        description="Ask about courses, admissions, services or a visit to the institute. Our team will respond as soon as possible."
        breadcrumb={[{ label: "Contact" }]}
      />

      <section className="section bg-canvas">
        <div className="container-page grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
          <div>
            <Reveal>
              <span className="eyebrow">Contact details</span>
              <h2 className="display-2 mt-4">Talk to our team</h2>
              <p className="lead mt-3">
                Whether you are choosing a course, seeking care support or planning a visit, we are here to help.
              </p>
            </Reveal>

            <div className="mt-8 space-y-3">
              {details.map(({ icon: Icon, label, value, href, secondary }, index) => (
                <Reveal key={label} delay={index * 0.05}>
                  <div className="flex items-start gap-4 rounded-[var(--radius-md)] border border-line bg-surface p-4 sm:p-5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-xs)] bg-accent-soft text-primary">
                      <Icon size={18} />
                    </span>
                    <div>
                      <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted">{label}</p>
                      {href ? (
                        <a href={href} className="text-sm font-medium text-ink hover:text-primary">
                          {value}
                        </a>
                      ) : (
                        <p className="text-sm font-medium text-ink">{value}</p>
                      )}
                      {secondary ? <p className="mt-0.5 text-xs text-muted">{secondary}</p> : null}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {contact?.facebook_url ? (
                <a href={contact.facebook_url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                  Facebook
                </a>
              ) : null}
              {contact?.instagram_url ? (
                <a href={contact.instagram_url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                  Instagram
                </a>
              ) : null}
              {contact?.youtube_url ? (
                <a href={contact.youtube_url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                  YouTube
                </a>
              ) : null}
              {contact?.linkedin_url ? (
                <a href={contact.linkedin_url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                  LinkedIn
                </a>
              ) : null}
            </div>
          </div>

          <Reveal delay={0.1} className="rounded-[var(--radius-xl)] border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-white">
                <MessageCircle size={20} />
              </span>
              <div>
                <h2 className="font-display text-xl font-bold text-ink">Send an inquiry</h2>
                <p className="text-sm text-muted">We usually respond within one working day.</p>
              </div>
            </div>
            <div className="mt-6">
              <InquiryForm source="contact-page" />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="pb-16">
        <div className="container-page">
          <LocationMap />
        </div>
      </section>
    </>
  );
}
