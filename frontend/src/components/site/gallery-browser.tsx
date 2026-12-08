"use client";

import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, ImageIcon, Play, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { publicApi } from "@/lib/public-api";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { SmartImage } from "@/components/ui/smart-image";
import type { GalleryMedia } from "@/lib/types";
import { cn, resolveMediaUrl } from "@/lib/utils";

function MediaTile({ item, onOpen }: { item: GalleryMedia; onOpen: () => void }) {
  const isVideo = item.media_type === "video";
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group relative block w-full overflow-hidden rounded-[var(--radius-md)] border border-line bg-ink/5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      aria-label={item.title || item.caption || "Open gallery image"}
    >
      {!isVideo ? (
        <SmartImage
          src={item.thumbnail_url || item.url}
          alt={item.alt_text || item.title || "Gallery image"}
          className="aspect-[4/3] w-full transition duration-500 group-hover:scale-[1.05]"
        />
      ) : (
        <div className="relative flex aspect-[4/3] w-full items-center justify-center bg-ink">
          {item.thumbnail_url ? (
            <SmartImage src={item.thumbnail_url} alt={item.title || "Video"} className="absolute inset-0 h-full w-full opacity-70" />
          ) : null}
          <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition group-hover:scale-110 group-hover:bg-primary">
            <Play size={20} fill="currentColor" />
          </span>
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
      {item.title || item.caption ? (
        <div className="absolute inset-x-0 bottom-0 translate-y-2 p-3 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <p className="line-clamp-2 text-xs font-medium text-white">{item.title || item.caption}</p>
        </div>
      ) : null}
    </button>
  );
}

export function GalleryBrowser({ initialCategory }: { initialCategory?: string }) {
  const [category, setCategory] = useState(initialCategory || "");
  const [page, setPage] = useState(1);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const categoriesQuery = useQuery({ queryKey: ["gallery-categories"], queryFn: publicApi.galleryCategories });
  const mediaQuery = useQuery({
    queryKey: ["gallery-browser", { category, page }],
    queryFn: () => publicApi.gallery({ page, page_size: 24, category: category || undefined }),
    placeholderData: keepPreviousData,
  });

  const items = mediaQuery.data?.items ?? [];
  const active = activeIndex !== null ? items[activeIndex] : null;

  const close = useCallback(() => setActiveIndex(null), []);
  const move = useCallback(
    (direction: number) => {
      setActiveIndex((current) => {
        if (current === null || items.length === 0) return current;
        return (current + direction + items.length) % items.length;
      });
    },
    [items.length]
  );

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") move(1);
      if (event.key === "ArrowLeft") move(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [activeIndex, close, move]);

  return (
    <div className="container-page py-12 sm:py-16">
      <div className="flex flex-wrap gap-2 border-b border-line pb-8">
        <button
          type="button"
          onClick={() => {
          setCategory("");
          setPage(1);
          setActiveIndex(null);
        }}
          className={cn(
            "rounded-full border px-4 py-1.5 text-xs font-medium transition",
            !category
              ? "border-primary bg-primary text-white"
              : "border-line bg-surface text-body hover:border-primary hover:text-primary"
          )}
        >
          All Photos
        </button>
        {categoriesQuery.data?.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => {
            setCategory(cat.slug);
            setPage(1);
            setActiveIndex(null);
          }}
            className={cn(
              "rounded-full border px-4 py-1.5 text-xs font-medium transition",
              category === cat.slug
                ? "border-primary bg-primary text-white"
                : "border-line bg-surface text-body hover:border-primary hover:text-primary"
            )}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {mediaQuery.isLoading ? (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="skeleton aspect-[4/3] w-full rounded-[var(--radius-md)]" />
          ))}
        </div>
      ) : items.length ? (
        <>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {items.map((item, index) => (
              <MediaTile key={item.id} item={item} onOpen={() => setActiveIndex(index)} />
            ))}
          </div>
          <Pagination
            page={mediaQuery.data!.meta.page}
            totalPages={mediaQuery.data!.meta.pages}
            onPageChange={(p) => {
              setPage(p);
              setActiveIndex(null);
              window.scrollTo({ top: 240, behavior: "smooth" });
            }}
            className="mt-12"
          />
        </>
      ) : (
        <div className="mt-8">
          <EmptyState
            icon={ImageIcon}
            title="No photos yet"
            description="We are preparing our gallery. Please check back soon or follow us for updates from the institute."
          />
        </div>
      )}

      {active ? (
        <div
          className="fixed inset-0 z-[90] flex flex-col bg-ink/95 p-4 backdrop-blur-sm sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={active.title || "Gallery viewer"}
          onClick={close}
        >
          <div className="flex items-center justify-between text-white">
            <p className="text-xs uppercase tracking-[0.18em] text-white/75">
              {activeIndex! + 1} / {items.length}
            </p>
            <button
              type="button"
              onClick={close}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
              aria-label="Close gallery"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex min-h-0 flex-1 items-center justify-center gap-4 py-4" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => move(-1)}
              className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:flex"
              aria-label="Previous image"
            >
              <ChevronLeft size={22} />
            </button>

            <figure className="flex max-h-full min-w-0 flex-col items-center">
              {active.media_type === "video" ? (
                <video
                  key={active.id}
                  src={resolveMediaUrl(active.video_url || active.url) || undefined}
                  controls
                  autoPlay
                  className="max-h-[76vh] max-w-full rounded-[var(--radius-sm)] bg-black"
                />
              ) : (
                <SmartImage
                  src={active.url}
                  alt={active.alt_text || active.title || "Gallery image"}
                  className="max-h-[76vh] max-w-full rounded-[var(--radius-sm)] object-contain"
                  sizes="90vw"
                  priority
                />
              )}
              {active.title || active.caption ? (
                <figcaption className="mt-4 max-w-2xl text-center text-sm text-white/70">
                  {active.title ? <span className="font-medium text-white">{active.title}</span> : null}
                  {active.title && active.caption ? " — " : null}
                  {active.caption}
                </figcaption>
              ) : null}
            </figure>

            <button
              type="button"
              onClick={() => move(1)}
              className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:flex"
              aria-label="Next image"
            >
              <ChevronRight size={22} />
            </button>
          </div>

          <div className="flex justify-center gap-3 sm:hidden">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                move(-1);
              }}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white"
              aria-label="Previous image"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                move(1);
              }}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white"
              aria-label="Next image"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
