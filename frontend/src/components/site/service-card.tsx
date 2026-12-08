import Link from "next/link";
import { ArrowRight, Check, Clock3, HeartHandshake, Sparkles } from "lucide-react";
import type { ServiceListItem } from "@/lib/types";
import { SmartImage } from "@/components/ui/smart-image";
import { Badge } from "@/components/ui/badge";

export function ServiceCard({ service }: { service: ServiceListItem }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-[var(--shadow-card)]">
      <div className="absolute inset-x-0 top-0 z-10 h-1 bg-gradient-to-r from-primary via-secondary to-accent-strong opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <div className="relative">
        <SmartImage
          src={service.cover_image}
          alt={service.title}
          className="aspect-[16/9] w-full"
          imgClassName="transition-transform duration-[700ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
        <span className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] bg-white/92 text-primary shadow-sm backdrop-blur">
          <HeartHandshake size={19} strokeWidth={1.7} />
        </span>
        {service.is_featured ? (
          <span className="absolute right-4 top-4">
            <Badge className="!bg-warm/95 !text-primary-dark">
              <Sparkles size={11} /> Featured
            </Badge>
          </span>
        ) : null}
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
          {service.category ? (
            <span className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-white/80">
              {service.category.name}
            </span>
          ) : (
            <span />
          )}
          {service.availability ? (
            <span className="inline-flex items-center gap-1 text-[0.68rem] text-white/75">
              <Clock3 size={11} /> {service.availability}
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="font-display text-lg font-bold leading-snug text-ink transition group-hover:text-primary">
          <Link href={`/services/${service.slug}`}>{service.title}</Link>
        </h3>
        {service.short_description ? (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{service.short_description}</p>
        ) : null}

        {service.features?.length ? (
          <ul className="mt-4 space-y-1.5">
            {service.features.slice(0, 3).map((feature) => (
              <li key={feature} className="flex items-start gap-2 text-[0.82rem] text-muted">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-accent-soft text-primary">
                  <Check size={10} strokeWidth={3} />
                </span>
                {feature}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4 mt-5">
          <Link
            href={`/services/${service.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition hover:gap-2.5"
          >
            View Details <ArrowRight size={14} />
          </Link>
          <Link href={`/apply?service=${service.id}`} className="btn btn-ghost btn-sm">
            Inquire
          </Link>
        </div>
      </div>
    </article>
  );
}
