"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2, Save, Star } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { adminApi } from "@/lib/admin-api";
import { getErrorMessage } from "@/lib/api-client";
import { AdminPageHeader, AdminCard } from "@/components/admin/admin-ui";
import { ImageInput } from "@/components/admin/image-input";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { useToast } from "@/providers/toast-provider";
import type { ServiceDetail } from "@/lib/types";

type FormValues = {
  title: string;
  slug: string;
  category_id: string;
  short_description: string;
  cover_image: string;
  full_description: string;
  overview: string;
  features: string;
  benefits: string;
  service_process: string;
  target_audience: string;
  availability: string;
  seo_title: string;
  seo_description: string;
  is_featured: boolean;
  is_published: boolean;
  display_order: number;
};

const splitLines = (value: string) =>
  value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <AdminCard title={title} description={description}>
      <div className="space-y-4 p-5">{children}</div>
    </AdminCard>
  );
}

export function ServiceForm({ service }: { service?: ServiceDetail }) {
  const router = useRouter();
  const toast = useToast();
  const queryClient = useQueryClient();
  const isEdit = Boolean(service);

  const {register, handleSubmit, setValue, formState, control} = useForm<FormValues>({
    defaultValues: {
      title: service?.title || "",
      slug: service?.slug || "",
      category_id: service?.category?.id || "",
      short_description: service?.short_description || "",
      cover_image: service?.cover_image || "",
      full_description: service?.full_description || "",
      overview: service?.overview || "",
      features: (service?.features || []).join("\n"),
      benefits: (service?.benefits || []).join("\n"),
      service_process: (service?.service_process || []).join("\n"),
      target_audience: service?.target_audience || "",
      availability: service?.availability || "",
      seo_title: service?.seo_title || "",
      seo_description: service?.seo_description || "",
      is_featured: service?.is_featured || false,
      is_published: service?.is_published || false,
      display_order: service?.display_order || 0,
    },
  });
  const coverImage = useWatch({ control, name: "cover_image" });
  const fullDescription = useWatch({ control, name: "full_description" });

  const categoriesQuery = useQuery({
    queryKey: ["admin-service-categories-all"],
    queryFn: () => adminApi.serviceCategories.list({ page_size: 100 }),
  });

  const mutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      service ? adminApi.services.update(service.id, payload) : adminApi.services.create(payload),
    onSuccess: (data) => {
      toast.success(isEdit ? "Service saved" : "Service created");
      queryClient.invalidateQueries({ queryKey: ["admin-services"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      if (!isEdit) router.replace(`/admin/services/${data.id}`);
    },
    onError: (error) => toast.error("Could not save service", getErrorMessage(error)),
  });

  const onSubmit = (values: FormValues) => {
    mutation.mutate({
      ...values,
      category_id: values.category_id || null,
      display_order: Number(values.display_order) || 0,
      features: splitLines(values.features),
      benefits: splitLines(values.benefits),
      service_process: splitLines(values.service_process),
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <AdminPageHeader
        title={isEdit ? "Edit service" : "New service"}
        description={isEdit ? service?.title : "Add a service to the public website."}
        actions={
          <>
            <Link href="/admin/services" className="btn btn-secondary btn-sm">
              <ArrowLeft size={15} /> Back
            </Link>
            <button type="submit" className="btn btn-primary btn-sm" disabled={mutation.isPending}>
              {mutation.isPending ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              {mutation.isPending ? "Saving..." : "Save service"}
            </button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <Section title="Basic information">
            <div>
              <label className="label">Service title *</label>
              <input className="input" {...register("title", { required: true })} placeholder="e.g. Home Care Support" />
              {formState.errors.title ? <p className="mt-1 text-xs text-danger">A title is required.</p> : null}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Slug</label>
                <input className="input" {...register("slug")} placeholder="auto-generated-if-empty" />
              </div>
              <div>
                <label className="label">Category</label>
                <select className="select" {...register("category_id")}>
                  <option value="">Uncategorised</option>
                  {categoriesQuery.data?.items.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="label">Short description</label>
              <textarea className="textarea" rows={3} {...register("short_description")} />
            </div>
            <ImageInput value={coverImage} onChange={(value) => setValue("cover_image", value, { shouldDirty: true })} label="Cover image" />
          </Section>

          <Section title="Service content">
            <div>
              <label className="label">Full description</label>
              <RichTextEditor
                value={fullDescription}
                onChange={(html) => setValue("full_description", html, { shouldDirty: true })}
              />
            </div>
            <div>
              <label className="label">Plain overview</label>
              <textarea className="textarea" rows={3} {...register("overview")} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Features</label>
                <textarea className="textarea" rows={5} {...register("features")} placeholder="One feature per line" />
                <p className="mt-1 text-[0.68rem] text-muted">One item per line.</p>
              </div>
              <div>
                <label className="label">Benefits</label>
                <textarea className="textarea" rows={5} {...register("benefits")} placeholder="One benefit per line" />
                <p className="mt-1 text-[0.68rem] text-muted">One item per line.</p>
              </div>
              <div>
                <label className="label">How it works (process)</label>
                <textarea className="textarea" rows={5} {...register("service_process")} placeholder="One step per line" />
                <p className="mt-1 text-[0.68rem] text-muted">One step per line.</p>
              </div>
              <div>
                <label className="label">Target audience</label>
                <textarea className="textarea" rows={5} {...register("target_audience")} />
              </div>
            </div>
          </Section>
        </div>

        <div className="space-y-6">
          <Section title="Publishing">
            <label className="flex items-start gap-3 rounded-[var(--radius-sm)] border border-line p-3">
              <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[var(--color-primary)]" {...register("is_published")} />
              <span>
                <span className="block text-sm font-medium text-ink">Published</span>
                <span className="block text-xs text-muted">Visible on the public website.</span>
              </span>
            </label>
            <label className="flex items-start gap-3 rounded-[var(--radius-sm)] border border-line p-3">
              <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[var(--color-primary)]" {...register("is_featured")} />
              <span>
                <span className="flex items-center gap-1.5 text-sm font-medium text-ink">
                  <Star size={13} className="text-gold" /> Featured
                </span>
                <span className="block text-xs text-muted">Highlight this service.</span>
              </span>
            </label>
            <div>
              <label className="label">Display order</label>
              <input type="number" className="input" {...register("display_order", { valueAsNumber: true })} />
            </div>
          </Section>

          <Section title="Availability">
            <div>
              <label className="label">Availability</label>
              <input className="input" {...register("availability")} placeholder="e.g. Available on request" />
            </div>
          </Section>

          <Section title="Search engine listing">
            <div>
              <label className="label">SEO title</label>
              <input className="input" {...register("seo_title")} />
            </div>
            <div>
              <label className="label">SEO description</label>
              <textarea className="textarea" rows={3} {...register("seo_description")} />
            </div>
          </Section>
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
        <Link href="/admin/services" className="btn btn-secondary">
          Cancel
        </Link>
        <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
          {mutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {mutation.isPending ? "Saving..." : "Save service"}
        </button>
      </div>
    </form>
  );
}
