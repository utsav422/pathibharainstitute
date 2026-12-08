import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SmartImage } from "@/components/ui/smart-image";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

const fallbackPhotos = [
  "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1800&q=80",
  "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=1800&q=80",
  "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1800&q=80",
];

export function PageHero({
  eyebrow,
  title,
  description,
  image,
  breadcrumb = [],
  children,
  compact = false,
}: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  image?: string | null;
  breadcrumb?: { label: string; href?: string }[];
  children?: ReactNode;
  compact?: boolean;
}) {
  const photo = image || fallbackPhotos[title.length % fallbackPhotos.length];

  return (
    <section className="relative isolate overflow-hidden bg-ink">
      <SmartImage
        src={photo}
        alt=""
        className="absolute inset-0 h-full w-full"
        imgClassName="opacity-80"
        sizes="100vw"
        priority
      />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/95 via-ink/62 to-ink/15" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />
      <div className="grid-overlay pointer-events-none absolute inset-0 opacity-[0.06]" />
      <div className={cn("container-page relative", compact ? "py-8 sm:py-10" : "py-8 sm:py-8 lg:py-8")}>
        {breadcrumb.length ? (
          <nav className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-white/80" aria-label="Breadcrumb">
            <Link href="/" className="transition hover:text-white">
              Home
            </Link>
            {breadcrumb.map((item) => (
              <span key={item.label} className="flex items-center gap-1.5">
                <ChevronRight size={12} className="text-white/50" />
                {item.href ? (
                  <Link href={item.href} className="transition hover:text-white">
                    {item.label}
                  </Link>
                ) : (
                  <span className="text-white/90">{item.label}</span>
                )}
              </span>
            ))}
          </nav>
        ) : null}
        {eyebrow ? <span className="eyebrow text-accent-strong">{eyebrow}</span> : null}
        <h1 className="display-2 hero-title mt-4 max-w-3xl">{title}</h1>
        {description ? <div className="mt-5 max-w-2xl text-[0.98rem] leading-relaxed text-white/90">{description}</div> : null}
        {children ? <div className="mt-8">{children}</div> : null}
      </div>
    </section>
  );
}
