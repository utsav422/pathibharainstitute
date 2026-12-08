"use client";

import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { Bell, CalendarDays, Download, Megaphone, Pin, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { publicApi } from "@/lib/public-api";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDateShort } from "@/lib/utils";
import type { Notice } from "@/lib/types";

function NoticeRow({ notice }: { notice: Notice }) {
  return (
    <article className="group relative overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface p-5 transition hover:border-primary/30 hover:shadow-[var(--shadow-card)] sm:p-6">
      {notice.priority > 0 ? <span className="absolute inset-y-0 left-0 w-1 bg-warm" /> : null}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {notice.is_pinned ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-wide text-primary">
                <Pin size={10} /> Pinned
              </span>
            ) : null}
            {notice.category ? (
              <span className="rounded-full bg-accent-soft px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-wide text-primary">
                {notice.category}
              </span>
            ) : null}
            {notice.priority > 0 ? (
              <span className="rounded-full bg-warm px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-wide text-primary-dark">
                Important
              </span>
            ) : null}
          </div>
          <h2 className="mt-2.5 font-display text-lg font-bold leading-snug text-ink">
            <Link href={`/notices/${notice.slug}`} className="after:absolute after:inset-0">
              {notice.title}
            </Link>
          </h2>
          {notice.short_description ? (
            <p className="mt-1.5 line-clamp-2 max-w-2xl text-sm leading-relaxed text-muted">{notice.short_description}</p>
          ) : null}
          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted">
            {notice.published_at ? (
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays size={13} /> {formatDateShort(notice.published_at)}
              </span>
            ) : null}
            {notice.attachment ? (
              <span className="inline-flex items-center gap-1.5 text-primary">
                <Download size={13} /> Attachment available
              </span>
            ) : null}
          </div>
        </div>
        <span className="relative z-10 hidden shrink-0 items-center gap-1.5 text-sm font-semibold text-primary group-hover:underline sm:inline-flex">
          Read notice <span aria-hidden>→</span>
        </span>
      </div>
    </article>
  );
}

export function NoticesBrowser() {
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebounced(search);
      setPage(1);
    }, 320);
    return () => window.clearTimeout(timer);
  }, [search]);

  const noticesQuery = useQuery({
    queryKey: ["notices-browser", { search: debounced, page }],
    queryFn: () => publicApi.notices({ page, page_size: 10, search: debounced || undefined }),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="container-page py-12 sm:py-16">
      <div className="flex flex-col gap-4 border-b border-line pb-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notices..."
            className="input pl-10"
            aria-label="Search notices"
          />
        </div>
        {noticesQuery.data ? (
          <p className="text-sm text-muted">
            <span className="font-semibold text-ink">{noticesQuery.data.meta.total}</span> notice
            {noticesQuery.data.meta.total === 1 ? "" : "s"} available
          </p>
        ) : null}
      </div>

      {noticesQuery.isLoading ? (
        <div className="mt-8 space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-[var(--radius-lg)] border border-line bg-surface p-6">
              <div className="skeleton h-5 w-3/5" />
              <div className="mt-3 skeleton h-3 w-full" />
              <div className="mt-2 skeleton h-3 w-2/3" />
            </div>
          ))}
        </div>
      ) : noticesQuery.data && noticesQuery.data.items.length ? (
        <>
          <div className="mt-8 space-y-4">
            {noticesQuery.data.items.map((notice) => (
              <NoticeRow key={notice.id} notice={notice} />
            ))}
          </div>
          <Pagination
            page={noticesQuery.data.meta.page}
            totalPages={noticesQuery.data.meta.pages}
            onPageChange={(p) => {
              setPage(p);
              window.scrollTo({ top: 240, behavior: "smooth" });
            }}
            className="mt-12"
          />
        </>
      ) : (
        <div className="mt-8">
          <EmptyState
            icon={Bell}
            title="No notices found"
            description="There are no notices matching your search right now. Please check back later for updates from the institute."
            action={
              search ? (
                <button type="button" className="btn btn-secondary" onClick={() => setSearch("")}>
                  Clear search
                </button>
              ) : undefined
            }
          />
        </div>
      )}

      <div className="mt-10 flex items-start gap-3 rounded-[var(--radius-lg)] border border-line bg-accent-soft p-5">
        <Megaphone size={18} className="mt-0.5 shrink-0 text-primary" />
        <p className="text-sm leading-relaxed text-body">
          For admission and programme announcements, please also contact the institute directly. Notices published here
          are official updates from Pathibhara Institute of Training and Skills.
        </p>
      </div>
    </div>
  );
}
