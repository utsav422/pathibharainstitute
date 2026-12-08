import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  ClipboardList,
  HeartHandshake,
  Phone,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { RichContent } from "@/components/site/rich-content";
import { ServiceCard } from "@/components/site/service-card";
import { InquiryForm } from "@/components/site/inquiry-form";
import { SectionHeading } from "@/components/ui/section-heading";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { serverGet } from "@/lib/server-api";
import type { ContactInformation, Paginated, ServiceDetail, ServiceListItem } from "@/lib/types";

type Params = { slug: string };

async function getService(slug: string) {
  return serverGet<ServiceDetail>(`/services/${slug}`);
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const service = await getService(slug);
  if (!service) return { title: "Service not found" };
  const description = service.seo_description || service.short_description || undefined;
  return {
    title: service.seo_title || service.title,
    description,
    alternates: { canonical: `/services/${service.slug}` },
    openGraph: { title: service.title, description, images: service.cover_image ? [{ url: service.cover_image }] : undefined },
  };
}

function Block({ icon: Icon, title, children }: { icon: typeof Target; title: string; children: React.ReactNode }) {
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

export default async function ServiceDetailPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const service = await getService(slug);
  if (!service) notFound();

  const [related, contact] = await Promise.all([
    service.category
      ? serverGet<Paginated<ServiceListItem>>(`/services?category=${service.category.slug}&page_size=4`)
      : Promise.resolve(null),
    serverGet<ContactInformation>("/contact"),
  ]);

  const relatedServices = (related?.items ?? []).filter((item) => item.id !== service.id).slice(0, 3);

  return (
    <>
      <PageHero
        eyebrow={service.category?.name || "Service"}
        title={service.title}
        description={service.short_description || ""}
        image={service.cover_image}
        breadcrumb={[{ label: "Services", href: "/services" }, { label: service.title }]}
      >
        <div className="flex flex-wrap items-center gap-2">
          {service.is_featured ? (
            <Badge className="!bg-warm !text-primary-dark">
              <Sparkles size={11} /> Featured service
            </Badge>
          ) : null}
          {service.availability ? (
            <span className="rounded-full border border-white/18 bg-white/8 px-3 py-1.5 text-xs text-white/80">
              {service.availability}
            </span>
          ) : null}
        </div>
      </PageHero>

      <div className="container-page grid gap-10 py-12 lg:grid-cols-[1fr_360px] lg:gap-14 lg:py-16">
        <div className="min-w-0 space-y-9">
          {service.full_description || service.overview ? (
            <RichContent html={service.full_description || service.overview} />
          ) : null}

          {service.features?.length ? (
            <Block icon={BadgeCheck} title="What this service includes">
              <ul className="grid gap-3 sm:grid-cols-2">
                {service.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-line bg-surface p-4 text-sm text-body">
                    <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-primary" />
                    {feature}
                  </li>
                ))}
              </ul>
            </Block>
          ) : null}

          {service.benefits?.length ? (
            <Block icon={HeartHandshake} title="Benefits">
              <ul className="space-y-2">
                {service.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2.5 text-sm leading-relaxed text-muted">
                    <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-accent-soft text-primary">
                      <Check size={10} strokeWidth={3} />
                    </span>
                    {benefit}
                  </li>
                ))}
              </ul>
            </Block>
          ) : null}

          {service.service_process?.length ? (
            <Block icon={ClipboardList} title="How it works">
              <ol className="relative space-y-3 border-l border-line pl-6">
                {service.service_process.map((step, index) => (
                  <li key={step} className="relative rounded-[var(--radius-md)] border border-line bg-surface p-4 text-sm text-body">
                    <span className="absolute -left-[1.95rem] top-5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-surface bg-primary text-[0.55rem] font-bold text-white">
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </Block>
          ) : null}

          {service.target_audience ? (
            <Block icon={Users} title="Who this service is for">
              <p className="text-sm leading-relaxed text-muted">{service.target_audience}</p>
            </Block>
          ) : null}

          <div className="rounded-[var(--radius-lg)] border border-line bg-surface p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-ink">Inquire about this service</h2>
            <p className="mt-1 text-sm text-muted">Share your needs and our team will contact you to discuss the next steps.</p>
            <div className="mt-6">
              <InquiryForm
                source={`service:${service.slug}`}
                defaultServiceId={service.id}
                defaultServiceTitle={service.title}
                showSelectors={false}
                compact
              />
            </div>
          </div>
        </div>

        <aside className="lg:sticky lg:top-[calc(var(--nav-height)+1.5rem)] lg:self-start">
          <div className="card overflow-hidden">
            <div className="bg-ink p-5">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-accent-strong">Service details</p>
              <p className="mt-1 font-display text-lg font-bold text-white">{service.category?.name || "Our service"}</p>
            </div>
            <div className="space-y-4 p-5">
              {service.availability ? (
                <div className="flex items-start gap-3">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-primary" />
                  <div>
                    <p className="text-[0.7rem] font-medium uppercase tracking-wide text-muted">Availability</p>
                    <p className="text-sm font-medium text-ink">{service.availability}</p>
                  </div>
                </div>
              ) : null}
              {service.target_audience ? (
                <div className="flex items-start gap-3">
                  <Users size={16} className="mt-0.5 shrink-0 text-primary" />
                  <div>
                    <p className="text-[0.7rem] font-medium uppercase tracking-wide text-muted">Who it is for</p>
                    <p className="text-sm font-medium text-ink">{service.target_audience}</p>
                  </div>
                </div>
              ) : null}
              <div className="space-y-2 border-t border-line pt-4">
                <ButtonLink href={`/apply?service=${service.id}`} className="w-full">
                  Contact / Inquire <ArrowRight size={16} />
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
            Service availability is confirmed directly by the institute. Please contact us before making arrangements.
          </p>
        </aside>
      </div>

      {relatedServices.length ? (
        <section className="section bg-surface">
          <div className="container-page">
            <SectionHeading
              eyebrow="Explore more"
              title="Related services"
              actions={
                <ButtonLink href="/services" variant="secondary">
                  All services <ArrowRight size={16} />
                </ButtonLink>
              }
            />
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedServices.map((item) => (
                <ServiceCard key={item.id} service={item} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
