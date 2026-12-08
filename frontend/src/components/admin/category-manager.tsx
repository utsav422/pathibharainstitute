"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Layers, Pencil, Plus, Search, Trash2 } from "lucide-react";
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
import { Pagination } from "@/components/ui/pagination";
import { useToast } from "@/providers/toast-provider";
import type { Category } from "@/lib/types";

type Kind = "courses" | "services" | "blog" | "gallery";

const config = {
  courses: {
    title: "Course categories",
    description: "Group training programmes into clear categories for browsing.",
    resource: adminApi.courseCategories,
    queryKey: "admin-course-categories",
  },
  services: {
    title: "Service categories",
    description: "Organise services into categories shown on the website.",
    resource: adminApi.serviceCategories,
    queryKey: "admin-service-categories",
  },
  blog: {
    title: "Blog categories",
    description: "Topic categories used to organise articles.",
    resource: adminApi.blogCategories,
    queryKey: "admin-blog-categories",
  },
  gallery: {
    title: "Gallery categories",
    description: "Categorise gallery albums and photos.",
    resource: adminApi.galleryCategories,
    queryKey: "admin-gallery-categories",
  },
} as const;

type FormValues = {
  name: string;
  slug: string;
  description: string;
  image: string;
  display_order: number;
  is_active: boolean;
};

export function CategoryManager({ kind }: { kind: Kind }) {
  const { title, description, resource, queryKey } = config[kind];
  const toast = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);

  const listQuery = useQuery({
    queryKey: [queryKey, { search, page }],
    queryFn: () => resource.list({ search, page, page_size: 20 }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => resource.remove(id),
    onSuccess: () => {
      toast.success("Category deleted");
      setDeleting(null);
      queryClient.invalidateQueries({ queryKey: [queryKey] });
    },
    onError: (error) => toast.error("Could not delete", getErrorMessage(error)),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: [queryKey] });
    queryClient.invalidateQueries({ queryKey: ["admin-course-categories-all"] });
    queryClient.invalidateQueries({ queryKey: ["admin-service-categories-all"] });
    queryClient.invalidateQueries({ queryKey: ["admin-blog-categories-all"] });
    queryClient.invalidateQueries({ queryKey: ["admin-gallery-categories-all"] });
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={title}
        description={description}
        actions={
          <Button size="sm" onClick={() => setEditing("new")}>
            <Plus size={15} /> New category
          </Button>
        }
      />

      <AdminCard>
        <div className="border-b border-line p-4">
          <div className="relative w-full sm:max-w-xs">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              className="input py-2 pl-9 text-sm"
              placeholder="Search categories..."
            />
          </div>
        </div>

        {listQuery.isLoading ? (
          <TableSkeleton rows={6} cols={4} />
        ) : listQuery.data?.items.length ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-[0.68rem] uppercase tracking-wide text-muted">
                    <th className="px-5 py-3 font-semibold">Name</th>
                    <th className="px-5 py-3 font-semibold">Slug</th>
                    <th className="px-5 py-3 font-semibold">Items</th>
                    <th className="px-5 py-3 font-semibold">Order</th>
                    <th className="px-5 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {listQuery.data.items.map((category) => (
                    <tr key={category.id} className="transition hover:bg-canvas/60">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-ink">{category.name}</p>
                        {category.description ? <p className="mt-0.5 line-clamp-1 text-xs text-muted">{category.description}</p> : null}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-muted">{category.slug}</td>
                      <td className="px-5 py-3.5">
                        <span className={category.is_active ? "badge badge-success" : "badge badge-muted"}>
                          {category.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-muted">{category.display_order}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setEditing(category)}
                            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-muted transition hover:bg-accent-soft hover:text-primary"
                            aria-label={`Edit ${category.name}`}
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleting(category)}
                            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-muted transition hover:bg-danger-soft hover:text-danger"
                            aria-label={`Delete ${category.name}`}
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
              <p className="text-xs text-muted">{listQuery.data.meta.total} categories total</p>
              <Pagination page={listQuery.data.meta.page} totalPages={listQuery.data.meta.pages} onPageChange={setPage} />
            </div>
          </>
        ) : (
          <EmptyState
            icon={Layers}
            title="No categories yet"
            description="Create a category to organise content."
            className="border-0"
          />
        )}
      </AdminCard>

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === "new" ? "New category" : "Edit category"}
        description="Categories appear in website filters and navigation."
        size="md"
      >
        {editing !== null ? (
          <CategoryFormFields
            key={editing === "new" ? "new" : editing.id}
            category={editing === "new" ? undefined : editing}
            resource={resource}
            onDone={() => {
              setEditing(null);
              invalidate();
            }}
            onCancel={() => setEditing(null)}
          />
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this category?"
        description={
          deleting
            ? `“${deleting.name}” will be permanently deleted. Categories that are in use cannot be deleted.`
            : undefined
        }
        confirmLabel="Delete category"
        loading={remove.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
      />
    </div>
  );
}

function CategoryFormFields({
  category,
  resource,
  onDone,
  onCancel,
}: {
  category?: Category;
  resource: typeof adminApi.courseCategories;
  onDone: () => void;
  onCancel: () => void;
}) {
  const toast = useToast();
  const {register, handleSubmit, setValue, control} = useForm<FormValues>({
    defaultValues: {
      name: category?.name || "",
      slug: category?.slug || "",
      description: category?.description || "",
      image: category?.image || "",
      display_order: category?.display_order ?? 0,
      is_active: category?.is_active ?? true,
    },
  });
  const image = useWatch({ control, name: "image" });

  const mutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      category ? resource.update(category.id, payload) : resource.create(payload),
    onSuccess: () => {
      toast.success(category ? "Category updated" : "Category created");
      onDone();
    },
    onError: (error) => toast.error("Could not save category", getErrorMessage(error)),
  });

  return (
    <form
      onSubmit={handleSubmit((values) =>
        mutation.mutate({ ...values, display_order: Number(values.display_order) || 0 })
      )}
      className="space-y-4"
    >
      <div>
        <label className="label">Name *</label>
        <input className="input" {...register("name", { required: true })} placeholder="Category name" />
      </div>
      <div>
        <label className="label">Slug</label>
        <input className="input" {...register("slug")} placeholder="auto-generated-if-empty" />
      </div>
      <div>
        <label className="label">Description</label>
        <textarea className="textarea" rows={3} {...register("description")} />
      </div>
      <ImageInput value={image} onChange={(value) => setValue("image", value)} label="Image" />
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Display order</label>
          <input type="number" className="input" {...register("display_order", { valueAsNumber: true })} />
        </div>
        <label className="mt-6 flex items-center gap-2 text-sm text-body">
          <input type="checkbox" className="h-4 w-4 accent-[var(--color-primary)]" {...register("is_active")} />
          Active
        </label>
      </div>
      <div className="flex justify-end gap-2 border-t border-line pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Saving..." : "Save category"}
        </Button>
      </div>
    </form>
  );
}
