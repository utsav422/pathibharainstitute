"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { ArrowRight, CalendarDays, Download, FileText, Pin, X } from "lucide-react";
import { publicApi } from "@/lib/public-api";
import type { Notice } from "@/lib/types";
import { Modal } from "@/components/ui/modal";
import { SmartImage } from "@/components/ui/smart-image";
import { cn, formatDate } from "@/lib/utils";

const DISMISS_PREFIX = "pb_notice_dismiss_";
const SNOOZE_PREFIX = "pb_notice_snooze_";
const DISMISS_DAYS = 7;
const SNOOZE_HOURS = 6;

function isDismissed(notice: Notice) {
  if (typeof window === "undefined") return true;
  const dismissed = Number(localStorage.getItem(`${DISMISS_PREFIX}${notice.id}`) || 0);
  if (dismissed && Date.now() - dismissed < DISMISS_DAYS * 86400_000) return true;
  const snoozed = Number(sessionStorage.getItem(`${SNOOZE_PREFIX}${notice.id}`) || 0);
  if (snoozed && Date.now() - snoozed < SNOOZE_HOURS * 3600_000) return true;
  return false;
}

export function NoticePopup() {
  const pathname = usePathname();
  const { data } = useQuery({
    queryKey: ["notice-popups"],
    queryFn: publicApi.popupNotices,
    refetchInterval: 60_000,
    staleTime: 30_000,
  });

  const [active, setActive] = useState<Notice | null>(null);
  const [checked, setChecked] = useState(false);

  const candidate = useMemo(() => data?.find((notice) => !isDismissed(notice)) ?? null, [data]);

  useEffect(() => {
    if (checked || !candidate) return;
    let timer = window.setTimeout(() => {
      setActive(candidate);
      setChecked(true);
    }, 8000);
    const postpone = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setActive(candidate);
        setChecked(true);
      }, 8000);
    };
    window.addEventListener("pointerdown", postpone, { passive: true });
    window.addEventListener("keydown", postpone);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", postpone);
      window.removeEventListener("keydown", postpone);
    };
  }, [candidate, checked, pathname]);

  function close(snooze = true) {
    if (active && snooze) {
      sessionStorage.setItem(`${SNOOZE_PREFIX}${active.id}`, String(Date.now()));
    }
    setActive(null);
  }

  function dismissForever() {
    if (active) {
      localStorage.setItem(`${DISMISS_PREFIX}${active.id}`, String(Date.now()));
    }
    setActive(null);
  }

  if (!active) return null;

  const issuedAt = active.published_at || active.created_at;
  const issuedYear = new Date(issuedAt).getFullYear();
  const refNo = `PB/NT/${issuedYear}/${active.id.replace(/-/g, "").slice(0, 4).toUpperCase()}`;
  const description =
    active.short_description || "Please read the full notice for complete details and instructions.";

  return (
    <Modal open={Boolean(active)} onClose={() => close(true)} size="lg" hideClose bodyClassName="p-0">
      <div className="notice-paper relative">
        <div className="h-1.5 w-full bg-gradient-to-r from-primary via-primary-light to-secondary" />

        <button
          type="button"
          onClick={() => close(true)}
          className="absolute right-3 top-4 z-30 flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white/95 text-ink shadow-sm backdrop-blur transition hover:rotate-90 hover:bg-canvas"
          aria-label="Close notice"
        >
          <X size={16} />
        </button>

        <div className="px-5 py-6 sm:px-8 sm:py-8">
          <header className="border-b-2 border-double border-primary/30 pb-5">
            <div className="flex items-start gap-3 pr-10 sm:gap-4 sm:pr-0">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-primary/15 bg-white p-1.5 shadow-sm sm:h-16 sm:w-16">
                <Image
                  src="/brand-mark-logo.png"
                  alt="Pathibhara Institute logo"
                  width={444}
                  height={444}
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[0.7rem] font-bold uppercase tracking-[0.18em] text-primary sm:text-sm">
                  Pathibhara Institute
                </p>
                <p className="font-display text-base font-semibold leading-tight text-ink sm:text-lg">
                  of Training and Skills
                </p>
                <p className="mt-1 text-[0.6rem] uppercase leading-relaxed tracking-[0.13em] text-muted">
                  Thana Road, Damak-6, Jhapa, Nepal
                </p>
              </div>
              <div className="hidden shrink-0 text-right sm:mr-9 sm:block">
                <p className="text-[0.56rem] font-semibold uppercase tracking-[0.2em] text-muted">Ref. No.</p>
                <p className="mt-1 font-mono text-[0.66rem] font-semibold text-ink">{refNo}</p>
                <p className="mt-2 text-[0.56rem] font-semibold uppercase tracking-[0.2em] text-muted">Date</p>
                <p className="mt-1 text-[0.66rem] font-medium text-ink">{formatDate(issuedAt)}</p>
              </div>
            </div>

            <div className="mt-5 text-center">
              <div className="flex items-center justify-center gap-3">
                <span className="h-px w-9 bg-accent/60 sm:w-14" />
                <h2 className="font-display text-xl font-bold uppercase tracking-[0.3em] text-ink sm:text-2xl">
                  Notice
                </h2>
                <span className="h-px w-9 bg-accent/60 sm:w-14" />
              </div>
              <p className="mt-1 text-[0.58rem] uppercase tracking-[0.24em] text-muted">Official announcement</p>
            </div>
          </header>

          <div className="mt-3 flex items-center justify-between gap-2 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-muted sm:hidden">
            <span>{refNo}</span>
            <span className="inline-flex items-center gap-1">
              <CalendarDays size={10} /> {formatDate(issuedAt)}
            </span>
          </div>

          <div className="mt-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge badge-warm">{active.category || "General notice"}</span>
              {active.is_pinned ? (
                <span className="badge badge-info">
                  <Pin size={10} /> Pinned
                </span>
              ) : active.priority > 0 ? (
                <span className="badge badge-danger">Priority notice</span>
              ) : null}
            </div>

            <h3 className="mt-4 font-display text-2xl font-bold leading-snug text-ink">{active.title}</h3>

            <div className="mt-3 flex items-center gap-2" aria-hidden>
              <span className="h-px flex-1 bg-line" />
              <span className="h-1.5 w-1.5 rotate-45 bg-accent" />
              <span className="h-px w-10 bg-accent/60" />
            </div>

            <div className={cn("mt-5 gap-5", active.image && "grid sm:grid-cols-[1fr_190px]")}>
              <div>
                <p className="text-[0.92rem] leading-7 text-body">{description}</p>

                {active.attachment ? (
                  <a
                    href={active.attachment}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 flex items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-dashed border-primary/25 bg-white/60 px-3.5 py-3 transition hover:border-primary/50 hover:bg-white"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-xs)] bg-accent-soft text-primary">
                        <FileText size={16} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[0.68rem] font-semibold uppercase tracking-wide text-muted">
                          Attachment
                        </span>
                        <span className="block truncate text-xs font-medium text-ink">Download official document</span>
                      </span>
                    </span>
                    <Download size={15} className="shrink-0 text-primary" />
                  </a>
                ) : null}
              </div>

              {active.image ? (
                <figure className="rounded-[var(--radius-sm)] border border-line bg-white p-1.5 shadow-sm sm:mt-0">
                  <SmartImage
                    src={active.image}
                    alt={active.title}
                    className="h-40 w-full rounded-[2px] sm:h-32"
                    sizes="(max-width: 768px) 100vw, 190px"
                  />
                  <figcaption className="px-1 pt-1.5 text-center text-[0.55rem] uppercase tracking-[0.12em] text-muted">
                    Notice attachment
                  </figcaption>
                </figure>
              ) : null}
            </div>
          </div>

          <footer className="mt-7 flex flex-col gap-5 border-t border-dashed border-primary/25 pt-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="text-[0.68rem] leading-relaxed text-muted">
              <p className="font-mono text-[0.58rem] uppercase tracking-[0.18em]">Issued by</p>
              <p className="mt-1 font-display text-sm font-semibold text-ink">Administration Office</p>
              <p>Pathibhara Institute of Training and Skills</p>
              <p>Thana Road, Damak-6, Jhapa, Nepal</p>
            </div>

            <div className="flex items-center gap-3 sm:flex-col sm:gap-1.5">
              <div className="relative flex h-20 w-20 rotate-[-7deg] items-center justify-center rounded-full border-2 border-primary/35 bg-white/50 p-1">
                <div className="flex h-full w-full flex-col items-center justify-center rounded-full border border-dashed border-primary/30 text-center">
                  <Image
                    src="/brand-mark-logo.png"
                    alt=""
                    width={444}
                    height={444}
                    className="h-5 w-5 object-contain opacity-60"
                  />
                  <span className="mt-0.5 text-[0.4rem] font-bold uppercase tracking-[0.16em] text-primary/60">
                    Official
                  </span>
                  <span className="text-[0.34rem] uppercase tracking-[0.1em] text-primary/45">Institute</span>
                </div>
              </div>
              <p className="text-[0.55rem] uppercase tracking-[0.14em] text-muted sm:text-center">
                Authorized
                <br className="hidden sm:block" /> signature
              </p>
            </div>
          </footer>

          <div className="mt-6 flex flex-col gap-3 border-t border-line/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <Link href={`/notices/${active.slug}`} onClick={() => close(false)} className="btn btn-primary btn-sm">
                Read full notice <ArrowRight size={14} />
              </Link>
              <button type="button" onClick={() => close(true)} className="btn btn-ghost btn-sm">
                Remind me later
              </button>
            </div>
            <button
              type="button"
              onClick={dismissForever}
              className="text-left text-[0.68rem] font-medium text-muted underline-offset-4 transition hover:text-ink hover:underline sm:text-right"
            >
              Don&apos;t show again
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
