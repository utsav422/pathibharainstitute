"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, Mail, MessageSquare, Phone, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { adminApi } from "@/lib/admin-api";
import { getErrorMessage } from "@/lib/api-client";
import { AdminPageHeader, AdminCard, StatusPill, TableSkeleton } from "@/components/admin/admin-ui";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { useToast } from "@/providers/toast-provider";
import { formatDateTime } from "@/lib/utils";
import type { Inquiry } from "@/lib/types";

const statuses = ["new", "contacted", "in_progress", "closed", "archived"];

export default function AdminInquiriesPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Inquiry | null>(null);
  const [deleting, setDeleting] = useState<Inquiry | null>(null);

  const statsQuery = useQuery({ queryKey: ["admin-inquiry-stats"], queryFn: adminApi.inquiryStats });
  const listQuery = useQuery({
    queryKey: ["admin-inquiries", { status, search, page }],
    queryFn: () => adminApi.inquiries.list({ status, search, page, page_size: 20 }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => adminApi.inquiries.remove(id),
    onSuccess: () => {
      toast.success("Inquiry deleted");
      setDeleting(null);
      setSelected(null);
      queryClient.invalidateQueries({ queryKey: ["admin-inquiries"] });
      queryClient.invalidateQueries({ queryKey: ["admin-inquiry-stats"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (error) => toast.error("Could not delete", getErrorMessage(error)),
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Inquiries" description="Review messages submitted through the website and track follow-up." />

      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <button
          type="button"
          onClick={() => {
            setStatus("");
            setPage(1);
          }}
          className={`rounded-[var(--radius-md)] border p-4 text-left transition ${
            status === "" ? "border-primary bg-accent-soft" : "border-line bg-surface hover:border-primary/30"
          }`}
        >
          <p className="text-[0.65rem] font-semibold uppercase tracking-wide text-muted">All</p>
          <p className="mt-1 font-display text-2xl font-bold text-ink">{statsQuery.data?.total ?? "—"}</p>
        </button>
        {statuses.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => {
              setStatus(value);
              setPage(1);
            }}
            className={`rounded-[var(--radius-md)] border p-4 text-left transition ${
              status === value ? "border-primary bg-accent-soft" : "border-line bg-surface hover:border-primary/30"
            }`}
          >
            <p className="text-[0.65rem] font-semibold uppercase tracking-wide text-muted capitalize">{value.replace("_", " ")}</p>
            <p className="mt-1 font-display text-2xl font-bold text-ink">{statsQuery.data?.by_status[value] ?? 0}</p>
          </button>
        ))}
      </div>

      <AdminCard>
        <div className="border-b border-line p-4">
          <div className="relative w-full sm:max-w-sm">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              className="input py-2 pl-9 text-sm"
              placeholder="Search by name, phone or email..."
            />
          </div>
        </div>

        {listQuery.isLoading ? (
          <TableSkeleton rows={8} cols={5} />
        ) : listQuery.data?.items.length ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-[0.68rem] uppercase tracking-wide text-muted">
                    <th className="px-5 py-3 font-semibold">Person</th>
                    <th className="px-5 py-3 font-semibold">Interest</th>
                    <th className="px-5 py-3 font-semibold">Source</th>
                    <th className="px-5 py-3 font-semibold">Received</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {listQuery.data.items.map((inquiry) => (
                    <tr key={inquiry.id} className="transition hover:bg-canvas/60">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-ink">{inquiry.full_name}</p>
                        <p className="text-xs text-muted">{inquiry.phone}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-muted">
                        {inquiry.course_title || inquiry.service_title || "General inquiry"}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-muted">{inquiry.source || "website"}</td>
                      <td className="px-5 py-3.5 text-xs text-muted">{formatDateTime(inquiry.created_at)}</td>
                      <td className="px-5 py-3.5">
                        <StatusPill status={inquiry.status} />
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setSelected(inquiry)}
                            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-muted transition hover:bg-accent-soft hover:text-primary"
                            aria-label={`View inquiry from ${inquiry.full_name}`}
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleting(inquiry)}
                            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-muted transition hover:bg-danger-soft hover:text-danger"
                            aria-label={`Delete inquiry from ${inquiry.full_name}`}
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
              <p className="text-xs text-muted">{listQuery.data.meta.total} inquiries total</p>
              <Pagination page={listQuery.data.meta.page} totalPages={listQuery.data.meta.pages} onPageChange={setPage} />
            </div>
          </>
        ) : (
          <EmptyState
            icon={Mail}
            title="No inquiries found"
            description="New submissions from the website will appear here."
            className="border-0"
          />
        )}
      </AdminCard>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="Inquiry details" size="lg">
        {selected ? (
          <InquiryDetail
            key={selected.id}
            inquiry={selected}
            onDelete={() => setDeleting(selected)}
            onSaved={() => {
              setSelected(null);
              queryClient.invalidateQueries({ queryKey: ["admin-inquiries"] });
              queryClient.invalidateQueries({ queryKey: ["admin-inquiry-stats"] });
              queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
            }}
          />
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this inquiry?"
        description={deleting ? `The inquiry from ${deleting.full_name} will be permanently deleted.` : undefined}
        confirmLabel="Delete inquiry"
        loading={remove.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
      />
    </div>
  );
}

function InquiryDetail({ inquiry, onSaved, onDelete }: { inquiry: Inquiry; onSaved: () => void; onDelete: () => void }) {
  const toast = useToast();
  const { register, handleSubmit } = useForm({
    defaultValues: { status: inquiry.status, admin_notes: inquiry.admin_notes || "" },
  });

  const mutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) => adminApi.inquiries.update(inquiry.id, payload),
    onSuccess: () => {
      toast.success("Inquiry updated");
      onSaved();
    },
    onError: (error) => toast.error("Could not update inquiry", getErrorMessage(error)),
  });

  return (
    <form onSubmit={handleSubmit((values) => mutation.mutate(values))} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-wide text-muted">Full name</p>
          <p className="mt-1 text-sm font-medium text-ink">{inquiry.full_name}</p>
        </div>
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-wide text-muted">Received</p>
          <p className="mt-1 text-sm text-body">{formatDateTime(inquiry.created_at)}</p>
        </div>
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-wide text-muted">Phone</p>
          <a href={`tel:${inquiry.phone}`} className="mt-1 flex items-center gap-1.5 text-sm text-primary hover:underline">
            <Phone size={13} /> {inquiry.phone}
          </a>
        </div>
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-wide text-muted">Email</p>
          {inquiry.email ? (
            <a href={`mailto:${inquiry.email}`} className="mt-1 flex items-center gap-1.5 text-sm text-primary hover:underline">
              <Mail size={13} /> {inquiry.email}
            </a>
          ) : (
            <p className="mt-1 text-sm text-muted">Not provided</p>
          )}
        </div>
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-wide text-muted">Course</p>
          <p className="mt-1 text-sm text-body">{inquiry.course_title || "—"}</p>
        </div>
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-wide text-muted">Service</p>
          <p className="mt-1 text-sm text-body">{inquiry.service_title || "—"}</p>
        </div>
      </div>

      <div className="rounded-[var(--radius-md)] border border-line bg-canvas/60 p-4">
        <p className="flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-wide text-muted">
          <MessageSquare size={12} /> Message
        </p>
        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-body">{inquiry.message || "No message provided."}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-[200px_1fr]">
        <div>
          <label className="label">Status</label>
          <select className="select" {...register("status")}>
            {statuses.map((value) => (
              <option key={value} value={value} className="capitalize">
                {value.replace("_", " ")}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Internal notes</label>
          <textarea className="textarea" rows={3} {...register("admin_notes")} placeholder="Follow-up notes (visible to staff only)" />
        </div>
      </div>

      <div className="flex flex-wrap justify-between gap-2 border-t border-line pt-4">
        <Button type="button" variant="secondary" className="!text-danger" onClick={onDelete}>
          <Trash2 size={15} /> Delete
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Saving..." : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
