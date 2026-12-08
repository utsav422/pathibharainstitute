"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2, Save } from "lucide-react";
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
import type { BlogPostDetail } from "@/lib/types";

type FormValues = {
  title: string;
  slug: string;
  category_id: string;
  excerpt: string;
  cover_image: string;
  content: string;
  author_name: string;
  status: string;
  published_at: string;
  scheduled_at: string;
  seo_title: string;
  seo_description: string;
  is_featured: boolean;
};

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <AdminCard title={title} description={description}>
      <div className="space-y-4 p-5">{children}</div>
    </AdminCard>
  );
}

const toLocalInput = (value?: string | null) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};

export function BlogForm({ post }: { post?: BlogPostDetail }) {
  const router = useRouter();
  const toast = useToast();
  const queryClient = useQueryClient();
  const isEdit = Boolean(post);

  const {register, handleSubmit, setValue, formState, control} = useForm<FormValues>({
    defaultValues: {
      title: post?.title || "",
      slug: post?.slug || "",
      category_id: post?.category?.id || "",
      excerpt: post?.excerpt || "",
      cover_image: post?.cover_image || "",
      content: post?.content || "",
      author_name: post?.author_name || "",
      status: post?.status || "draft",
      published_at: toLocalInput(post?.published_at),
      scheduled_at: toLocalInput(post?.scheduled_at),
      seo_title: post?.seo_title || "",
      seo_description: post?.seo_description || "",
      is_featured: post?.is_featured || false,
    },
  });
  const content = useWatch({ control, name: "content" });
  const coverImage = useWatch({ control, name: "cover_image" });

  const categoriesQuery = useQuery({
    queryKey: ["admin-blog-categories-all"],
    queryFn: () => adminApi.blogCategories.list({ page_size: 100 }),
  });

  const mutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      post ? adminApi.blogs.update(post.id, payload) : adminApi.blogs.create(payload),
    onSuccess: (data) => {
      toast.success(isEdit ? "Article saved" : "Article created");
      queryClient.invalidateQueries({ queryKey: ["admin-blogs"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      if (!isEdit) router.replace(`/admin/blog/${data.id}`);
    },
    onError: (error) => toast.error("Could not save article", getErrorMessage(error)),
  });

  const onSubmit = (values: FormValues) => {
    mutation.mutate({
      ...values,
      category_id: values.category_id || null,
      published_at: toIsoOrNull(values.published_at),
      scheduled_at: toIsoOrNull(values.scheduled_at),
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <AdminPageHeader
        title={isEdit ? "Edit article" : "New article"}
        description={isEdit ? post?.title : "Write a new article for the insights section."}
        actions={
          <>
            <Link href="/admin/blog" className="btn btn-secondary btn-sm">
              <ArrowLeft size={15} /> Back
            </Link>
            <button type="submit" className="btn btn-primary btn-sm" disabled={mutation.isPending}>
              {mutation.isPending ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              {mutation.isPending ? "Saving..." : "Save article"}
            </button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <Section title="Article content">
            <div>
              <label className="label">Title *</label>
              <input className="input" {...register("title", { required: true })} placeholder="Article title" />
              {formState.errors.title ? <p className="mt-1 text-xs text-danger">A title is required.</p> : null}
            </div>
            <div>
              <label className="label">Slug</label>
              <input className="input" {...register("slug")} placeholder="auto-generated-if-empty" />
            </div>
            <div>
              <label className="label">Excerpt</label>
              <textarea className="textarea" rows={3} {...register("excerpt")} placeholder="A short summary shown on cards and in search results." />
            </div>
            <div>
              <label className="label">Body</label>
              <RichTextEditor value={content} onChange={(html) => setValue("content", html, { shouldDirty: true })} />
            </div>
            <ImageInput value={coverImage} onChange={(value) => setValue("cover_image", value, { shouldDirty: true })} label="Cover image" />
          </Section>
        </div>

        <div className="space-y-6">
          <Section title="Publishing">
            <div>
              <label className="label">Status</label>
              <select className="select" {...register("status")}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="scheduled">Scheduled</option>
              </select>
            </div>
            <div>
              <label className="label">Published date</label>
              <input type="datetime-local" className="input" {...register("published_at")} />
              <p className="mt-1 text-[0.68rem] text-muted">Leave empty to set automatically when published.</p>
            </div>
            <div>
              <label className="label">Scheduled date</label>
              <input type="datetime-local" className="input" {...register("scheduled_at")} />
            </div>
            <label className="flex items-start gap-3 rounded-[var(--radius-sm)] border border-line p-3">
              <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[var(--color-primary)]" {...register("is_featured")} />
              <span>
                <span className="block text-sm font-medium text-ink">Featured article</span>
                <span className="block text-xs text-muted">Highlight this post.</span>
              </span>
            </label>
          </Section>

          <Section title="Organisation">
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
            <div>
              <label className="label">Author name</label>
              <input className="input" {...register("author_name")} placeholder="Defaults to your account name" />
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
        <Link href="/admin/blog" className="btn btn-secondary">
          Cancel
        </Link>
        <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
          {mutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {mutation.isPending ? "Saving..." : "Save article"}
        </button>
      </div>
    </form>
  );
}
