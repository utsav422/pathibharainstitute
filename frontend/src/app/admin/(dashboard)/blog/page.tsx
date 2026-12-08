"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Newspaper, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { adminApi } from "@/lib/admin-api";
import { getErrorMessage } from "@/lib/api-client";
import { AdminPageHeader, AdminCard, StatusPill, TableSkeleton } from "@/components/admin/admin-ui";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/providers/toast-provider";
import { formatDateShort } from "@/lib/utils";

export default function AdminBlogPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState<{ id: string; title: string } | null>(null);

  const postsQuery = useQuery({
    queryKey: ["admin-blogs", { search, status, page }],
    queryFn: () => adminApi.blogs.list({ search, status, page, page_size: 15 }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => adminApi.blogs.remove(id),
    onSuccess: () => {
      toast.success("Article deleted");
      setDeleting(null);
      queryClient.invalidateQueries({ queryKey: ["admin-blogs"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (error) => toast.error("Could not delete", getErrorMessage(error)),
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Blog posts"
        description="Write and publish articles, updates and practical guides."
        actions={
          <Link href="/admin/blog/new" className="btn btn-primary btn-sm">
            <Plus size={15} /> New article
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
              placeholder="Search articles..."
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
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="scheduled">Scheduled</option>
          </select>
        </div>

        {postsQuery.isLoading ? (
          <TableSkeleton rows={7} cols={5} />
        ) : postsQuery.data?.items.length ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-[0.68rem] uppercase tracking-wide text-muted">
                    <th className="px-5 py-3 font-semibold">Title</th>
                    <th className="px-5 py-3 font-semibold">Category</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Published</th>
                    <th className="px-5 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {postsQuery.data.items.map((post) => (
                    <tr key={post.id} className="transition hover:bg-canvas/60">
                      <td className="px-5 py-3.5">
                        <Link href={`/admin/blog/${post.id}`} className="font-medium text-ink hover:text-primary">
                          {post.title}
                        </Link>
                        <p className="mt-0.5 text-xs text-muted">{post.author_name || post.slug}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-muted">{post.category?.name || "—"}</td>
                      <td className="px-5 py-3.5">
                        <StatusPill status={post.status} />
                      </td>
                      <td className="px-5 py-3.5 text-xs text-muted">
                        {post.published_at ? formatDateShort(post.published_at) : "—"}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/admin/blog/${post.id}`}
                            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-muted transition hover:bg-accent-soft hover:text-primary"
                            aria-label={`Edit ${post.title}`}
                          >
                            <Pencil size={15} />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleting({ id: post.id, title: post.title })}
                            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-muted transition hover:bg-danger-soft hover:text-danger"
                            aria-label={`Delete ${post.title}`}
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
              <p className="text-xs text-muted">{postsQuery.data.meta.total} articles total</p>
              <Pagination page={postsQuery.data.meta.page} totalPages={postsQuery.data.meta.pages} onPageChange={setPage} />
            </div>
          </>
        ) : (
          <EmptyState
            icon={Newspaper}
            title="No articles found"
            description="Write your first article or adjust the filters."
            className="border-0"
            action={
              <Link href="/admin/blog/new" className="btn btn-primary btn-sm">
                <Plus size={14} /> New article
              </Link>
            }
          />
        )}
      </AdminCard>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this article?"
        description={deleting ? `“${deleting.title}” will be removed from the website.` : undefined}
        confirmLabel="Delete article"
        loading={remove.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
      />
    </div>
  );
}
