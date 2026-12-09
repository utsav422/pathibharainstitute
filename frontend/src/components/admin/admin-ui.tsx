import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function AdminPageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">{title}</h1>
        {description ? <p className="mt-1 text-sm text-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function AdminCard({
  children,
  className,
  title,
  description,
  actions,
}: {
  children: ReactNode;
  className?: string;
  title?: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <section className={cn("rounded-[var(--radius-lg)] border border-line bg-surface", className)}>
      {title || actions ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-ink">{title}</h2>
            {description ? <p className="mt-0.5 text-xs text-muted">{description}</p> : null}
          </div>
          {actions}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "primary",
}: {
  label: string;
  value: number | string;
  hint?: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  tone?: "primary" | "warm" | "info" | "success";
}) {
  const tones = {
    primary: "bg-accent-soft text-primary",
    warm: "bg-warm text-warning",
    info: "bg-info-soft text-info",
    success: "bg-success-soft text-success",
  };
  return (
    <div className="rounded-[var(--radius-lg)] border border-line bg-surface p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
        <span className={cn("flex h-9 w-9 items-center justify-center rounded-full", tones[tone])}>
          <Icon size={17} />
        </span>
      </div>
      <p className="mt-3 font-display text-3xl font-bold text-ink">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

const statusTones: Record<string, string> = {
  new: "badge-info",
  contacted: "badge-warning",
  in_progress: "badge-warm",
  closed: "badge-success",
  archived: "badge-muted",
  reviewed: "badge-info",
  shortlisted: "badge-warning",
  interview: "badge-warm",
  hired: "badge-success",
  rejected: "badge-muted",
  published: "badge-success",
  draft: "badge-muted",
  scheduled: "badge-info",
  active: "badge-success",
  inactive: "badge-muted",
};

export function StatusPill({ status }: { status: string }) {
  const label = status.replace(/_/g, " ");
  return <span className={cn("badge capitalize", statusTones[status] || "badge-muted")}>{label}</span>;
}

export function TableSkeleton({ rows = 6, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="divide-y divide-line">
      {Array.from({ length: rows }).map((_, row) => (
        <div key={row} className="grid gap-4 px-5 py-4" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {Array.from({ length: cols }).map((__, col) => (
            <div key={col} className="skeleton h-4" />
          ))}
        </div>
      ))}
    </div>
  );
}
