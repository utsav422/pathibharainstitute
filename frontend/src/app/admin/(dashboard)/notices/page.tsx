"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Pencil, Pin, Plus, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { adminApi } from "@/lib/admin-api";
import { getErrorMessage } from "@/lib/api-client";
import { AdminPageHeader, AdminCard, StatusPill, TableSkeleton } from "@/components/admin/admin-ui";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/providers/toast-provider";
import { formatDateShort } from "@/lib/utils";

export default function AdminNoticesPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState<{ id: string; title: string } | null>(null);

  const noticesQuery = useQuery({
    queryKey: ["admin-notices", { search, status, page }],
    queryFn: () => adminApi.notices.list({ search, status, page, page_size: 15 }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => adminApi.notices.remove(id),
    onSuccess: () => {
      toast.success("Notice deleted");
      setDeleting(null);
      queryClient.invalidateQueries({ queryKey: ["admin-notices"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (error) => toast.error("Could not delete", getErrorMessage(error)),
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Notices"
        description="Publish announcements, control pinned notices and manage the website popup."
        actions={
          <Link href="/admin/notices/new" className="btn btn-primary btn-sm">
            <Plus size={15} /> New notice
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
              placeholder="Search notices..."
            />
          </div>
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className="select w-auto py-2 text-sm"
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {noticesQuery.isLoading ? (
          <TableSkeleton rows={7} cols={5} />
        ) : noticesQuery.data?.items.length ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-[0.68rem] uppercase tracking-wide text-muted">
                    <th className="px-5 py-3 font-semibold">Notice</th>
                    <th className="px-5 py-3 font-semibold">Category</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Published</th>
                    <th className="px-5 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {noticesQuery.data.items.map((notice) => (
                    <tr key={notice.id} className="transition hover:bg-canvas/60">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          {notice.is_pinned ? <Pin size={13} className="shrink-0 text-primary" /> : null}
                          <Link href={`/admin/notices/${notice.id}`} className="font-medium text-ink hover:text-primary">
                            {notice.title}
                          </Link>
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[0.68rem] text-muted">
                          {notice.show_as_popup ? <span className="badge badge-info">Popup</span> : null}
                          {notice.priority > 0 ? <span className="badge badge-warning">Priority {notice.priority}</span> : null}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-muted">{notice.category || "—"}</td>
                      <td className="px-5 py-3.5">
                        <StatusPill status={notice.is_active ? "active" : "inactive"} />
                      </td>
                      <td className="px-5 py-3.5 text-xs text-muted">
                        {notice.published_at ? formatDateShort(notice.published_at) : "—"}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/admin/notices/${notice.id}`}
                            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-muted transition hover:bg-accent-soft hover:text-primary"
                            aria-label={`Edit ${notice.title}`}
                          >
                            <Pencil size={15} />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleting({ id: notice.id, title: notice.title })}
                            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-muted transition hover:bg-danger-soft hover:text-danger"
                            aria-label={`Delete ${notice.title}`}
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
              <p className="text-xs text-muted">{noticesQuery.data.meta.total} notices total</p>
              <Pagination page={noticesQuery.data.meta.page} totalPages={noticesQuery.data.meta.pages} onPageChange={setPage} />
            </div>
          </>
        ) : (
          <EmptyState
            icon={Bell}
            title="No notices found"
            description="Publish a notice to keep visitors informed."
            className="border-0"
            action={
              <Link href="/admin/notices/new" className="btn btn-primary btn-sm">
                <Plus size={14} /> New notice
              </Link>
            }
          />
        )}
      </AdminCard>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this notice?"
        description={deleting ? `“${deleting.title}” will be removed from the website.` : undefined}
        confirmLabel="Delete notice"
        loading={remove.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
      />
    </div>
  );
}
