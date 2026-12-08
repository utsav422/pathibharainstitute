"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { GraduationCap, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { adminApi } from "@/lib/admin-api";
import { getErrorMessage } from "@/lib/api-client";
import { AdminPageHeader, AdminCard, StatusPill, TableSkeleton } from "@/components/admin/admin-ui";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/providers/toast-provider";
import { formatDateShort } from "@/lib/utils";

export default function AdminCoursesPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState<{ id: string; title: string } | null>(null);

  const coursesQuery = useQuery({
    queryKey: ["admin-courses", { search, status, page }],
    queryFn: () => adminApi.courses.list({ search, status, page, page_size: 15 }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => adminApi.courses.remove(id),
    onSuccess: () => {
      toast.success("Course deleted", "The course has been removed from the website.");
      setDeleting(null);
      queryClient.invalidateQueries({ queryKey: ["admin-courses"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (error) => toast.error("Could not delete", getErrorMessage(error)),
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Courses"
        description="Manage training programmes, modules and publication status."
        actions={
          <Link href="/admin/courses/new" className="btn btn-primary btn-sm">
            <Plus size={15} /> New course
          </Link>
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
              placeholder="Search courses..."
            />
          </div>
          <div className="flex items-center gap-2">
            {["", "published", "draft"].map((value) => (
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

        {coursesQuery.isLoading ? (
          <TableSkeleton rows={8} cols={5} />
        ) : coursesQuery.data?.items.length ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-[0.68rem] uppercase tracking-wide text-muted">
                    <th className="px-5 py-3 font-semibold">Course</th>
                    <th className="px-5 py-3 font-semibold">Category</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Order</th>
                    <th className="px-5 py-3 font-semibold">Updated</th>
                    <th className="px-5 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {coursesQuery.data.items.map((course) => (
                    <tr key={course.id} className="group transition hover:bg-canvas/60">
                      <td className="px-5 py-3.5">
                        <Link href={`/admin/courses/${course.id}`} className="flex items-center gap-2 font-medium text-ink hover:text-primary">
                          {course.is_featured ? <Star size={13} className="shrink-0 fill-warm text-gold" /> : null}
                          <span className="line-clamp-1">{course.title}</span>
                        </Link>
                        <p className="mt-0.5 line-clamp-1 text-xs text-muted">{course.slug}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-muted">{course.category?.name || "—"}</td>
                      <td className="px-5 py-3.5">
                        <StatusPill status={course.is_published ? "published" : "draft"} />
                      </td>
                      <td className="px-5 py-3.5 text-xs text-muted">{course.display_order}</td>
                      <td className="px-5 py-3.5 text-xs text-muted">{formatDateShort(course.updated_at)}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/admin/courses/${course.id}`}
                            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-muted transition hover:bg-accent-soft hover:text-primary"
                            aria-label={`Edit ${course.title}`}
                          >
                            <Pencil size={15} />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleting({ id: course.id, title: course.title })}
                            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-muted transition hover:bg-danger-soft hover:text-danger"
                            aria-label={`Delete ${course.title}`}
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
                {coursesQuery.data.meta.total} course{coursesQuery.data.meta.total === 1 ? "" : "s"} total
              </p>
              <Pagination page={coursesQuery.data.meta.page} totalPages={coursesQuery.data.meta.pages} onPageChange={setPage} />
            </div>
          </>
        ) : (
          <EmptyState
            icon={GraduationCap}
            title="No courses found"
            description="Create your first course or adjust the filters to see existing programmes."
            className="border-0"
            action={
              <Link href="/admin/courses/new" className="btn btn-primary btn-sm">
                <Plus size={14} /> New course
              </Link>
            }
          />
        )}
      </AdminCard>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this course?"
        description={
          deleting
            ? `“${deleting.title}” will be removed from the website. This action is recorded in the audit log.`
            : undefined
        }
        confirmLabel="Delete course"
        loading={remove.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
      />
    </div>
  );
}
