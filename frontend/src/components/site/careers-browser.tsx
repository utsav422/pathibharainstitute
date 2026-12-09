"use client";

import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { Briefcase, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { publicApi } from "@/lib/public-api";
import { CareerCard } from "./career-card";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";

export function CareersBrowser() {
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [department, setDepartment] = useState("");
  const [employmentType, setEmploymentType] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebounced(search);
      setPage(1);
    }, 320);
    return () => window.clearTimeout(timer);
  }, [search]);

  const optionsQuery = useQuery({ queryKey: ["career-options"], queryFn: publicApi.careerOptions });
  const careersQuery = useQuery({
    queryKey: ["careers-browser", { department, employmentType, search: debounced, page }],
    queryFn: () =>
      publicApi.careers({
        page,
        page_size: 9,
        department: department || undefined,
        employment_type: employmentType || undefined,
        search: debounced || undefined,
      }),
    placeholderData: keepPreviousData,
  });

  const departments = optionsQuery.data?.departments ?? [];
  const employmentTypes = optionsQuery.data?.employment_types ?? [];

  return (
    <div className="container-page py-12 sm:py-16">
      <div className="flex flex-col gap-5 border-b border-line pb-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search roles..."
              className="input pl-10"
              aria-label="Search careers"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {employmentTypes.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => {
                  setEmploymentType(employmentType === type ? "" : type);
                  setPage(1);
                }}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
                  employmentType === type
                    ? "border-primary bg-primary text-white"
                    : "border-line bg-surface text-body hover:border-primary hover:text-primary"
                )}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {departments.length ? (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setDepartment("");
                setPage(1);
              }}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
                !department
                  ? "border-primary bg-primary text-white"
                  : "border-line bg-surface text-body hover:border-primary hover:text-primary"
              )}
            >
              All departments
            </button>
            {departments.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setDepartment(item);
                  setPage(1);
                }}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
                  department === item
                    ? "border-primary bg-primary text-white"
                    : "border-line bg-surface text-body hover:border-primary hover:text-primary"
                )}
              >
                {item}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="mt-8 flex items-center justify-between">
        <p className="text-sm text-muted">
          {careersQuery.data ? (
            <>
              Showing <span className="font-semibold text-ink">{careersQuery.data.items.length}</span> of{" "}
              <span className="font-semibold text-ink">{careersQuery.data.meta.total}</span> open roles
            </>
          ) : (
            "Loading open roles..."
          )}
        </p>
        {employmentType || department || search ? (
          <button
            type="button"
            className="text-xs font-semibold text-primary hover:underline"
            onClick={() => {
              setSearch("");
              setDepartment("");
              setEmploymentType("");
              setPage(1);
            }}
          >
            Clear filters
          </button>
        ) : null}
      </div>

      {careersQuery.isLoading ? (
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
      ) : careersQuery.data && careersQuery.data.items.length ? (
        <>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {careersQuery.data.items.map((career, index) => (
              <CareerCard key={career.id} career={career} index={index} />
            ))}
          </div>
          <Pagination
            page={careersQuery.data.meta.page}
            totalPages={careersQuery.data.meta.pages}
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
            icon={Briefcase}
            title="No open roles right now"
            description="There are no positions matching your filters at the moment. Please check back soon or send us your details through the contact page."
            action={
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSearch("");
                  setDepartment("");
                  setEmploymentType("");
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
