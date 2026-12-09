"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Briefcase, Eye, FileText, Mail, Phone, Search, Trash2 } from "lucide-react";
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
import type { CareerApplication } from "@/lib/types";

const statuses = ["new", "reviewed", "shortlisted", "interview", "hired", "rejected", "archived"];

export default function AdminCareerApplicationsPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<CareerApplication | null>(null);
  const [deleting, setDeleting] = useState<CareerApplication | null>(null);

  const statsQuery = useQuery({ queryKey: ["admin-career-application-stats"], queryFn: adminApi.careerApplicationStats });
  const listQuery = useQuery({
    queryKey: ["admin-career-applications", { status, search, page }],
    queryFn: () => adminApi.careerApplications.list({ status, search, page, page_size: 20 }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => adminApi.careerApplications.remove(id),
    onSuccess: () => {
      toast.success("Application deleted");
      setDeleting(null);
      setSelected(null);
      queryClient.invalidateQueries({ queryKey: ["admin-career-applications"] });
      queryClient.invalidateQueries({ queryKey: ["admin-career-application-stats"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (error) => toast.error("Could not delete", getErrorMessage(error)),
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Career applications"
        description="Review applications submitted through the careers page and track their progress."
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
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
            <p className="text-[0.65rem] font-semibold uppercase tracking-wide text-muted capitalize">{value}</p>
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
              placeholder="Search by name, email or role..."
            />
          </div>
        </div>

        {listQuery.isLoading ? (
          <TableSkeleton rows={8} cols={5} />
        ) : listQuery.data?.items.length ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-[0.68rem] uppercase tracking-wide text-muted">
                    <th className="px-5 py-3 font-semibold">Applicant</th>
                    <th className="px-5 py-3 font-semibold">Role</th>
                    <th className="px-5 py-3 font-semibold">Experience</th>
                    <th className="px-5 py-3 font-semibold">Applied</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {listQuery.data.items.map((application) => (
                    <tr key={application.id} className="transition hover:bg-canvas/60">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-ink">{application.full_name}</p>
                        <p className="text-xs text-muted">{application.email}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-muted">{application.career_title || "—"}</td>
                      <td className="px-5 py-3.5 text-xs text-muted">{application.years_experience || "—"}</td>
                      <td className="px-5 py-3.5 text-xs text-muted">{formatDateTime(application.created_at)}</td>
                      <td className="px-5 py-3.5">
                        <StatusPill status={application.status} />
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setSelected(application)}
                            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-muted transition hover:bg-accent-soft hover:text-primary"
                            aria-label={`View application from ${application.full_name}`}
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleting(application)}
                            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-muted transition hover:bg-danger-soft hover:text-danger"
                            aria-label={`Delete application from ${application.full_name}`}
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
              <p className="text-xs text-muted">{listQuery.data.meta.total} applications total</p>
              <Pagination page={listQuery.data.meta.page} totalPages={listQuery.data.meta.pages} onPageChange={setPage} />
            </div>
          </>
        ) : (
          <EmptyState
            icon={Briefcase}
            title="No applications found"
            description="Applications submitted through the careers page will appear here."
            className="border-0"
          />
        )}
      </AdminCard>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="Application details" size="lg">
        {selected ? (
          <ApplicationDetail
            key={selected.id}
            application={selected}
            onDelete={() => setDeleting(selected)}
            onSaved={() => {
              setSelected(null);
              queryClient.invalidateQueries({ queryKey: ["admin-career-applications"] });
              queryClient.invalidateQueries({ queryKey: ["admin-career-application-stats"] });
              queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
            }}
          />
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this application?"
        description={deleting ? `The application from ${deleting.full_name} will be permanently deleted.` : undefined}
        confirmLabel="Delete application"
        loading={remove.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
      />
    </div>
  );
}

function ApplicationDetail({
  application,
  onSaved,
  onDelete,
}: {
  application: CareerApplication;
  onSaved: () => void;
  onDelete: () => void;
}) {
  const toast = useToast();
  const { register, handleSubmit } = useForm({
    defaultValues: { status: application.status, admin_notes: application.admin_notes || "" },
  });

  const mutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) => adminApi.careerApplications.update(application.id, payload),
    onSuccess: () => {
      toast.success("Application updated");
      onSaved();
    },
    onError: (error) => toast.error("Could not update application", getErrorMessage(error)),
  });

  return (
    <form onSubmit={handleSubmit((values) => mutation.mutate(values))} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-wide text-muted">Applicant</p>
          <p className="mt-1 text-sm font-medium text-ink">{application.full_name}</p>
        </div>
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-wide text-muted">Applied for</p>
          <p className="mt-1 text-sm text-body">{application.career_title || "—"}</p>
        </div>
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-wide text-muted">Phone</p>
          <a href={`tel:${application.phone}`} className="mt-1 flex items-center gap-1.5 text-sm text-primary hover:underline">
            <Phone size={13} /> {application.phone}
          </a>
        </div>
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-wide text-muted">Email</p>
          <a
            href={`mailto:${application.email}`}
            className="mt-1 flex items-center gap-1.5 break-all text-sm text-primary hover:underline"
          >
            <Mail size={13} /> {application.email}
          </a>
        </div>
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-wide text-muted">Location</p>
          <p className="mt-1 text-sm text-body">{application.current_location || "—"}</p>
        </div>
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-wide text-muted">Qualification</p>
          <p className="mt-1 text-sm text-body">{application.highest_qualification || "—"}</p>
        </div>
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-wide text-muted">Experience</p>
          <p className="mt-1 text-sm text-body">{application.years_experience || "—"}</p>
        </div>
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-wide text-muted">Received</p>
          <p className="mt-1 text-sm text-body">{formatDateTime(application.created_at)}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {application.resume_url ? (
          <a
            href={application.resume_url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary btn-sm"
          >
            <FileText size={14} /> View resume
          </a>
        ) : (
          <span className="text-xs text-muted">No resume attached</span>
        )}
        {application.portfolio_url ? (
          <a
            href={application.portfolio_url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary btn-sm"
          >
            <FileText size={14} /> Portfolio
          </a>
        ) : null}
      </div>

      <div className="rounded-[var(--radius-md)] border border-line bg-canvas/60 p-4">
        <p className="flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-wide text-muted">
          <FileText size={12} /> Cover letter
        </p>
        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-body">
          {application.cover_letter || "No cover letter provided."}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-[200px_1fr]">
        <div>
          <label className="label">Status</label>
          <select className="select" {...register("status")}>
            {statuses.map((value) => (
              <option key={value} value={value} className="capitalize">
                {value}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Internal notes</label>
          <textarea className="textarea" rows={3} {...register("admin_notes")} placeholder="Interview notes (visible to staff only)" />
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
