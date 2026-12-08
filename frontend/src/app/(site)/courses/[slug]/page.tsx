import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  FileCheck2,
  GraduationCap,
  Layers,
  Phone,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { RichContent } from "@/components/site/rich-content";
import { CourseCard } from "@/components/site/course-card";
import { InquiryForm } from "@/components/site/inquiry-form";
import { SectionHeading } from "@/components/ui/section-heading";
import { Badge } from "@/components/ui/badge";
import { Accordion } from "@/components/ui/accordion";
import { ButtonLink } from "@/components/ui/button";
import { serverGet } from "@/lib/server-api";
import { formatDuration } from "@/lib/utils";
import type { ContactInformation, CourseDetail, CourseListItem, Paginated } from "@/lib/types";

type Params = { slug: string };

async function getCourse(slug: string) {
  return serverGet<CourseDetail>(`/courses/${slug}`);
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) return { title: "Course not found" };
  const description = course.seo_description || course.short_description || undefined;
  return {
    title: course.seo_title || course.title,
    description,
    alternates: { canonical: `/courses/${course.slug}` },
    openGraph: {
      title: course.title,
      description,
      images: course.cover_image ? [{ url: course.cover_image }] : undefined,
    },
  };
}

function DetailSection({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Target;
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

export default async function CourseDetailPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) notFound();

  const [related, contact] = await Promise.all([
    course.category
      ? serverGet<Paginated<CourseListItem>>(`/courses?category=${course.category.slug}&page_size=4`)
      : Promise.resolve(null),
    serverGet<ContactInformation>("/contact"),
  ]);

  const relatedCourses = (related?.items ?? []).filter((item) => item.id !== course.id).slice(0, 3);
  const duration = formatDuration(course.duration, course.duration_unit);
  const quickFacts = [
    { label: "Category", value: course.category?.name, icon: Layers },
    { label: "Duration", value: duration, icon: Clock3 },
    { label: "Qualification", value: course.qualification_level, icon: GraduationCap },
    { label: "Training mode", value: course.training_mode, icon: BookOpen },
    { label: "Course fee", value: course.course_fee, icon: FileCheck2 },
  ].filter((item) => Boolean(item.value));

  const hasAccreditation = Boolean(course.accreditation_name || course.accreditation_status);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: course.short_description || undefined,
    provider: {
      "@type": "EducationalOrganization",
      name: "Pathibhara Institute of Training and Skills",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Thana Road, Damak-6",
        addressLocality: "Damak",
        addressRegion: "Jhapa",
        addressCountry: "NP",
      },
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero
        eyebrow={course.category?.name || "Course"}
        title={course.title}
        description={course.short_description || ""}
        image={course.cover_image}
        breadcrumb={[{ label: "Courses", href: "/courses" }, { label: course.title }]}
      >
        <div className="flex flex-wrap items-center gap-2">
          {course.is_featured ? (
            <Badge className="!bg-warm !text-primary-dark">
              <Sparkles size={11} /> Featured course
            </Badge>
          ) : null}
          {duration ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/8 px-3 py-1.5 text-xs text-white/80">
              <Clock3 size={13} /> {duration}
            </span>
          ) : null}
          {course.training_mode ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/8 px-3 py-1.5 text-xs text-white/80">
              <BookOpen size={13} /> {course.training_mode}
            </span>
          ) : null}
          {course.qualification_level ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/8 px-3 py-1.5 text-xs text-white/80">
              <GraduationCap size={13} /> {course.qualification_level}
            </span>
          ) : null}
          {course.accreditation_name ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/8 px-3 py-1.5 text-xs text-white/80">
              <Award size={13} /> {course.accreditation_name}
            </span>
          ) : null}
        </div>
      </PageHero>

      <div className="container-page grid gap-10 py-12 lg:grid-cols-[1fr_360px] lg:gap-14 lg:py-16">
        <div className="min-w-0 space-y-9">
          {course.full_description || course.overview ? (
            <section>
              <RichContent html={course.full_description || course.overview} />
            </section>
          ) : null}

          {course.learning_objectives?.length ? (
            <DetailSection icon={Target} title="What you will learn">
              <ul className="grid gap-3 sm:grid-cols-2">
                {course.learning_objectives.map((objective) => (
                  <li key={objective} className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-line bg-surface p-4 text-sm text-body">
                    <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-primary" />
                    {objective}
                  </li>
                ))}
              </ul>
            </DetailSection>
          ) : null}

          {course.skills?.length ? (
            <DetailSection icon={Sparkles} title="Skills you will develop">
              <div className="flex flex-wrap gap-2">
                {course.skills.map((skill) => (
                  <span key={skill} className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm text-body">
                    {skill}
                  </span>
                ))}
              </div>
            </DetailSection>
          ) : null}

          {course.modules?.length ? (
            <DetailSection icon={Layers} title="Course modules">
              <ol className="relative space-y-3 border-l border-line pl-6">
                {course.modules.map((module, index) => (
                  <li key={module.id} className="relative rounded-[var(--radius-md)] border border-line bg-surface p-4">
                    <span className="absolute -left-[1.95rem] top-5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-surface bg-primary text-[0.55rem] font-bold text-white">
                      {index + 1}
                    </span>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-ink">{module.title}</h3>
                      <div className="flex items-center gap-2">
                        {module.is_practical ? <Badge tone="warm">Practical</Badge> : <Badge tone="muted">Theory</Badge>}
                        {module.duration ? <span className="text-xs text-muted">{module.duration}</span> : null}
                      </div>
                    </div>
                    {module.description ? <p className="mt-1.5 text-sm text-muted">{module.description}</p> : null}
                  </li>
                ))}
              </ol>
            </DetailSection>
          ) : null}

          {course.theory_components || course.practical_components ? (
            <DetailSection icon={BookOpen} title="Theory and practical learning">
              <div className="grid gap-4 sm:grid-cols-2">
                {course.theory_components ? (
                  <div className="rounded-[var(--radius-md)] border border-line bg-surface p-5">
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
                      <BookOpen size={15} className="text-primary" /> Theory
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{course.theory_components}</p>
                  </div>
                ) : null}
                {course.practical_components ? (
                  <div className="rounded-[var(--radius-md)] border border-line bg-surface p-5">
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
                      <ClipboardCheck size={15} className="text-primary" /> Practical
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{course.practical_components}</p>
                  </div>
                ) : null}
              </div>
            </DetailSection>
          ) : null}

          {course.eligibility ? (
            <DetailSection icon={Users} title="Eligibility">
              <p className="text-sm leading-relaxed text-muted">{course.eligibility}</p>
            </DetailSection>
          ) : null}

          {course.assessment_method ? (
            <DetailSection icon={ClipboardCheck} title="Assessment">
              <p className="text-sm leading-relaxed text-muted">{course.assessment_method}</p>
            </DetailSection>
          ) : null}

          {course.certificate_information ? (
            <DetailSection icon={Award} title="Certification">
              <p className="text-sm leading-relaxed text-muted">{course.certificate_information}</p>
            </DetailSection>
          ) : null}

          {course.career_opportunities ? (
            <DetailSection icon={GraduationCap} title="Career opportunities">
              <p className="text-sm leading-relaxed text-muted">{course.career_opportunities}</p>
            </DetailSection>
          ) : null}

          {course.faqs?.length ? (
            <DetailSection icon={CheckCircle2} title="Frequently asked questions">
              <Accordion
                items={course.faqs
                  .filter((faq) => faq.question && faq.answer)
                  .map((faq) => ({ title: faq.question as string, content: faq.answer }))}
              />
            </DetailSection>
          ) : null}

          <div className="rounded-[var(--radius-lg)] border border-line bg-surface p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-ink">Inquire about this course</h2>
            <p className="mt-1 text-sm text-muted">
              Send us your details and our team will contact you with current intake and fee information.
            </p>
            <div className="mt-6">
              <InquiryForm
                source={`course:${course.slug}`}
                defaultCourseId={course.id}
                defaultCourseTitle={course.title}
                showSelectors={false}
                compact
              />
            </div>
          </div>
        </div>

        <aside className="lg:sticky lg:top-[calc(var(--nav-height)+1.5rem)] lg:self-start">
          <div className="card overflow-hidden">
            <div className="bg-ink p-5">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-accent-strong">Course at a glance</p>
              <p className="mt-1 font-display text-lg font-bold text-white">Programme details</p>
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
              {hasAccreditation ? (
                <div className="rounded-[var(--radius-sm)] border border-warning/20 bg-warning-soft p-3">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-warning">
                    <ShieldCheck size={13} /> Accreditation
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-warning/90">
                    {course.accreditation_name || "Status"}{course.accreditation_status ? ` — ${course.accreditation_status}` : ""}. Please
                    confirm current accreditation directly with the institute.
                  </p>
                </div>
              ) : null}
              <div className="space-y-2 border-t border-line pt-4">
                <ButtonLink href={`/apply?course=${course.id}`} className="w-full">
                  Apply / Inquire <ArrowRight size={16} />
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
            Course details, fees and intakes may change. Information on this page is published by the institute and
            should be confirmed before enrolment.
          </p>
        </aside>
      </div>

      {relatedCourses.length ? (
        <section className="section bg-surface">
          <div className="container-page">
            <SectionHeading
              eyebrow="Continue exploring"
              title="Related courses"
              actions={
                <ButtonLink href="/courses" variant="secondary">
                  All courses <ArrowRight size={16} />
                </ButtonLink>
              }
            />
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedCourses.map((item, index) => (
                <CourseCard key={item.id} course={item} index={index} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
