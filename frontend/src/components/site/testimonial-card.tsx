import { Quote, Star } from "lucide-react";
import type { Testimonial } from "@/lib/types";
import { SmartImage } from "@/components/ui/smart-image";
import { getInitials } from "@/lib/utils";

export function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  return (
    <figure className="flex h-full flex-col rounded-[var(--radius-lg)] border border-line bg-surface p-6 shadow-[var(--shadow-soft)] transition hover:shadow-[var(--shadow-card)]">
      <div className="flex items-center justify-between">
        <Quote size={26} className="text-accent" />
        <div className="flex gap-0.5" aria-label={`${testimonial.rating} out of 5 stars`}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              size={13}
              className={i < testimonial.rating ? "fill-gold text-gold" : "text-line"}
            />
          ))}
        </div>
      </div>
      <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-body">“{testimonial.content}”</blockquote>
      <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-5">
        {testimonial.photo ? (
          <SmartImage src={testimonial.photo} alt={testimonial.name} className="h-10 w-10 rounded-full" />
        ) : (
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft font-display text-sm font-bold text-primary-dark">
            {getInitials(testimonial.name)}
          </span>
        )}
        <div>
          <p className="text-sm font-semibold text-ink">{testimonial.name}</p>
          {testimonial.role ? <p className="text-xs text-muted">{testimonial.role}</p> : null}
        </div>
      </figcaption>
    </figure>
  );
}
