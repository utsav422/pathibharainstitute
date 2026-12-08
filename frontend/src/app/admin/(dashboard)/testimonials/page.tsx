"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Quote, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { adminApi } from "@/lib/admin-api";
import { getErrorMessage } from "@/lib/api-client";
import { AdminPageHeader, AdminCard, TableSkeleton } from "@/components/admin/admin-ui";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ImageInput } from "@/components/admin/image-input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/providers/toast-provider";
import type { Testimonial } from "@/lib/types";

type FormValues = {
  name: string;
  role: string;
  photo: string;
  content: string;
  rating: number;
  is_approved: boolean;
  is_featured: boolean;
  display_order: number;
};

export default function AdminTestimonialsPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<Testimonial | "new" | null>(null);
  const [deleting, setDeleting] = useState<Testimonial | null>(null);

  const listQuery = useQuery({
    queryKey: ["admin-testimonials"],
    queryFn: () => adminApi.testimonials.list({ page_size: 100 }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => adminApi.testimonials.remove(id),
    onSuccess: () => {
      toast.success("Testimonial deleted");
      setDeleting(null);
      queryClient.invalidateQueries({ queryKey: ["admin-testimonials"] });
    },
    onError: (error) => toast.error("Could not delete", getErrorMessage(error)),
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Testimonials"
        description="Approve and feature quotes from students and partners."
        actions={
          <Button size="sm" onClick={() => setEditing("new")}>
            <Plus size={15} /> New testimonial
          </Button>
        }
      />

      {listQuery.isLoading ? (
        <AdminCard>
          <TableSkeleton rows={6} cols={4} />
        </AdminCard>
      ) : listQuery.data?.items.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {listQuery.data.items.map((testimonial) => (
            <AdminCard key={testimonial.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  {testimonial.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={testimonial.photo} alt={testimonial.name} className="h-11 w-11 rounded-full object-cover" />
                  ) : (
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft font-display text-lg font-bold text-primary">
                      {testimonial.name.charAt(0)}
                    </span>
                  )}
                  <div>
                    <p className="font-medium text-ink">{testimonial.name}</p>
                    <p className="text-xs text-muted">{testimonial.role || "Student"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setEditing(testimonial)}
                    className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-muted transition hover:bg-accent-soft hover:text-primary"
                    aria-label={`Edit testimonial from ${testimonial.name}`}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(testimonial)}
                    className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-muted transition hover:bg-danger-soft hover:text-danger"
                    aria-label={`Delete testimonial from ${testimonial.name}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1 text-[var(--color-warning)]">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star
                    key={index}
                    size={13}
                    className={index < testimonial.rating ? "fill-current" : "text-line"}
                  />
                ))}
              </div>
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-body">“{testimonial.content}”</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className={testimonial.is_approved ? "badge badge-success" : "badge badge-muted"}>
                  {testimonial.is_approved ? "Approved" : "Pending"}
                </span>
                {testimonial.is_featured ? <span className="badge badge-info">Featured</span> : null}
                <span className="text-[0.68rem] text-muted">Order {testimonial.display_order}</span>
              </div>
            </AdminCard>
          ))}
        </div>
      ) : (
        <AdminCard>
          <EmptyState
            icon={Quote}
            title="No testimonials yet"
            description="Add quotes from students to build trust on the website."
            className="border-0"
            action={
              <Button size="sm" onClick={() => setEditing("new")}>
                <Plus size={14} /> New testimonial
              </Button>
            }
          />
        </AdminCard>
      )}

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === "new" ? "New testimonial" : "Edit testimonial"}
        size="md"
      >
        {editing !== null ? (
          <TestimonialForm
            key={editing === "new" ? "new" : editing.id}
            testimonial={editing === "new" ? undefined : editing}
            onDone={() => {
              setEditing(null);
              queryClient.invalidateQueries({ queryKey: ["admin-testimonials"] });
            }}
            onCancel={() => setEditing(null)}
          />
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this testimonial?"
        description={deleting ? `The testimonial from ${deleting.name} will be permanently deleted.` : undefined}
        confirmLabel="Delete testimonial"
        loading={remove.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
      />
    </div>
  );
}

function TestimonialForm({
  testimonial,
  onDone,
  onCancel,
}: {
  testimonial?: Testimonial;
  onDone: () => void;
  onCancel: () => void;
}) {
  const toast = useToast();
  const {register, handleSubmit, setValue, control} = useForm<FormValues>({
    defaultValues: {
      name: testimonial?.name || "",
      role: testimonial?.role || "",
      photo: testimonial?.photo || "",
      content: testimonial?.content || "",
      rating: testimonial?.rating ?? 5,
      is_approved: testimonial?.is_approved ?? true,
      is_featured: testimonial?.is_featured ?? false,
      display_order: testimonial?.display_order ?? 0,
    },
  });
  const photo = useWatch({ control, name: "photo" });

  const mutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      testimonial ? adminApi.testimonials.update(testimonial.id, payload) : adminApi.testimonials.create(payload),
    onSuccess: () => {
      toast.success(testimonial ? "Testimonial updated" : "Testimonial created");
      onDone();
    },
    onError: (error) => toast.error("Could not save testimonial", getErrorMessage(error)),
  });

  return (
    <form
      onSubmit={handleSubmit((values) =>
        mutation.mutate({ ...values, rating: Number(values.rating) || 5, display_order: Number(values.display_order) || 0 })
      )}
      className="space-y-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Name *</label>
          <input className="input" {...register("name", { required: true })} />
        </div>
        <div>
          <label className="label">Role</label>
          <input className="input" {...register("role")} placeholder="e.g. Caregiver graduate" />
        </div>
      </div>
      <ImageInput value={photo} onChange={(value) => setValue("photo", value)} label="Photo" />
      <div>
        <label className="label">Testimonial *</label>
        <textarea className="textarea" rows={4} {...register("content", { required: true })} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Rating</label>
          <select className="select" {...register("rating", { valueAsNumber: true })}>
            {[5, 4, 3, 2, 1].map((rating) => (
              <option key={rating} value={rating}>
                {rating} stars
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Display order</label>
          <input type="number" className="input" {...register("display_order", { valueAsNumber: true })} />
        </div>
      </div>
      <div className="flex flex-wrap gap-4">
        <label className="flex items-center gap-2 text-sm text-body">
          <input type="checkbox" className="h-4 w-4 accent-[var(--color-primary)]" {...register("is_approved")} />
          Approved
        </label>
        <label className="flex items-center gap-2 text-sm text-body">
          <input type="checkbox" className="h-4 w-4 accent-[var(--color-primary)]" {...register("is_featured")} />
          Featured
        </label>
      </div>
      <div className="flex justify-end gap-2 border-t border-line pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Saving..." : "Save testimonial"}
        </Button>
      </div>
    </form>
  );
}
