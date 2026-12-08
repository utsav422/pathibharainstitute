import type { Metadata } from "next";
import { CheckCircle2, Clock, FileText, MessageCircle, PhoneCall, UserCheck } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { InquiryForm } from "@/components/site/inquiry-form";
import { LocationMap } from "@/components/site/location-map";
import { Reveal } from "@/components/ui/reveal";
import { serverGet } from "@/lib/server-api";
import type { ContactInformation } from "@/lib/types";

export const metadata: Metadata = {
  title: "Apply or Inquire",
  description:
    "Apply for caregiver training courses or inquire about services at Pathibhara Institute of Training and Skills, Damak, Jhapa.",
  alternates: { canonical: "/apply" },
};

const steps = [
  {
    icon: MessageCircle,
    title: "Share your interest",
    text: "Fill in the form with your details and the course or service you are interested in.",
  },
  {
    icon: PhoneCall,
    title: "We contact you",
    text: "Our team calls to discuss eligibility, intake dates, fees and any questions you have.",
  },
  {
    icon: UserCheck,
    title: "Complete enrolment",
    text: "Visit the institute, complete the required documents and confirm your place.",
  },
  {
    icon: CheckCircle2,
    title: "Begin training",
    text: "Join orientation and start learning with practical, guided sessions from day one.",
  },
];

export default async function ApplyPage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string; service?: string }>;
}) {
  const params = await searchParams;
  const contact = await serverGet<ContactInformation>("/contact");

  return (
    <>
      <PageHero
        eyebrow="Admissions"
        title="Take the first step towards a caregiving career"
        description="Send us your details and our admissions team will guide you through courses, eligibility, fees and intake dates."
        breadcrumb={[{ label: "Apply" }]}
      />

      <section className="section bg-canvas">
        <div className="container-page grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <Reveal className="rounded-[var(--radius-xl)] border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-white">
                <FileText size={20} />
              </span>
              <div>
                <h2 className="font-display text-xl font-bold text-ink">Application / inquiry form</h2>
                <p className="text-sm text-muted">No payment is required to submit this form.</p>
              </div>
            </div>
            <div className="mt-6">
              <InquiryForm
                source="apply-page"
                defaultCourseId={params.course || ""}
                defaultServiceId={params.service || ""}
              />
            </div>
          </Reveal>

          <div>
            <Reveal>
              <span className="eyebrow">What happens next</span>
              <h2 className="display-2 mt-4">A simple, clear process</h2>
              <p className="lead mt-3">We keep the process straightforward so you can focus on your goals.</p>
            </Reveal>
            <ol className="mt-8 space-y-3">
              {steps.map(({ icon: Icon, title, text }, index) => (
                <Reveal key={title} delay={index * 0.05} as="li">
                  <div className="flex items-start gap-4 rounded-[var(--radius-md)] border border-line bg-surface p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-primary">
                      <Icon size={17} />
                    </span>
                    <div>
                      <p className="font-display text-sm font-semibold text-ink">
                        <span className="mr-1.5 text-primary/60">0{index + 1}.</span>
                        {title}
                      </p>
                      <p className="mt-0.5 text-sm leading-relaxed text-muted">{text}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </ol>

            <div className="mt-6 flex items-start gap-3 rounded-[var(--radius-md)] border border-line bg-accent-soft p-4">
              <Clock size={17} className="mt-0.5 shrink-0 text-primary" />
              <p className="text-sm leading-relaxed text-body">
                Prefer to speak with someone directly?{" "}
                {contact?.phone ? (
                  <a href={`tel:${contact.phone.replace(/\s+/g, "")}`} className="font-semibold text-primary hover:underline">
                    Call {contact.phone}
                  </a>
                ) : (
                  <span className="font-semibold text-primary">Contact the institute</span>
                )}{" "}
                during office hours.
              </p>
            </div>
          </div>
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
