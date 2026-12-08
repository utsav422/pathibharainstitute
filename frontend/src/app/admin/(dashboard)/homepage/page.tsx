"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Home, Pencil, Plus, Trash2 } from "lucide-react";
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
import type { HomepageSection } from "@/lib/types";

type FormValues = {
  key: string;
  title: string;
  subtitle: string;
  content: string;
  image: string;
  cta_label: string;
  cta_url: string;
  is_active: boolean;
  display_order: number;
};

const knownKeys = ["hero", "intro", "why_us", "career", "training_experience", "cta"];
const keyLabels: Record<string, string> = {
  hero: "Hero banner",
  intro: "Introduction",
  why_us: "Why choose us",
  career: "Career outcomes",
  training_experience: "Training experience",
  cta: "Closing call-to-action",
};

export default function AdminHomepagePage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<HomepageSection | "new" | null>(null);
  const [deleting, setDeleting] = useState<HomepageSection | null>(null);

  const listQuery = useQuery({ queryKey: ["admin-homepage"], queryFn: adminApi.homepage.list });

  const remove = useMutation({
    mutationFn: (id: string) => adminApi.homepage.remove(id),
    onSuccess: () => {
      toast.success("Section deleted");
      setDeleting(null);
      queryClient.invalidateQueries({ queryKey: ["admin-homepage"] });
    },
    onError: (error) => toast.error("Could not delete", getErrorMessage(error)),
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Homepage content"
        description="Manage the copy, imagery and stats for each homepage section."
        actions={
          <Button size="sm" onClick={() => setEditing("new")}>
            <Plus size={15} /> New section
          </Button>
        }
      />

      <AdminCard>
        {listQuery.isLoading ? (
          <TableSkeleton rows={6} cols={3} />
        ) : listQuery.data?.length ? (
          <div className="divide-y divide-line">
            {listQuery.data.map((section) => (
              <div key={section.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="badge badge-info">{section.key}</span>
                    <span className={section.is_active ? "badge badge-success" : "badge badge-muted"}>
                      {section.is_active ? "Active" : "Hidden"}
                    </span>
                    <span className="text-[0.68rem] text-muted">Order {section.display_order}</span>
                  </div>
                  <p className="mt-1.5 font-medium text-ink">{section.title || keyLabels[section.key] || "Untitled section"}</p>
                  {section.subtitle ? <p className="mt-0.5 line-clamp-1 text-xs text-muted">{section.subtitle}</p> : null}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setEditing(section)}
                    className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-muted transition hover:bg-accent-soft hover:text-primary"
                    aria-label={`Edit ${section.key} section`}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(section)}
                    className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-muted transition hover:bg-danger-soft hover:text-danger"
                    aria-label={`Delete ${section.key} section`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Home}
            title="No homepage sections"
            description="Create homepage sections to control the storefront content."
            className="border-0"
          />
        )}
      </AdminCard>

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === "new" ? "New homepage section" : `Edit ${editing?.key ?? ""} section`}
        size="lg"
      >
        {editing !== null ? (
          <SectionForm
            key={editing === "new" ? "new" : editing.id}
            section={editing === "new" ? undefined : editing}
            onDone={() => {
              setEditing(null);
              queryClient.invalidateQueries({ queryKey: ["admin-homepage"] });
            }}
            onCancel={() => setEditing(null)}
          />
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this section?"
        description={deleting ? `The “${deleting.key}” section will be removed from the homepage.` : undefined}
        confirmLabel="Delete section"
        loading={remove.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
      />
    </div>
  );
}

function SectionForm({
  section,
  onDone,
  onCancel,
}: {
  section?: HomepageSection;
  onDone: () => void;
  onCancel: () => void;
}) {
  const toast = useToast();
  const [dataText, setDataText] = useState(section?.data ? JSON.stringify(section.data, null, 2) : "");
  const {register, handleSubmit, setValue, control} = useForm<FormValues>({
    defaultValues: {
      key: section?.key || "intro",
      title: section?.title || "",
      subtitle: section?.subtitle || "",
      content: section?.content || "",
      image: section?.image || "",
      cta_label: section?.cta_label || "",
      cta_url: section?.cta_url || "",
      is_active: section?.is_active ?? true,
      display_order: section?.display_order ?? 0,
    },
  });
  const image = useWatch({ control, name: "image" });

  const mutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      section ? adminApi.homepage.update(section.id, payload) : adminApi.homepage.create(payload),
    onSuccess: () => {
      toast.success(section ? "Section updated" : "Section created");
      onDone();
    },
    onError: (error) => toast.error("Could not save section", getErrorMessage(error)),
  });

  const onSubmit = (values: FormValues) => {
    let data: Record<string, unknown> | undefined;
    if (dataText.trim()) {
      try {
        data = JSON.parse(dataText);
      } catch {
        toast.error("Invalid JSON", "Please fix the structured data field before saving.");
        return;
      }
    }
    const payload: Record<string, unknown> = {
      title: values.title || null,
      subtitle: values.subtitle || null,
      content: values.content || null,
      image: values.image || null,
      cta_label: values.cta_label || null,
      cta_url: values.cta_url || null,
      is_active: values.is_active,
      display_order: Number(values.display_order) || 0,
      data: data || null,
    };
    if (!section) payload.key = values.key;
    mutation.mutate(payload);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Section key *</label>
          <input
            className="input"
            list="homepage-keys"
            {...register("key", { required: true })}
            disabled={Boolean(section)}
            placeholder="e.g. intro"
          />
          <datalist id="homepage-keys">
            {knownKeys.map((key) => (
              <option key={key} value={key}>
                {keyLabels[key]}
              </option>
            ))}
          </datalist>
          {section ? <p className="mt-1 text-[0.68rem] text-muted">Keys are fixed once created.</p> : null}
        </div>
        <div>
          <label className="label">Display order</label>
          <input type="number" className="input" {...register("display_order", { valueAsNumber: true })} />
        </div>
      </div>
      <div>
        <label className="label">Title</label>
        <input className="input" {...register("title")} />
      </div>
      <div>
        <label className="label">Subtitle</label>
        <input className="input" {...register("subtitle")} />
      </div>
      <div>
        <label className="label">Body content</label>
        <textarea className="textarea" rows={5} {...register("content")} />
        <p className="mt-1 text-[0.68rem] text-muted">Separate paragraphs with a blank line.</p>
      </div>
      <ImageInput value={image} onChange={(value) => setValue("image", value)} label="Section image" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">CTA label</label>
          <input className="input" {...register("cta_label")} placeholder="e.g. Explore courses" />
        </div>
        <div>
          <label className="label">CTA URL</label>
          <input className="input" {...register("cta_url")} placeholder="/courses" />
        </div>
      </div>
      <div>
        <label className="label">Structured data (JSON)</label>
        <textarea
          className="textarea font-mono text-xs"
          rows={6}
          value={dataText}
          onChange={(event) => setDataText(event.target.value)}
          placeholder='{"stats": [{"value": "500+", "label": "Graduates"}]}'
        />
        <p className="mt-1 text-[0.68rem] text-muted">Optional JSON used for stats, pillars and other structured content.</p>
      </div>
      <label className="flex items-center gap-2 text-sm text-body">
        <input type="checkbox" className="h-4 w-4 accent-[var(--color-primary)]" {...register("is_active")} />
        Active on homepage
      </label>
      <div className="flex justify-end gap-2 border-t border-line pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Saving..." : "Save section"}
        </Button>
      </div>
    </form>
  );
}
