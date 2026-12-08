import Link from "next/link";
import { ArrowRight, Award, BookOpen, Clock3, GraduationCap, Sparkles } from "lucide-react";
import type { CourseListItem } from "@/lib/types";
import { SmartImage } from "@/components/ui/smart-image";
import { Badge } from "@/components/ui/badge";
import { formatDuration } from "@/lib/utils";

export function CourseCard({ course, index = 0 }: { course: CourseListItem; index?: number }) {
  const meta = [
    { icon: Clock3, label: formatDuration(course.duration, course.duration_unit), show: Boolean(course.duration) },
    { icon: GraduationCap, label: course.qualification_level ?? "", show: Boolean(course.qualification_level) },
    { icon: BookOpen, label: course.training_mode ?? "", show: Boolean(course.training_mode) },
  ].filter((m) => m.show);

  return (
    <article className="card card-hover group flex h-full flex-col overflow-hidden">
      <div className="relative">
        <SmartImage
          src={course.cover_image}
          alt={course.title}
          className="aspect-[16/10] w-full"
          imgClassName="transition-transform duration-[700ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045]"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          priority={index < 3}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/65 via-transparent to-transparent" />
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          {course.category ? <Badge className="!bg-white/92 !text-ink backdrop-blur">{course.category.name}</Badge> : null}
          {course.is_featured ? (
            <Badge className="!bg-warm !text-primary-dark !border-white/30">
              <Sparkles size={11} /> Featured
            </Badge>
          ) : null}
        </div>
        {course.accreditation_name ? (
          <div className="absolute bottom-3 left-4 right-4 flex items-center gap-1.5 text-[0.7rem] font-medium text-white/90">
            <Award size={13} className="text-accent-strong" />
            <span>
              {course.accreditation_name}
              {course.accreditation_status ? ` · ${course.accreditation_status}` : ""}
            </span>
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="font-display text-lg font-bold leading-snug text-ink transition group-hover:text-primary">
          <Link href={`/courses/${course.slug}`} className="focus:outline-none">
            {course.title}
          </Link>
        </h3>
        {course.short_description ? (
          <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-muted">{course.short_description}</p>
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

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4 mt-5">
          <Link
            href={`/courses/${course.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition hover:gap-2.5"
          >
            View Details <ArrowRight size={14} />
          </Link>
          <Link href={`/apply?course=${course.id}`} className="btn btn-secondary btn-sm">
            Apply / Inquire
          </Link>
        </div>
      </div>
    </article>
  );
}
