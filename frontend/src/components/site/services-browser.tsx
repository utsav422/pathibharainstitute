"use client";

import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { HeartHandshake, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { publicApi } from "@/lib/public-api";
import { ServiceCard } from "./service-card";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";

export function ServicesBrowser({ initialCategory }: { initialCategory?: string }) {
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

  const categoriesQuery = useQuery({ queryKey: ["service-categories"], queryFn: publicApi.serviceCategories });
  const servicesQuery = useQuery({
    queryKey: ["services-browser", { category, search: debounced, page }],
    queryFn: () =>
      publicApi.services({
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
            placeholder="Search services..."
            className="input pl-10"
            aria-label="Search services"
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
            All Services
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

      {servicesQuery.isLoading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface">
              <div className="skeleton aspect-[16/9] w-full" />
              <div className="space-y-3 p-6">
                <div className="skeleton h-5 w-3/4" />
                <div className="skeleton h-3 w-full" />
                <div className="skeleton h-3 w-2/3" />
                <div className="skeleton h-9 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : servicesQuery.data && servicesQuery.data.items.length ? (
        <>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {servicesQuery.data.items.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
          <Pagination
            page={servicesQuery.data.meta.page}
            totalPages={servicesQuery.data.meta.pages}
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
            icon={HeartHandshake}
            title="No services found"
            description="Try a different search or category. You can contact the institute to ask about current service availability."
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
