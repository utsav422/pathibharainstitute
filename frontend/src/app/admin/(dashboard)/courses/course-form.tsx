"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2, Plus, Save, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { adminApi } from "@/lib/admin-api";
import { getErrorMessage } from "@/lib/api-client";
import { AdminPageHeader, AdminCard } from "@/components/admin/admin-ui";
import { ImageInput } from "@/components/admin/image-input";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { useToast } from "@/providers/toast-provider";
import type { CourseDetail } from "@/lib/types";

type ModuleRow = {
  id?: string;
  title: string;
  description: string;
  duration: string;
  is_practical: boolean;
};

type FormValues = {
  title: string;
  slug: string;
  category_id: string;
  short_description: string;
  cover_image: string;
  full_description: string;
  overview: string;
  duration: string;
  duration_unit: string;
  qualification_level: string;
  training_mode: string;
  course_fee: string;
  accreditation_name: string;
  accreditation_status: string;
  eligibility: string;
  learning_objectives: string;
  skills: string;
  theory_components: string;
  practical_components: string;
  assessment_method: string;
  certificate_information: string;
  career_opportunities: string;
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

const defaults: FormValues = {
  title: "",
  slug: "",
  category_id: "",
  short_description: "",
  cover_image: "",
  full_description: "",
  overview: "",
  duration: "",
  duration_unit: "months",
  qualification_level: "",
  training_mode: "",
  course_fee: "",
  accreditation_name: "",
  accreditation_status: "",
  eligibility: "",
  learning_objectives: "",
  skills: "",
  theory_components: "",
  practical_components: "",
  assessment_method: "",
  certificate_information: "",
  career_opportunities: "",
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

export function CourseForm({ course }: { course?: CourseDetail }) {
  const router = useRouter();
  const toast = useToast();
  const queryClient = useQueryClient();
  const isEdit = Boolean(course);
  const [modules, setModules] = useState<ModuleRow[]>(
    course?.modules?.map((module) => ({
      id: module.id,
      title: module.title,
      description: module.description || "",
      duration: module.duration || "",
      is_practical: module.is_practical,
    })) ?? []
  );

  const {register, handleSubmit, setValue, formState, control} = useForm<FormValues>({
    defaultValues: course
      ? {
          title: course.title,
          slug: course.slug,
          category_id: course.category?.id || "",
          short_description: course.short_description || "",
          cover_image: course.cover_image || "",
          full_description: course.full_description || "",
          overview: course.overview || "",
          duration: course.duration || "",
          duration_unit: course.duration_unit || "months",
          qualification_level: course.qualification_level || "",
          training_mode: course.training_mode || "",
          course_fee: course.course_fee || "",
          accreditation_name: course.accreditation_name || "",
          accreditation_status: course.accreditation_status || "",
          eligibility: course.eligibility || "",
          learning_objectives: (course.learning_objectives || []).join("\n"),
          skills: (course.skills || []).join("\n"),
          theory_components: course.theory_components || "",
          practical_components: course.practical_components || "",
          assessment_method: course.assessment_method || "",
          certificate_information: course.certificate_information || "",
          career_opportunities: course.career_opportunities || "",
          seo_title: course.seo_title || "",
          seo_description: course.seo_description || "",
          is_featured: course.is_featured,
          is_published: course.is_published,
          display_order: course.display_order,
        }
      : defaults,
  });
  const coverImage = useWatch({ control, name: "cover_image" });
  const fullDescription = useWatch({ control, name: "full_description" });

  const categoriesQuery = useQuery({
    queryKey: ["admin-course-categories-all"],
    queryFn: () => adminApi.courseCategories.list({ page_size: 100 }),
  });

  const mutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      course ? adminApi.courses.update(course.id, payload) : adminApi.courses.create(payload),
    onSuccess: (data) => {
      toast.success(isEdit ? "Course saved" : "Course created", "The course has been saved successfully.");
      queryClient.invalidateQueries({ queryKey: ["admin-courses"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      if (!isEdit) {
        router.replace(`/admin/courses/${data.id}`);
      } else {
        router.refresh();
      }
    },
    onError: (error) => toast.error("Could not save course", getErrorMessage(error)),
  });

  const onSubmit = (values: FormValues) => {
    const payload: Record<string, unknown> = {
      ...values,
      category_id: values.category_id || null,
      display_order: Number(values.display_order) || 0,
      learning_objectives: splitLines(values.learning_objectives),
      skills: splitLines(values.skills),
      modules: modules
        .filter((module) => module.title.trim())
        .map((module, index) => ({
          ...(module.id ? { id: module.id } : {}),
          title: module.title,
          description: module.description || null,
          duration: module.duration || null,
          order_index: index,
          is_practical: module.is_practical,
        })),
    };
    mutation.mutate(payload);
  };

  const updateModule = (index: number, patch: Partial<ModuleRow>) => {
    setModules((prev) => prev.map((module, i) => (i === index ? { ...module, ...patch } : module)));
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <AdminPageHeader
        title={isEdit ? "Edit course" : "New course"}
        description={isEdit ? course?.title : "Create a training programme and publish it on the website."}
        actions={
          <>
            <Link href="/admin/courses" className="btn btn-secondary btn-sm">
              <ArrowLeft size={15} /> Back
            </Link>
            <button type="submit" className="btn btn-primary btn-sm" disabled={mutation.isPending}>
              {mutation.isPending ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              {mutation.isPending ? "Saving..." : "Save course"}
            </button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <Section title="Basic information" description="The main details shown on course listings and the course page.">
            <div>
              <label className="label">Course title *</label>
              <input className="input" {...register("title", { required: true })} placeholder="e.g. Basic Caregiver Training" />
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
              <textarea className="textarea" rows={3} {...register("short_description")} placeholder="A concise summary shown on cards." />
            </div>
            <ImageInput value={coverImage} onChange={(value) => setValue("cover_image", value, { shouldDirty: true })} label="Cover image" />
          </Section>

          <Section title="Course content" description="Rich content shown in the overview section of the course page.">
            <div>
              <label className="label">Full description / overview</label>
              <RichTextEditor
                value={fullDescription}
                onChange={(html) => setValue("full_description", html, { shouldDirty: true })}
                placeholder="Introduce the course, who it is for and what makes it valuable..."
              />
            </div>
            <div>
              <label className="label">Plain overview</label>
              <textarea className="textarea" rows={3} {...register("overview")} placeholder="Optional short overview used as fallback." />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Learning objectives</label>
                <textarea className="textarea" rows={5} {...register("learning_objectives")} placeholder="One objective per line" />
                <p className="mt-1 text-[0.68rem] text-muted">One item per line.</p>
              </div>
              <div>
                <label className="label">Skills developed</label>
                <textarea className="textarea" rows={5} {...register("skills")} placeholder="One skill per line" />
                <p className="mt-1 text-[0.68rem] text-muted">One item per line.</p>
              </div>
            </div>
          </Section>

          <Section title="Modules" description="Structure the course into theory and practical modules.">
            <div className="space-y-3">
              {modules.map((module, index) => (
                <div key={index} className="rounded-[var(--radius-md)] border border-line bg-canvas/50 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-muted">Module {index + 1}</span>
                    <button
                      type="button"
                      onClick={() => setModules((prev) => prev.filter((_, i) => i !== index))}
                      className="flex h-7 w-7 items-center justify-center rounded-[var(--radius-xs)] text-muted transition hover:bg-danger-soft hover:text-danger"
                      aria-label="Remove module"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="mt-2 space-y-2">
                    <input
                      className="input py-2"
                      value={module.title}
                      onChange={(event) => updateModule(index, { title: event.target.value })}
                      placeholder="Module title"
                    />
                    <textarea
                      className="textarea"
                      rows={2}
                      value={module.description}
                      onChange={(event) => updateModule(index, { description: event.target.value })}
                      placeholder="Module description"
                    />
                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        className="input w-40 py-1.5"
                        value={module.duration}
                        onChange={(event) => updateModule(index, { duration: event.target.value })}
                        placeholder="Duration"
                      />
                      <label className="flex items-center gap-2 text-xs text-body">
                        <input
                          type="checkbox"
                          checked={module.is_practical}
                          onChange={(event) => updateModule(index, { is_practical: event.target.checked })}
                          className="h-4 w-4 accent-[var(--color-primary)]"
                        />
                        Practical module
                      </label>
                    </div>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setModules((prev) => [...prev, { title: "", description: "", duration: "", is_practical: false }])}
                className="btn btn-secondary btn-sm"
              >
                <Plus size={14} /> Add module
              </button>
            </div>
          </Section>

          <Section title="Detailed information" description="Eligibility, delivery and outcomes shown on the course page.">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Eligibility</label>
                <textarea className="textarea" rows={3} {...register("eligibility")} />
              </div>
              <div>
                <label className="label">Assessment method</label>
                <textarea className="textarea" rows={3} {...register("assessment_method")} />
              </div>
              <div>
                <label className="label">Theory components</label>
                <textarea className="textarea" rows={3} {...register("theory_components")} />
              </div>
              <div>
                <label className="label">Practical components</label>
                <textarea className="textarea" rows={3} {...register("practical_components")} />
              </div>
              <div>
                <label className="label">Certificate information</label>
                <textarea className="textarea" rows={3} {...register("certificate_information")} />
              </div>
              <div>
                <label className="label">Career opportunities</label>
                <textarea className="textarea" rows={3} {...register("career_opportunities")} />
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
                <span className="block text-xs text-muted">Highlight this course on the homepage.</span>
              </span>
            </label>
            <div>
              <label className="label">Display order</label>
              <input type="number" className="input" {...register("display_order", { valueAsNumber: true })} />
            </div>
          </Section>

          <Section title="Programme details">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Duration</label>
                <input className="input" {...register("duration")} placeholder="e.g. 3" />
              </div>
              <div>
                <label className="label">Duration unit</label>
                <select className="select" {...register("duration_unit")}>
                  <option value="months">Months</option>
                  <option value="weeks">Weeks</option>
                  <option value="days">Days</option>
                  <option value="hours">Hours</option>
                  <option value="years">Years</option>
                </select>
              </div>
            </div>
            <div>
              <label className="label">Qualification level</label>
              <input className="input" {...register("qualification_level")} placeholder="e.g. Certificate level" />
            </div>
            <div>
              <label className="label">Training mode</label>
              <input className="input" {...register("training_mode")} placeholder="e.g. Classroom, practical" />
            </div>
            <div>
              <label className="label">Course fee</label>
              <input className="input" {...register("course_fee")} placeholder="e.g. NPR 25,000" />
            </div>
          </Section>

          <Section title="Accreditation" description="Describe accreditation exactly as verified. Avoid unverified claims.">
            <div>
              <label className="label">Accreditation / affiliation name</label>
              <input className="input" {...register("accreditation_name")} placeholder="e.g. CTEVT" />
            </div>
            <div>
              <label className="label">Status / note</label>
              <input className="input" {...register("accreditation_status")} placeholder="e.g. Pending administrative verification" />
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
        <Link href="/admin/courses" className="btn btn-secondary">
          Cancel
        </Link>
        <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
          {mutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {mutation.isPending ? "Saving..." : "Save course"}
        </button>
      </div>
    </form>
  );
}
