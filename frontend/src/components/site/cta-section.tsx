import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import type { ContactInformation } from "@/lib/types";

export function CtaSection({
  title = "Start Your Journey Towards a Career in Caregiving.",
  description = "Speak with our team about courses, practical training and the pathway that is right for you.",
  primaryLabel = "Explore Courses",
  primaryHref = "/courses",
  secondaryLabel = "Contact Our Institute",
  secondaryHref = "/contact",
  contact,
}: {
  title?: string;
  description?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  contact?: ContactInformation | null;
}) {
  return (
    <section className="container-page py-14 sm:py-20">
      <div className="relative overflow-hidden rounded-[var(--radius-2xl)] bg-ink px-6 py-14 sm:px-12 sm:py-16 lg:px-16">
        <div
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-primary/35 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-secondary/20 blur-3xl"
          aria-hidden
        />
        <div className="grid-overlay pointer-events-none absolute inset-0 opacity-[0.07]" aria-hidden />
        <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="eyebrow text-accent-strong">Take the next step</span>
            <h2 className="display-2 mt-4 text-white">{title}</h2>
            <p className="mt-4 max-w-xl text-[0.98rem] leading-relaxed text-white/75">{description}</p>
            {contact?.phone ? (
              <a
                href={`tel:${contact.phone.replace(/\s+/g, "")}`}
                className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-white/80 transition hover:text-accent-strong"
              >
                <Phone size={15} /> {contact.phone}
              </a>
            ) : null}
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row lg:flex-col xl:flex-row">
            <Link href={primaryHref} className="btn btn-on-dark btn-lg">
              {primaryLabel} <ArrowRight size={17} />
            </Link>
            <Link href={secondaryHref} className="btn btn-outline-light btn-lg">
              {secondaryLabel}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
