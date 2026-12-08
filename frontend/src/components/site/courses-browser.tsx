"use client";

import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { GraduationCap, Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useState } from "react";
import { publicApi } from "@/lib/public-api";
import { CourseCard } from "./course-card";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";

const sorts = [
  { value: "order", label: "Recommended" },
  { value: "newest", label: "Newest" },
  { value: "title", label: "A–Z" },
];

export function CoursesBrowser({ initialCategory }: { initialCategory?: string }) {
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [category, setCategory] = useState(initialCategory || "");
  const [sort, setSort] = useState("order");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebounced(search);
      setPage(1);
    }, 320);
    return () => window.clearTimeout(timer);
  }, [search]);

  const categoriesQuery = useQuery({ queryKey: ["course-categories"], queryFn: publicApi.courseCategories });
  const coursesQuery = useQuery({
    queryKey: ["courses-browser", { category, search: debounced, sort, page }],
    queryFn: () =>
      publicApi.courses({
        page,
        page_size: 9,
        category: category || undefined,
        search: debounced || undefined,
        sort,
      }),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="container-page py-12 sm:py-16">
      <div className="flex flex-col gap-5 border-b border-line pb-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses..."
              className="input pl-10"
              aria-label="Search courses"
            />
          </div>
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={15} className="text-muted" />
            <label htmlFor="course-sort" className="text-xs font-medium text-muted">
              Sort:
            </label>
            <select
              id="course-sort"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="select w-auto py-2 text-sm"
            >
              {sorts.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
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
            All Courses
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

      <div className="mt-8 flex items-center justify-between">
        <p className="text-sm text-muted">
          {coursesQuery.data ? (
            <>
              Showing <span className="font-semibold text-ink">{coursesQuery.data.items.length}</span> of{" "}
              <span className="font-semibold text-ink">{coursesQuery.data.meta.total}</span> courses
            </>
          ) : (
            "Loading courses..."
          )}
        </p>
      </div>

      {coursesQuery.isLoading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface">
              <div className="skeleton aspect-[16/10] w-full" />
              <div className="space-y-3 p-6">
                <div className="skeleton h-5 w-3/4" />
                <div className="skeleton h-3 w-full" />
                <div className="skeleton h-3 w-2/3" />
                <div className="skeleton h-9 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : coursesQuery.data && coursesQuery.data.items.length ? (
        <>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {coursesQuery.data.items.map((course, index) => (
              <CourseCard key={course.id} course={course} index={index} />
            ))}
          </div>
          <Pagination
            page={coursesQuery.data.meta.page}
            totalPages={coursesQuery.data.meta.pages}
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
            icon={GraduationCap}
            title="No courses found"
            description="Try a different search term or category. You can also contact the institute for current course availability."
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
