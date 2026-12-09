import Link from "next/link";
import { ArrowRight, Banknote, Briefcase, Clock3, MapPin, Sparkles, Users } from "lucide-react";
import type { CareerOpeningListItem } from "@/lib/types";
import { SmartImage } from "@/components/ui/smart-image";
import { Badge } from "@/components/ui/badge";
import { formatDateShort } from "@/lib/utils";

export function CareerCard({ career, index = 0 }: { career: CareerOpeningListItem; index?: number }) {
  const meta = [
    { icon: MapPin, label: career.location ?? "", show: Boolean(career.location) },
    { icon: Clock3, label: career.employment_type, show: Boolean(career.employment_type) },
    { icon: Briefcase, label: career.experience_level ?? "", show: Boolean(career.experience_level) },
    { icon: Banknote, label: career.salary_range ?? "", show: Boolean(career.salary_range) },
  ].filter((item) => item.show);

  return (
    <article className="card card-hover group flex h-full flex-col overflow-hidden">
      <div className="relative">
        <SmartImage
          src={career.cover_image}
          alt={career.title}
          className="aspect-[16/10] w-full"
          imgClassName="transition-transform duration-[700ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045]"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          priority={index < 3}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/65 via-transparent to-transparent" />
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          {career.department ? <Badge className="!bg-white/92 !text-ink backdrop-blur">{career.department}</Badge> : null}
          {career.is_featured ? (
            <Badge className="!bg-warm !text-primary-dark !border-white/30">
              <Sparkles size={11} /> Featured
            </Badge>
          ) : null}
        </div>
        {career.vacancies > 1 ? (
          <div className="absolute bottom-3 left-4 right-4 flex items-center gap-1.5 text-[0.7rem] font-medium text-white/90">
            <Users size={13} className="text-accent-strong" />
            <span>{career.vacancies} positions available</span>
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="font-display text-lg font-bold leading-snug text-ink transition group-hover:text-primary">
          <Link href={`/careers/${career.slug}`} className="focus:outline-none">
            {career.title}
          </Link>
        </h3>
        {career.short_description ? (
          <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-muted">{career.short_description}</p>
        ) : null}

        {meta.length ? (
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted">
            {meta.map(({ icon: Icon, label }) => (
              <span key={label} className="inline-flex items-center gap-1.5">
                <Icon size={13} className="text-primary/70" />
                {label}
              </span>
            ))}
          </div>
        ) : null}

        {career.application_deadline ? (
          <p className="mt-3 text-xs font-medium text-warning">
            Apply before {formatDateShort(career.application_deadline)}
          </p>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4 mt-5">
          <Link
            href={`/careers/${career.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition hover:gap-2.5"
          >
            View Role <ArrowRight size={14} />
          </Link>
          <Link href={`/careers/${career.slug}#apply`} className="btn btn-secondary btn-sm">
            Apply Now
          </Link>
        </div>
      </div>
    </article>
  );
}
