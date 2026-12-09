"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Briefcase, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { adminApi } from "@/lib/admin-api";
import { getErrorMessage } from "@/lib/api-client";
import { AdminPageHeader, AdminCard, StatusPill, TableSkeleton } from "@/components/admin/admin-ui";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/providers/toast-provider";
import { formatDateShort } from "@/lib/utils";

export default function AdminCareersPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState<{ id: string; title: string } | null>(null);

  const careersQuery = useQuery({
    queryKey: ["admin-careers", { search, status, page }],
    queryFn: () => adminApi.careers.list({ search, status, page, page_size: 15 }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => adminApi.careers.remove(id),
    onSuccess: () => {
      toast.success("Career deleted", "The opening has been removed from the website.");
      setDeleting(null);
      queryClient.invalidateQueries({ queryKey: ["admin-careers"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (error) => toast.error("Could not delete", getErrorMessage(error)),
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Careers"
        description="Manage job openings published on the careers page."
        actions={
          <>
            <Link href="/admin/career-applications" className="btn btn-secondary btn-sm">
              <Briefcase size={15} /> Applications
            </Link>
            <Link href="/admin/careers/new" className="btn btn-primary btn-sm">
              <Plus size={15} /> New career
            </Link>
          </>
        }
      />

      <AdminCard>
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              className="input py-2 pl-9 text-sm"
              placeholder="Search careers..."
            />
          </div>
          <div className="flex items-center gap-2">
            {["", "published", "draft", "featured"].map((value) => (
              <button
                key={value || "all"}
                type="button"
                onClick={() => {
                  setStatus(value);
                  setPage(1);
                }}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium capitalize transition ${
                  status === value
                    ? "border-primary bg-primary text-white"
                    : "border-line bg-surface text-body hover:border-primary hover:text-primary"
                }`}
              >
                {value || "All"}
              </button>
            ))}
          </div>
        </div>

        {careersQuery.isLoading ? (
          <TableSkeleton rows={8} cols={6} />
        ) : careersQuery.data?.items.length ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-[0.68rem] uppercase tracking-wide text-muted">
                    <th className="px-5 py-3 font-semibold">Role</th>
                    <th className="px-5 py-3 font-semibold">Department</th>
                    <th className="px-5 py-3 font-semibold">Type</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Deadline</th>
                    <th className="px-5 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {careersQuery.data.items.map((career) => (
                    <tr key={career.id} className="group transition hover:bg-canvas/60">
                      <td className="px-5 py-3.5">
                        <Link
                          href={`/admin/careers/${career.id}`}
                          className="flex items-center gap-2 font-medium text-ink hover:text-primary"
                        >
                          {career.is_featured ? <Star size={13} className="shrink-0 fill-warm text-gold" /> : null}
                          <span className="line-clamp-1">{career.title}</span>
                        </Link>
                        <p className="mt-0.5 line-clamp-1 text-xs text-muted">
                          {career.location || career.slug}
                          {career.vacancies > 1 ? ` · ${career.vacancies} positions` : ""}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-muted">{career.department || "—"}</td>
                      <td className="px-5 py-3.5 text-xs text-muted">{career.employment_type}</td>
                      <td className="px-5 py-3.5">
                        <StatusPill status={career.is_published ? "published" : "draft"} />
                      </td>
                      <td className="px-5 py-3.5 text-xs text-muted">
                        {career.application_deadline ? formatDateShort(career.application_deadline) : "Open until filled"}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/admin/careers/${career.id}`}
                            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-muted transition hover:bg-accent-soft hover:text-primary"
                            aria-label={`Edit ${career.title}`}
                          >
                            <Pencil size={15} />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleting({ id: career.id, title: career.title })}
                            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-muted transition hover:bg-danger-soft hover:text-danger"
                            aria-label={`Delete ${career.title}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3">
              <p className="text-xs text-muted">
                {careersQuery.data.meta.total} opening{careersQuery.data.meta.total === 1 ? "" : "s"} total
              </p>
              <Pagination page={careersQuery.data.meta.page} totalPages={careersQuery.data.meta.pages} onPageChange={setPage} />
            </div>
          </>
        ) : (
          <EmptyState
            icon={Briefcase}
            title="No careers found"
            description="Create your first job opening or adjust the filters to see existing roles."
            className="border-0"
            action={
              <Link href="/admin/careers/new" className="btn btn-primary btn-sm">
                <Plus size={14} /> New career
              </Link>
            }
          />
        )}
      </AdminCard>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this career?"
        description={
          deleting
            ? `“${deleting.title}” will be removed from the website. Existing applications will be kept. This action is recorded in the audit log.`
            : undefined
        }
        confirmLabel="Delete career"
        loading={remove.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
      />
    </div>
  );
}
