import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "light",
  actions,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  tone?: "light" | "dark";
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex w-full flex-col gap-5",
        align === "center" ? "items-center text-center" : "items-start",
        actions ? "md:flex-row md:items-end md:justify-between" : "",
        className
      )}
    >
      <div className={cn("max-w-2xl", align === "center" ? "mx-auto" : "")}>
        {eyebrow ? (
          <span className={cn("eyebrow mb-4", tone === "dark" ? "text-accent-strong" : "")}>{eyebrow}</span>
        ) : null}
        <h2 className={cn("section-title display-2", align === "center" && "section-title-center", tone === "dark" ? "text-white" : "text-ink")}>{title}</h2>
        {description ? (
          <p className={cn("lead mt-4", tone === "dark" ? "text-white/78" : "text-muted")}>{description}</p>
        ) : null}
      </div>
      {actions ? <div className="shrink-0">{actions}</div> : null}
    </div>
  );
}
