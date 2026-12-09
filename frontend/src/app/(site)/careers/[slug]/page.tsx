import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  Banknote,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Clock3,
  MapPin,
  Phone,
  Sparkles,
  Users,
} from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { RichContent } from "@/components/site/rich-content";
import { CareerApplicationForm } from "@/components/site/career-application-form";
import { CareerCard } from "@/components/site/career-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { serverGet } from "@/lib/server-api";
import { formatDate } from "@/lib/utils";
import type { CareerOpeningDetail, CareerOpeningListItem, ContactInformation, Paginated } from "@/lib/types";

type Params = { slug: string };

async function getCareer(slug: string) {
  return serverGet<CareerOpeningDetail>(`/careers/${slug}`);
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const career = await getCareer(slug);
  if (!career) return { title: "Career not found" };
  const description = career.seo_description || career.short_description || undefined;
  return {
    title: career.seo_title || career.title,
    description,
    alternates: { canonical: `/careers/${career.slug}` },
    openGraph: {
      title: career.title,
      description,
      images: career.cover_image ? [{ url: career.cover_image }] : undefined,
    },
  };
}

function DetailSection({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Briefcase;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-line pt-8">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-xs)] bg-accent-soft text-primary">
          <Icon size={17} />
        </span>
        <h2 className="font-display text-xl font-bold text-ink">{title}</h2>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Checklist({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <li
          key={item}
          className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-line bg-surface p-4 text-sm text-body"
        >
          <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-primary" />
          {item}
        </li>
      ))}
    </ul>
  );
}

export default async function CareerDetailPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const career = await getCareer(slug);
  if (!career) notFound();

  const [related, contact] = await Promise.all([
    serverGet<Paginated<CareerOpeningListItem>>("/careers?page_size=4"),
    serverGet<ContactInformation>("/contact"),
  ]);

  const relatedCareers = (related?.items ?? []).filter((item) => item.id !== career.id).slice(0, 3);
  const quickFacts = [
    { label: "Department", value: career.department, icon: Briefcase },
    { label: "Location", value: career.location, icon: MapPin },
    { label: "Employment type", value: career.employment_type, icon: Clock3 },
    { label: "Experience", value: career.experience_level, icon: Users },
    { label: "Salary", value: career.salary_range, icon: Banknote },
    { label: "Vacancies", value: String(career.vacancies), icon: Users },
  ].filter((item) => Boolean(item.value));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: career.title,
    description: career.description || career.short_description || undefined,
    datePosted: career.created_at,
    validThrough: career.application_deadline || undefined,
    employmentType: career.employment_type?.toUpperCase().replace(/[^A-Z]/g, "_"),
    hiringOrganization: {
      "@type": "Organization",
      name: "Pathibhara Institute of Training and Skills",
      sameAs: process.env.NEXT_PUBLIC_SITE_URL || "https://pathibharainstitute.org.np",
    },
    jobLocation: career.location
      ? {
          "@type": "Place",
          address: {
            "@type": "PostalAddress",
            addressLocality: career.location,
            addressCountry: "NP",
          },
        }
      : undefined,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero
        eyebrow={career.department || "Career opportunity"}
        title={career.title}
        description={career.short_description || ""}
        image={career.cover_image}
        breadcrumb={[{ label: "Careers", href: "/careers" }, { label: career.title }]}
      >
        <div className="flex flex-wrap items-center gap-2">
          {career.is_featured ? (
            <Badge className="!bg-warm !text-primary-dark">
              <Sparkles size={11} /> Featured role
            </Badge>
          ) : null}
          {career.location ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/8 px-3 py-1.5 text-xs text-white/80">
              <MapPin size={13} /> {career.location}
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/8 px-3 py-1.5 text-xs text-white/80">
            <Clock3 size={13} /> {career.employment_type}
          </span>
          {career.vacancies > 1 ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/8 px-3 py-1.5 text-xs text-white/80">
              <Users size={13} /> {career.vacancies} positions
            </span>
          ) : null}
          {career.application_deadline ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/8 px-3 py-1.5 text-xs text-white/80">
              <CalendarClock size={13} /> Closes {formatDate(career.application_deadline)}
            </span>
          ) : null}
        </div>
      </PageHero>

      <div className="container-page grid gap-10 py-12 lg:grid-cols-[1fr_360px] lg:gap-14 lg:py-16">
        <div className="min-w-0 space-y-9">
          {career.description ? (
            <section>
              <RichContent html={career.description} />
            </section>
          ) : null}

          {career.responsibilities?.length ? (
            <DetailSection icon={CheckCircle2} title="Responsibilities">
              <Checklist items={career.responsibilities} />
            </DetailSection>
          ) : null}

          {career.requirements?.length ? (
            <DetailSection icon={Users} title="Requirements">
              <Checklist items={career.requirements} />
            </DetailSection>
          ) : null}

          {career.benefits?.length ? (
            <DetailSection icon={Sparkles} title="What we offer">
              <Checklist items={career.benefits} />
            </DetailSection>
          ) : null}

          <div id="apply" className="scroll-mt-[calc(var(--nav-height)+1.5rem)] rounded-[var(--radius-lg)] border border-line bg-surface p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-ink">Apply for this role</h2>
            <p className="mt-1 text-sm text-muted">
              Submit your details and attach your resume. Our team will contact shortlisted candidates directly.
            </p>
            <div className="mt-6">
              <CareerApplicationForm careerId={career.id} careerTitle={career.title} />
            </div>
          </div>
        </div>

        <aside className="lg:sticky lg:top-[calc(var(--nav-height)+1.5rem)] lg:self-start">
          <div className="card overflow-hidden">
            <div className="bg-ink p-5">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-accent-strong">Role at a glance</p>
              <p className="mt-1 font-display text-lg font-bold text-white">Position details</p>
            </div>
            <div className="space-y-4 p-5">
              {quickFacts.map(({ label, value, icon: Icon }) => (
                <div key={label} className="flex items-start gap-3">
                  <Icon size={16} className="mt-0.5 shrink-0 text-primary" />
                  <div>
                    <p className="text-[0.7rem] font-medium uppercase tracking-wide text-muted">{label}</p>
                    <p className="text-sm font-medium text-ink">{value}</p>
                  </div>
                </div>
              ))}
              {career.application_deadline ? (
                <div className="rounded-[var(--radius-sm)] border border-warning/20 bg-warning-soft p-3">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-warning">
                    <CalendarClock size={13} /> Application deadline
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-warning/90">
                    {formatDate(career.application_deadline)}. Applications may close earlier if the role is filled.
                  </p>
                </div>
              ) : null}
              <div className="space-y-2 border-t border-line pt-4">
                <ButtonLink href="#apply" className="w-full">
                  Apply Now <ArrowRight size={16} />
                </ButtonLink>
                {contact?.phone ? (
                  <a href={`tel:${contact.phone.replace(/\s+/g, "")}`} className="btn btn-secondary w-full">
                    <Phone size={15} /> {contact.phone}
                  </a>
                ) : (
                  <ButtonLink href="/contact" variant="secondary" className="w-full">
                    Contact the institute
                  </ButtonLink>
                )}
              </div>
            </div>
          </div>
          <p className="mt-3 text-[0.7rem] leading-relaxed text-muted">
            The institute reviews every application, but only shortlisted candidates will be contacted. We do not charge
            any fee for applying to a role.
          </p>
          <Link href="/careers" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
            View all open roles <ArrowRight size={14} />
          </Link>
        </aside>
      </div>

      {relatedCareers.length ? (
        <section className="section bg-surface">
          <div className="container-page">
            <SectionHeading
              eyebrow="Continue exploring"
              title="Other open roles"
              actions={
                <ButtonLink href="/careers" variant="secondary">
                  All careers <ArrowRight size={16} />
                </ButtonLink>
              }
            />
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedCareers.map((item, index) => (
                <CareerCard key={item.id} career={item} index={index} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
