"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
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
import { toIsoOrNull } from "@/lib/utils";
import type { CareerOpeningDetail } from "@/lib/types";

type FormValues = {
  title: string;
  department: string;
  location: string;
  employment_type: string;
  experience_level: string;
  salary_range: string;
  vacancies: number;
  short_description: string;
  cover_image: string;
  description: string;
  responsibilities: string;
  requirements: string;
  benefits: string;
  application_deadline: string;
  seo_title: string;
  seo_description: string;
  is_featured: boolean;
  is_published: boolean;
  display_order: number;
};

const employmentTypes = ["Full-time", "Part-time", "Contract", "Internship", "Volunteer"];

const splitLines = (value: string) =>
  value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

const toInputDateTime = (value?: string | null) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 16);
};

const defaults: FormValues = {
  title: "",
  department: "",
  location: "",
  employment_type: "Full-time",
  experience_level: "",
  salary_range: "",
  vacancies: 1,
  short_description: "",
  cover_image: "",
  description: "",
  responsibilities: "",
  requirements: "",
  benefits: "",
  application_deadline: "",
  seo_title: "",
  seo_description: "",
  is_featured: false,
  is_published: false,
  display_order: 0,
};

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <AdminCard title={title} description={description}>
      <div className="space-y-4 p-5">{children}</div>
    </AdminCard>
  );
}

export function CareerForm({ career }: { career?: CareerOpeningDetail }) {
  const router = useRouter();
  const toast = useToast();
  const queryClient = useQueryClient();
  const isEdit = Boolean(career);

  const { register, handleSubmit, setValue, formState, control } = useForm<FormValues>({
    defaultValues: career
      ? {
          title: career.title,
          department: career.department || "",
          location: career.location || "",
          employment_type: career.employment_type || "Full-time",
          experience_level: career.experience_level || "",
          salary_range: career.salary_range || "",
          vacancies: career.vacancies,
          short_description: career.short_description || "",
          cover_image: career.cover_image || "",
          description: career.description || "",
          responsibilities: (career.responsibilities || []).join("\n"),
          requirements: (career.requirements || []).join("\n"),
          benefits: (career.benefits || []).join("\n"),
          application_deadline: toInputDateTime(career.application_deadline),
          seo_title: career.seo_title || "",
          seo_description: career.seo_description || "",
          is_featured: career.is_featured,
          is_published: career.is_published,
          display_order: career.display_order,
        }
      : defaults,
  });
  const coverImage = useWatch({ control, name: "cover_image" });
  const description = useWatch({ control, name: "description" });

  const mutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      career ? adminApi.careers.update(career.id, payload) : adminApi.careers.create(payload),
    onSuccess: () => {
      toast.success(isEdit ? "Career saved" : "Career created", "The opening has been saved successfully.");
      queryClient.invalidateQueries({ queryKey: ["admin-careers"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      router.replace("/admin/careers");
    },
    onError: (error) => toast.error("Could not save career", getErrorMessage(error)),
  });

  const onSubmit = (values: FormValues) => {
    const payload: Record<string, unknown> = {
      ...values,
      display_order: Number(values.display_order) || 0,
      vacancies: Number(values.vacancies) || 1,
      department: values.department || null,
      location: values.location || null,
      experience_level: values.experience_level || null,
      salary_range: values.salary_range || null,
      short_description: values.short_description || null,
      description: values.description || null,
      cover_image: values.cover_image || null,
      responsibilities: splitLines(values.responsibilities),
      requirements: splitLines(values.requirements),
      benefits: splitLines(values.benefits),
      application_deadline: toIsoOrNull(values.application_deadline),
      seo_title: values.seo_title || null,
      seo_description: values.seo_description || null,
    };
    mutation.mutate(payload);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <AdminPageHeader
        title={isEdit ? "Edit career" : "New career opening"}
        description={isEdit ? career?.title : "Create a job vacancy and publish it on the careers page."}
        actions={
          <>
            <Link href="/admin/careers" className="btn btn-secondary btn-sm">
              <ArrowLeft size={15} /> Back
            </Link>
            <button type="submit" className="btn btn-primary btn-sm" disabled={mutation.isPending}>
              {mutation.isPending ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              {mutation.isPending ? "Saving..." : "Save career"}
            </button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <Section title="Basic information" description="The main details shown on the careers listing and detail page.">
            <div>
              <label className="label">Job title *</label>
              <input className="input" {...register("title", { required: true })} placeholder="e.g. Caregiving Instructor" />
              {formState.errors.title ? <p className="mt-1 text-xs text-danger">A title is required.</p> : null}
            </div>
            <div>
              <label className="label">Department</label>
              <input className="input" {...register("department")} placeholder="e.g. Academics" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Location</label>
                <input className="input" {...register("location")} placeholder="e.g. Damak-6, Jhapa" />
              </div>
              <div>
                <label className="label">Employment type</label>
                <select className="select" {...register("employment_type")}>
                  {employmentTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="label">Short description</label>
              <textarea
                className="textarea"
                rows={3}
                {...register("short_description")}
                placeholder="A concise summary shown on career cards."
              />
            </div>
            <ImageInput
              value={coverImage}
              onChange={(value) => setValue("cover_image", value, { shouldDirty: true })}
              label="Cover image"
            />
          </Section>

          <Section title="Role details" description="Full description, responsibilities and requirements shown on the role page.">
            <div>
              <label className="label">Description</label>
              <RichTextEditor
                value={description}
                onChange={(html) => setValue("description", html, { shouldDirty: true })}
                placeholder="Introduce the role, the team and what the position involves..."
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Responsibilities</label>
                <textarea className="textarea" rows={6} {...register("responsibilities")} placeholder="One item per line" />
                <p className="mt-1 text-[0.68rem] text-muted">One item per line.</p>
              </div>
              <div>
                <label className="label">Requirements</label>
                <textarea className="textarea" rows={6} {...register("requirements")} placeholder="One item per line" />
                <p className="mt-1 text-[0.68rem] text-muted">One item per line.</p>
              </div>
            </div>
            <div>
              <label className="label">Benefits / what we offer</label>
              <textarea className="textarea" rows={4} {...register("benefits")} placeholder="One item per line" />
              <p className="mt-1 text-[0.68rem] text-muted">One item per line.</p>
            </div>
          </Section>
        </div>

        <div className="space-y-6">
          <Section title="Publishing">
            <label className="flex items-start gap-3 rounded-[var(--radius-sm)] border border-line p-3">
              <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[var(--color-primary)]" {...register("is_published")} />
              <span>
                <span className="block text-sm font-medium text-ink">Published</span>
                <span className="block text-xs text-muted">Visible on the public careers page.</span>
              </span>
            </label>
            <label className="flex items-start gap-3 rounded-[var(--radius-sm)] border border-line p-3">
              <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[var(--color-primary)]" {...register("is_featured")} />
              <span>
                <span className="flex items-center gap-1.5 text-sm font-medium text-ink">
                  <Star size={13} className="text-gold" /> Featured
                </span>
                <span className="block text-xs text-muted">Highlight this role at the top of listings.</span>
              </span>
            </label>
            <div>
              <label className="label">Display order</label>
              <input type="number" className="input" {...register("display_order", { valueAsNumber: true })} />
            </div>
          </Section>

          <Section title="Role specifics">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Vacancies</label>
                <input type="number" min={1} className="input" {...register("vacancies", { valueAsNumber: true })} />
              </div>
              <div>
                <label className="label">Experience</label>
                <input className="input" {...register("experience_level")} placeholder="e.g. 2+ years" />
              </div>
            </div>
            <div>
              <label className="label">Salary range</label>
              <input className="input" {...register("salary_range")} placeholder="e.g. Negotiable" />
            </div>
            <div>
              <label className="label">Application deadline</label>
              <input type="datetime-local" className="input" {...register("application_deadline")} />
              <p className="mt-1 text-[0.68rem] text-muted">Leave blank if applications are open until filled.</p>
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
        <Link href="/admin/careers" className="btn btn-secondary">
          Cancel
        </Link>
        <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
          {mutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {mutation.isPending ? "Saving..." : "Save career"}
        </button>
      </div>
    </form>
  );
}
