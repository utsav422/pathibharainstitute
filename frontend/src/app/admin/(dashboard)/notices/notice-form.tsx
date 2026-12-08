"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2, Megaphone, Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { adminApi } from "@/lib/admin-api";
import { getErrorMessage } from "@/lib/api-client";
import { AdminPageHeader, AdminCard } from "@/components/admin/admin-ui";
import { ImageInput } from "@/components/admin/image-input";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { useToast } from "@/providers/toast-provider";
import { toIsoOrNull } from "@/lib/utils";
import type { Notice } from "@/lib/types";

type FormValues = {
  title: string;
  slug: string;
  category: string;
  short_description: string;
  content: string;
  image: string;
  attachment: string;
  published_at: string;
  expires_at: string;
  priority: number;
  is_active: boolean;
  is_pinned: boolean;
  show_as_popup: boolean;
  popup_start_at: string;
  popup_end_at: string;
};

const toLocalInput = (value?: string | null) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <AdminCard title={title} description={description}>
      <div className="space-y-4 p-5">{children}</div>
    </AdminCard>
  );
}

export function NoticeForm({ notice }: { notice?: Notice }) {
  const router = useRouter();
  const toast = useToast();
  const queryClient = useQueryClient();
  const isEdit = Boolean(notice);

  const {register, handleSubmit, setValue, formState, control} = useForm<FormValues>({
    defaultValues: {
      title: notice?.title || "",
      slug: notice?.slug || "",
      category: notice?.category || "",
      short_description: notice?.short_description || "",
      content: notice?.content || "",
      image: notice?.image || "",
      attachment: notice?.attachment || "",
      published_at: toLocalInput(notice?.published_at),
      expires_at: toLocalInput(notice?.expires_at),
      priority: notice?.priority ?? 0,
      is_active: notice?.is_active ?? true,
      is_pinned: notice?.is_pinned ?? false,
      show_as_popup: notice?.show_as_popup ?? false,
      popup_start_at: toLocalInput(notice?.popup_start_at),
      popup_end_at: toLocalInput(notice?.popup_end_at),
    },
  });
  const content = useWatch({ control, name: "content" });
  const image = useWatch({ control, name: "image" });

  const showAsPopup = useWatch({ control, name: "show_as_popup" });

  const mutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      notice ? adminApi.notices.update(notice.id, payload) : adminApi.notices.create(payload),
    onSuccess: (data) => {
      toast.success(isEdit ? "Notice saved" : "Notice created");
      queryClient.invalidateQueries({ queryKey: ["admin-notices"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      if (!isEdit) router.replace(`/admin/notices/${data.id}`);
    },
    onError: (error) => toast.error("Could not save notice", getErrorMessage(error)),
  });

  const onSubmit = (values: FormValues) => {
    mutation.mutate({
      ...values,
      priority: Number(values.priority) || 0,
      published_at: toIsoOrNull(values.published_at),
      expires_at: toIsoOrNull(values.expires_at),
      popup_start_at: toIsoOrNull(values.popup_start_at),
      popup_end_at: toIsoOrNull(values.popup_end_at),
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <AdminPageHeader
        title={isEdit ? "Edit notice" : "New notice"}
        description={isEdit ? notice?.title : "Publish an official announcement on the website."}
        actions={
          <>
            <Link href="/admin/notices" className="btn btn-secondary btn-sm">
              <ArrowLeft size={15} /> Back
            </Link>
            <button type="submit" className="btn btn-primary btn-sm" disabled={mutation.isPending}>
              {mutation.isPending ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              {mutation.isPending ? "Saving..." : "Save notice"}
            </button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <Section title="Notice content">
            <div>
              <label className="label">Title *</label>
              <input className="input" {...register("title", { required: true })} placeholder="Notice title" />
              {formState.errors.title ? <p className="mt-1 text-xs text-danger">A title is required.</p> : null}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Slug</label>
                <input className="input" {...register("slug")} placeholder="auto-generated-if-empty" />
              </div>
              <div>
                <label className="label">Category</label>
                <input className="input" {...register("category")} placeholder="e.g. Admission" />
              </div>
            </div>
            <div>
              <label className="label">Short description</label>
              <textarea className="textarea" rows={2} {...register("short_description")} />
            </div>
            <div>
              <label className="label">Full content</label>
              <RichTextEditor value={content} onChange={(html) => setValue("content", html, { shouldDirty: true })} />
            </div>
            <ImageInput value={image} onChange={(value) => setValue("image", value, { shouldDirty: true })} label="Notice image" />
            <div>
              <label className="label">Attachment URL</label>
              <input className="input" {...register("attachment")} placeholder="https://... (PDF or document)" />
              <p className="mt-1 text-[0.68rem] text-muted">Upload files through the media library, or paste an existing URL.</p>
            </div>
          </Section>
        </div>

        <div className="space-y-6">
          <Section title="Publishing">
            <label className="flex items-start gap-3 rounded-[var(--radius-sm)] border border-line p-3">
              <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[var(--color-primary)]" {...register("is_active")} />
              <span>
                <span className="block text-sm font-medium text-ink">Active</span>
                <span className="block text-xs text-muted">Visible on the public website.</span>
              </span>
            </label>
            <label className="flex items-start gap-3 rounded-[var(--radius-sm)] border border-line p-3">
              <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[var(--color-primary)]" {...register("is_pinned")} />
              <span>
                <span className="block text-sm font-medium text-ink">Pinned</span>
                <span className="block text-xs text-muted">Kept at the top of the notices list.</span>
              </span>
            </label>
            <div>
              <label className="label">Priority</label>
              <input type="number" className="input" {...register("priority", { valueAsNumber: true })} />
              <p className="mt-1 text-[0.68rem] text-muted">Higher numbers appear first and show an “Important” badge.</p>
            </div>
            <div>
              <label className="label">Published at</label>
              <input type="datetime-local" className="input" {...register("published_at")} />
            </div>
            <div>
              <label className="label">Expires at</label>
              <input type="datetime-local" className="input" {...register("expires_at")} />
            </div>
          </Section>

          <Section title="Website popup" description="Optionally show this notice as a modal when visitors arrive.">
            <label className="flex items-start gap-3 rounded-[var(--radius-sm)] border border-line p-3">
              <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[var(--color-primary)]" {...register("show_as_popup")} />
              <span>
                <span className="flex items-center gap-1.5 text-sm font-medium text-ink">
                  <Megaphone size={13} className="text-primary" /> Show as popup
                </span>
                <span className="block text-xs text-muted">Visitors can dismiss it; the notice remains on the notices page.</span>
              </span>
            </label>
            {showAsPopup ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label">Popup starts</label>
                  <input type="datetime-local" className="input" {...register("popup_start_at")} />
                </div>
                <div>
                  <label className="label">Popup ends</label>
                  <input type="datetime-local" className="input" {...register("popup_end_at")} />
                </div>
              </div>
            ) : null}
          </Section>
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
        <Link href="/admin/notices" className="btn btn-secondary">
          Cancel
        </Link>
        <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
          {mutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {mutation.isPending ? "Saving..." : "Save notice"}
        </button>
      </div>
    </form>
  );
}
