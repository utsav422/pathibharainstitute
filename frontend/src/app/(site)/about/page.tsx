import type { Metadata } from "next";
import { ArrowRight, Compass, Eye, HeartPulse, ShieldCheck, Sparkles, Target, Users } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { CtaSection } from "@/components/site/cta-section";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/reveal";
import { SmartImage } from "@/components/ui/smart-image";
import { ButtonLink } from "@/components/ui/button";
import { serverGet } from "@/lib/server-api";
import type { ContactInformation, HomepageSection } from "@/lib/types";

export const metadata: Metadata = {
  title: "About the Institute",
  description:
    "Learn about Pathibhara Institute of Training and Skills, a caregiver training institute in Damak-6, Jhapa, Nepal, committed to practical, compassionate and person-centred education.",
  alternates: { canonical: "/about" },
};

type AboutData = {
  mission?: string;
  vision?: string;
  values?: { title: string; text: string }[];
  focus?: { title: string; text: string }[];
};

export default async function AboutPage() {
  const [sections, contact] = await Promise.all([
    serverGet<HomepageSection[]>("/homepage-sections"),
    serverGet<ContactInformation>("/contact"),
  ]);
  const about = sections?.find((section) => section.key === "about");
  const intro = sections?.find((section) => section.key === "intro");
  const data = (about?.data ?? {}) as AboutData;
  const paragraphs = (about?.content || intro?.content || "")
    .split("\n\n")
    .filter(Boolean);

  const valueIcons = [HeartPulse, Sparkles, ShieldCheck, Users];

  return (
    <>
      <PageHero
        eyebrow={about?.subtitle || "About Pathibhara"}
        title={about?.title || "A local institute with an international outlook"}
        description="We exist to strengthen caregiving education in eastern Nepal through practical training, ethical practice and genuine compassion."
        image={about?.image || intro?.image}
        breadcrumb={[{ label: "About" }]}
      />

      <section className="section bg-canvas">
        <div className="container-page grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
          <Reveal>
            <span className="eyebrow">Our story</span>
            <h2 className="display-2 mt-4">Caregiving education with purpose and integrity</h2>
            <div className="mt-5 space-y-4 text-[0.98rem] leading-relaxed text-muted">
              {paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="/courses">
                Explore courses <ArrowRight size={16} />
              </ButtonLink>
              <ButtonLink href="/contact" variant="secondary">
                Visit or contact us
              </ButtonLink>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="relative">
            <div className="overflow-hidden rounded-[var(--radius-2xl)] border border-line">
              <SmartImage
                src={about?.image || intro?.image}
                alt="Pathibhara Institute learning environment"
                className="aspect-[4/4.2] w-full"
                sizes="(max-width: 1024px) 100vw, 45vw"
              />
            </div>
            <div className="absolute -bottom-6 left-6 right-6 rounded-[var(--radius-lg)] border border-line bg-surface p-5 shadow-[var(--shadow-card)] sm:right-auto sm:w-72">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-primary">
                  <Compass size={19} />
                </span>
                <div>
                  <p className="text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-primary">Our direction</p>
                  <p className="font-display text-sm font-semibold text-ink">Skills with a human purpose</p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section bg-surface">
        <div className="container-page">
          <div className="grid gap-6 md:grid-cols-2">
            <Reveal className="rounded-[var(--radius-xl)] border border-line bg-canvas p-7 sm:p-9">
              <span className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)] bg-primary text-white">
                <Target size={20} />
              </span>
              <h2 className="mt-5 font-display text-xl font-bold text-ink">Our mission</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {data.mission ||
                  "To develop skilled, compassionate caregivers through practical education that prepares them for real care settings."}
              </p>
            </Reveal>
            <Reveal delay={0.08} className="rounded-[var(--radius-xl)] border border-line bg-ink p-7 sm:p-9">
              <span className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)] bg-white/10 text-accent-strong">
                <Eye size={20} />
              </span>
              <h2 className="mt-5 font-display text-xl font-bold text-white">Our vision</h2>
              <p className="mt-2 text-sm leading-relaxed text-white/60">
                {data.vision ||
                  "To be a trusted centre of caregiving excellence in Nepal, recognised for quality training and human-centred values."}
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {data.values?.length ? (
        <section className="section bg-canvas">
          <div className="container-page">
            <SectionHeading
              eyebrow="What guides us"
              title="Values that shape every classroom"
              description="Our work is grounded in principles that protect dignity, build competence and maintain trust."
              align="center"
            />
            <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {data.values.map((value, index) => {
                const Icon = valueIcons[index % valueIcons.length];
                return (
                  <StaggerItem key={value.title} className="h-full">
                    <div className="flex h-full flex-col rounded-[var(--radius-lg)] border border-line bg-surface p-6 shadow-[var(--shadow-soft)] transition hover:-translate-y-1 hover:shadow-[var(--shadow-card)]">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft text-primary">
                        <Icon size={20} />
                      </span>
                      <h3 className="mt-4 font-display text-base font-semibold text-ink">{value.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">{value.text}</p>
                    </div>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </div>
        </section>
      ) : null}

      {data.focus?.length ? (
        <section className="section bg-surface">
          <div className="container-page grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
            <Reveal>
              <span className="eyebrow">Our approach</span>
              <h2 className="display-2 mt-4">How we teach caregiving</h2>
              <p className="lead mt-4">
                Learning to care is not only about memorising procedures. It is about judgement, communication and
                consistent practice in a safe learning environment.
              </p>
            </Reveal>
            <div className="grid gap-x-10 gap-y-0 sm:grid-cols-2">
              {data.focus.map((item, index) => (
                <Reveal key={item.title} delay={index * 0.05} className="border-t border-line py-6 first:border-t-0 sm:[&:nth-child(2)]:border-t-0">
                  <span className="font-display text-[0.7rem] font-bold text-primary/60">0{index + 1}</span>
                  <h3 className="mt-1 font-display text-base font-semibold text-ink">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.text}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <CtaSection
        title="Train with an institute that values both skill and compassion."
        description="Talk with our team about the programme that matches your goals and experience."
        contact={contact}
      />
    </>
  );
}
