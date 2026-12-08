import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  Globe2,
  GraduationCap,
  HandHeart,
  HeartPulse,
  MessagesSquare,
  Pin,
  ShieldCheck,
} from "lucide-react";
import { Hero } from "@/components/site/hero";
import { CourseCard } from "@/components/site/course-card";
import { ServiceCard } from "@/components/site/service-card";
import { TestimonialCard } from "@/components/site/testimonial-card";
import { CtaSection } from "@/components/site/cta-section";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/reveal";
import { SmartImage } from "@/components/ui/smart-image";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { serverGet } from "@/lib/server-api";
import type {
  CourseListItem,
  GalleryMedia,
  HomepageSection,
  Notice,
  Paginated,
  ServiceListItem,
  Testimonial,
  ContactInformation,
} from "@/lib/types";

const iconMap = {
  HandHeart,
  GraduationCap,
  Briefcase,
  HeartPulse,
  Globe2,
  MessagesSquare,
  ShieldCheck,
} as const;

type IconKey = keyof typeof iconMap;

type WhyItem = { title: string; text: string; icon?: IconKey };
type Pillar = { title: string; text: string };
type Path = { title: string; text: string };
type ExperienceImage = { url: string; caption?: string };

function sectionMap(sections: HomepageSection[] | null) {
  const map = new Map<string, HomepageSection>();
  (sections ?? []).forEach((section) => map.set(section.key, section));
  return map;
}

export default async function HomePage() {
  const [sections, courses, services, notices, gallery, testimonials, contact] = await Promise.all([
    serverGet<HomepageSection[]>("/homepage-sections"),
    serverGet<Paginated<CourseListItem>>("/courses?featured=true&page_size=6"),
    serverGet<Paginated<ServiceListItem>>("/services?featured=true&page_size=6"),
    serverGet<Notice[]>("/notices/active?limit=4"),
    serverGet<Paginated<GalleryMedia>>("/gallery?page_size=7&featured=true"),
    serverGet<Testimonial[]>("/testimonials?featured=true"),
    serverGet<ContactInformation>("/contact"),
  ]);

  const map = sectionMap(sections);
  const hero = map.get("hero");
  const intro = map.get("intro");
  const why = map.get("why_us");
  const experience = map.get("training_experience");
  const career = map.get("career");
  const cta = map.get("cta");

  const introData = (intro?.data ?? {}) as { pillars?: Pillar[] };
  const whyData = (why?.data ?? {}) as { items?: WhyItem[] };
  const experienceData = (experience?.data ?? {}) as { images?: ExperienceImage[] };
  const careerData = (career?.data ?? {}) as { paths?: Path[]; disclaimer?: string };
  const ctaData = (cta?.data ?? {}) as { secondary_cta_label?: string; secondary_cta_url?: string };

  const featuredCourses = courses?.items ?? [];
  const featuredServices = services?.items ?? [];
  const latestNotices = notices ?? [];
  const galleryItems = gallery?.items ?? [];
  const approvedTestimonials = testimonials ?? [];

  return (
    <>
      <Hero section={hero} />

      {/* Introduction */}
      <section className="section bg-canvas">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal className="relative">
            <div className="relative overflow-hidden rounded-[var(--radius-2xl)] border border-line">
              <SmartImage
                src={intro?.image}
                alt="Students learning at Pathibhara Institute"
                className="aspect-[4/4.4] w-full sm:aspect-[4/3.4] lg:aspect-[4/4.3]"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent" />
            </div>
            <div className="absolute -bottom-7 left-5 right-5 rounded-[var(--radius-lg)] border border-line bg-surface/95 p-5 shadow-[var(--shadow-card)] backdrop-blur sm:left-8 sm:right-auto sm:w-[330px]">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-primary">
                  <HeartPulse size={19} />
                </span>
                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-primary">Our commitment</p>
                  <p className="font-display text-sm font-semibold text-ink">Dignified, person-centred care</p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                Practical skills, compassionate communication and respect for every person we care for.
              </p>
            </div>
            <div className="absolute -right-4 -top-4 hidden h-24 w-24 rounded-full border border-accent/40 sm:block" aria-hidden />
          </Reveal>

          <Reveal delay={0.1}>
            <span className="eyebrow">{intro?.subtitle || "Who we are"}</span>
            <h2 className="display-2 mt-4">
              {intro?.title || "Caregiving is a profession built on skill, patience and respect."}
            </h2>
            <div className="mt-5 space-y-4 text-[0.98rem] leading-relaxed text-muted">
              {(intro?.content || "")
                .split("\n\n")
                .filter(Boolean)
                .slice(0, 2)
                .map((paragraph) => (
                  <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                ))}
            </div>

            {introData.pillars?.length ? (
              <div className="mt-7 grid gap-4 sm:grid-cols-3">
                {introData.pillars.map((pillar) => (
                  <div key={pillar.title} className="rounded-[var(--radius-md)] border border-line bg-surface p-4">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft text-primary">
                      <CheckCircle2 size={16} />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-ink">{pillar.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">{pillar.text}</p>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href={intro?.cta_url || "/about"}>
                {intro?.cta_label || "About the Institute"} <ArrowRight size={16} />
              </ButtonLink>
              <ButtonLink href="/contact" variant="secondary">
                Talk to our team
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Why choose us */}
      <section className="section bg-surface">
        <div className="container-page">
          <SectionHeading
            eyebrow={why?.subtitle || "Our approach"}
            title={why?.title || "Why choose Pathibhara Institute"}
            description={why?.content}
          />
          {whyData.items?.length ? (
            <Stagger className="mt-12 grid gap-x-12 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
              {whyData.items.map((item, index) => {
                const Icon = iconMap[item.icon as IconKey] || HandHeart;
                return (
                  <StaggerItem
                    key={item.title}
                    className="group border-t border-line py-7 first:border-t-0 sm:[&:nth-child(2)]:border-t-0 lg:border-t"
                  >
                    <div className="flex items-start gap-4">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-accent-soft text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-white">
                        <Icon size={21} strokeWidth={1.7} />
                      </span>
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="font-display text-[0.7rem] font-bold text-primary/40">
                            0{index + 1}
                          </span>
                          <h3 className="font-display text-[1.02rem] font-semibold text-ink">{item.title}</h3>
                        </div>
                        <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.text}</p>
                      </div>
                    </div>
                  </StaggerItem>
                );
              })}
            </Stagger>
          ) : null}
        </div>
      </section>

      {/* Featured courses */}
      <section className="section bg-canvas">
        <div className="container-page">
          <SectionHeading
            eyebrow="Training programmes"
            title="Courses designed for real caregiving"
            description="Explore practical, career-oriented programmes built around the knowledge and skills caregiving roles require."
            actions={
              <ButtonLink href="/courses" variant="secondary">
                View all courses <ArrowRight size={16} />
              </ButtonLink>
            }
          />

          {featuredCourses.length ? (
            <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredCourses.map((course, index) => (
                <StaggerItem key={course.id} className="h-full">
                  <CourseCard course={course} index={index} />
                </StaggerItem>
              ))}
            </Stagger>
          ) : (
            <div className="mt-12">
              <EmptyState
                icon={GraduationCap}
                title="Course catalogue is being finalised"
                description="Our training programmes are being reviewed and verified before publication. Please contact the institute directly for current course information."
                action={<ButtonLink href="/contact">Contact the institute</ButtonLink>}
              />
            </div>
          )}
        </div>
      </section>

      {/* Services */}
      {featuredServices.length ? (
        <section className="section surface-muted">
          <div className="container-page">
            <SectionHeading
              eyebrow="What we offer"
              title="Care and learning, delivered with purpose"
              description="Beyond training, we support families and learners through practical care services, counseling and hands-on guidance."
              actions={
                <ButtonLink href="/services" variant="secondary">
                  Explore services <ArrowRight size={16} />
                </ButtonLink>
              }
            />
            <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredServices.map((service) => (
                <StaggerItem key={service.id} className="h-full">
                  <ServiceCard service={service} />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      ) : null}

      {/* Training experience */}
      {experienceData.images?.length ? (
        <section className="section bg-canvas">
          <div className="container-page">
            <SectionHeading
              eyebrow={experience?.subtitle || "The training experience"}
              title={experience?.title || "Learning that feels like real caregiving"}
              description={experience?.content}
              align="center"
            />
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {experienceData.images.slice(0, 4).map((image, index) => (
                <Reveal key={image.url} delay={index * 0.06}>
                  <figure className="group relative overflow-hidden rounded-[var(--radius-lg)] border border-line">
                    <SmartImage
                      src={image.url}
                      alt={image.caption || "Training experience"}
                      className="aspect-[4/5] w-full"
                      imgClassName="transition-transform duration-[900ms] group-hover:scale-105"
                      sizes="(max-width: 768px) 50vw, 25vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/5 to-transparent" />
                    {image.caption ? (
                      <figcaption className="absolute inset-x-4 bottom-4 flex items-center gap-2 text-[0.78rem] font-medium text-white">
                        <span className="h-1 w-1 rounded-full bg-accent-strong" />
                        {image.caption}
                      </figcaption>
                    ) : null}
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Career */}
      <section className="container-page section-sm">
        <div className="relative overflow-hidden rounded-[var(--radius-2xl)] bg-ink px-6 py-12 sm:px-10 sm:py-16 lg:px-14">
          <div className="pointer-events-none absolute -right-24 top-0 h-80 w-80 rounded-full bg-primary/25 blur-3xl" aria-hidden />
          <div className="pointer-events-none absolute bottom-0 left-0 h-64 w-64 rounded-full bg-secondary/15 blur-3xl" aria-hidden />
          <div className="relative grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:items-center">
            <div>
              <span className="eyebrow text-accent-strong">{career?.subtitle || "Career opportunities"}</span>
              <h2 className="display-2 mt-4 text-white">{career?.title || "A career built on care"}</h2>
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-white/65">
                {(career?.content || "")
                  .split("\n\n")
                  .filter(Boolean)
                  .map((paragraph) => (
                    <p key={paragraph.slice(0, 30)}>{paragraph}</p>
                  ))}
              </div>
              {careerData.disclaimer ? (
                <div className="mt-6 flex gap-3 rounded-[var(--radius-md)] border border-white/12 bg-white/[0.04] p-4">
                  <ShieldCheck size={18} className="mt-0.5 shrink-0 text-accent-strong" />
                  <p className="text-xs leading-relaxed text-white/70">{careerData.disclaimer}</p>
                </div>
              ) : null}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {(careerData.paths ?? []).map((path, index) => (
                <div
                  key={path.title}
                  className="rounded-[var(--radius-md)] border border-white/10 bg-white/[0.04] p-5 backdrop-blur transition hover:border-accent/40 hover:bg-white/[0.07]"
                >
                  <span className="font-display text-[0.7rem] font-bold text-accent-strong/70">0{index + 1}</span>
                  <h3 className="mt-1 font-display text-[0.98rem] font-semibold text-white">{path.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/70">{path.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Notices */}
      {latestNotices.length ? (
        <section className="section bg-surface">
          <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <Reveal>
              <span className="eyebrow">Stay informed</span>
              <h2 className="display-2 mt-4">Latest notices</h2>
              <p className="lead mt-4">
                Admissions updates, institute announcements and important information for students and families.
              </p>
              <ButtonLink href="/notices" variant="secondary" className="mt-6">
                All notices <ArrowRight size={16} />
              </ButtonLink>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="divide-y divide-line overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface">
                {latestNotices.map((notice) => (
                  <Link
                    key={notice.id}
                    href={`/notices/${notice.slug}`}
                    className="group flex items-start gap-4 p-5 transition hover:bg-canvas sm:p-6"
                  >
                    <div className="flex w-12 shrink-0 flex-col items-center rounded-[var(--radius-sm)] border border-line bg-canvas py-2 text-center">
                      <span className="font-display text-base font-bold text-primary">
                        {notice.published_at ? new Date(notice.published_at).getDate() : "•"}
                      </span>
                      <span className="text-[0.6rem] font-semibold uppercase tracking-wide text-muted">
                        {notice.published_at
                          ? new Date(notice.published_at).toLocaleString("en-GB", { month: "short" })
                          : "Notice"}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {notice.is_pinned ? (
                          <Badge tone="warm">
                            <Pin size={10} /> Pinned
                          </Badge>
                        ) : null}
                        {notice.category ? <Badge tone="muted">{notice.category}</Badge> : null}
                      </div>
                      <h3 className="mt-1.5 font-display text-[0.98rem] font-semibold text-ink transition group-hover:text-primary">
                        {notice.title}
                      </h3>
                      {notice.short_description ? (
                        <p className="mt-1 line-clamp-2 text-sm text-muted">{notice.short_description}</p>
                      ) : null}
                    </div>
                    <ArrowUpRight size={16} className="mt-1 shrink-0 text-muted transition group-hover:text-primary" />
                  </Link>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* Gallery preview */}
      {galleryItems.length ? (
        <section className="section bg-canvas">
          <div className="container-page">
            <SectionHeading
              eyebrow="Life at the institute"
              title="A glimpse into our training"
              description="Classroom sessions, practical demonstrations and the everyday moments that shape confident caregivers."
              actions={
                <ButtonLink href="/gallery" variant="secondary">
                  View gallery <ArrowRight size={16} />
                </ButtonLink>
              }
            />
            <div className="mt-12 grid auto-rows-[180px] grid-cols-2 gap-3 sm:auto-rows-[220px] lg:grid-cols-4">
              {galleryItems.slice(0, 7).map((media, index) => (
                <Reveal
                  key={media.id}
                  delay={index * 0.04}
                  className={
                    index === 0
                      ? "col-span-2 row-span-2"
                      : index === 3
                        ? "lg:row-span-2"
                        : ""
                  }
                >
                  <Link href="/gallery" className="group relative block h-full overflow-hidden rounded-[var(--radius-md)] border border-line">
                    <SmartImage
                      src={media.thumbnail_url || media.url}
                      alt={media.alt_text || media.title || "Institute gallery"}
                      className="h-full w-full"
                      imgClassName="transition-transform duration-[900ms] group-hover:scale-105"
                      sizes="(max-width: 768px) 50vw, 25vw"
                    />
                    <div className="absolute inset-0 bg-ink/0 transition group-hover:bg-ink/25" />
                    {media.title ? (
                      <span className="absolute inset-x-3 bottom-3 translate-y-2 text-xs font-medium text-white opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">
                        {media.title}
                      </span>
                    ) : null}
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Testimonials */}
      {approvedTestimonials.length ? (
        <section className="section surface-muted">
          <div className="container-page">
            <SectionHeading
              eyebrow="Student voices"
              title="What our community says"
              description="Genuine experiences shared by students and families connected with the institute."
              align="center"
            />
            <Stagger className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {approvedTestimonials.slice(0, 3).map((testimonial) => (
                <StaggerItem key={testimonial.id} className="h-full">
                  <TestimonialCard testimonial={testimonial} />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      ) : null}

      <CtaSection
        title={cta?.title || undefined}
        description={cta?.content || undefined}
        primaryLabel={cta?.cta_label || "Explore Courses"}
        primaryHref={cta?.cta_url || "/courses"}
        secondaryLabel={ctaData.secondary_cta_label || "Contact Our Institute"}
        secondaryHref={ctaData.secondary_cta_url || "/contact"}
        contact={contact}
      />
    </>
  );
}
