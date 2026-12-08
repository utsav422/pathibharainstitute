"use client";

import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { BookOpen, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { publicApi } from "@/lib/public-api";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { SmartImage } from "@/components/ui/smart-image";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function BlogBrowser({ initialCategory }: { initialCategory?: string }) {
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [category, setCategory] = useState(initialCategory || "");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebounced(search);
      setPage(1);
    }, 320);
    return () => window.clearTimeout(timer);
  }, [search]);

  const categoriesQuery = useQuery({ queryKey: ["blog-categories"], queryFn: publicApi.blogCategories });
  const postsQuery = useQuery({
    queryKey: ["blog-browser", { category, search: debounced, page }],
    queryFn: () =>
      publicApi.blogs({
        page,
        page_size: 9,
        category: category || undefined,
        search: debounced || undefined,
      }),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="container-page py-12 sm:py-16">
      <div className="flex flex-col gap-5 border-b border-line pb-8">
        <div className="relative w-full sm:max-w-xs">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search articles..."
            className="input pl-10"
            aria-label="Search articles"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setCategory("");
              setPage(1);
            }}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
              !category
                ? "border-primary bg-primary text-white"
                : "border-line bg-surface text-body hover:border-primary hover:text-primary"
            )}
          >
            All Topics
          </button>
          {categoriesQuery.data?.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setCategory(cat.slug);
                setPage(1);
              }}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
                category === cat.slug
                  ? "border-primary bg-primary text-white"
                  : "border-line bg-surface text-body hover:border-primary hover:text-primary"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {postsQuery.isLoading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface">
              <div className="skeleton aspect-[16/10] w-full" />
              <div className="space-y-3 p-6">
                <div className="skeleton h-5 w-3/4" />
                <div className="skeleton h-3 w-full" />
                <div className="skeleton h-3 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : postsQuery.data && postsQuery.data.items.length ? (
        <>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {postsQuery.data.items.map((post) => (
              <article
                key={post.id}
                className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[var(--shadow-card)]"
              >
                <Link href={`/blog/${post.slug}`} className="relative block overflow-hidden">
                  <SmartImage
                    src={post.cover_image}
                    alt={post.title}
                    className="aspect-[16/10] w-full transition duration-500 group-hover:scale-[1.04]"
                  />
                  {post.category ? (
                    <span className="absolute left-4 top-4 rounded-full bg-ink/85 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-wide text-white backdrop-blur">
                      {post.category.name}
                    </span>
                  ) : null}
                </Link>
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <div className="flex items-center gap-2 text-xs text-muted">
                    {post.published_at ? <time dateTime={post.published_at}>{formatDate(post.published_at)}</time> : null}
                    {post.author_name ? <span>· {post.author_name}</span> : null}
                  </div>
                  <h2 className="mt-2 font-display text-lg font-bold leading-snug text-ink transition group-hover:text-primary">
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h2>
                  {post.excerpt ? <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{post.excerpt}</p> : null}
                  <Link
                    href={`/blog/${post.slug}`}
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
                  >
                    Read article <span aria-hidden>→</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <Pagination
            page={postsQuery.data.meta.page}
            totalPages={postsQuery.data.meta.pages}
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
            icon={BookOpen}
            title="No articles found"
            description="Try a different search term or topic. New articles are published regularly."
            action={
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSearch("");
                  setCategory("");
                  setPage(1);
                }}
              >
                Clear filters
              </button>
            }
          />
        </div>
      )}
    </div>
  );
}
