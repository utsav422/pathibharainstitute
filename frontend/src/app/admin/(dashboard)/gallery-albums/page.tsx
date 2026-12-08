"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { GalleryHorizontalEnd, Pencil, Plus, Trash2 } from "lucide-react";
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
import type { GalleryAlbum } from "@/lib/types";
import { resolveMediaUrl } from "@/lib/utils";

type FormValues = {
  title: string;
  slug: string;
  description: string;
  cover_image: string;
  category_id: string;
  display_order: number;
  is_published: boolean;
};

export default function AdminGalleryAlbumsPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<GalleryAlbum | "new" | null>(null);
  const [deleting, setDeleting] = useState<GalleryAlbum | null>(null);

  const listQuery = useQuery({
    queryKey: ["admin-gallery-albums"],
    queryFn: () => adminApi.galleryAlbums.list({ page_size: 100 }),
  });
  const categoriesQuery = useQuery({
    queryKey: ["admin-gallery-categories-all"],
    queryFn: () => adminApi.galleryCategories.list({ page_size: 100 }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => adminApi.galleryAlbums.remove(id),
    onSuccess: () => {
      toast.success("Album deleted");
      setDeleting(null);
      queryClient.invalidateQueries({ queryKey: ["admin-gallery-albums"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (error) => toast.error("Could not delete", getErrorMessage(error)),
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Gallery albums"
        description="Create albums to group related photos and videos."
        actions={
          <Button size="sm" onClick={() => setEditing("new")}>
            <Plus size={15} /> New album
          </Button>
        }
      />

      {listQuery.isLoading ? (
        <AdminCard>
          <TableSkeleton rows={6} cols={4} />
        </AdminCard>
      ) : listQuery.data?.items.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {listQuery.data.items.map((album) => (
            <AdminCard key={album.id} className="overflow-hidden">
              <div className="relative aspect-[16/10] bg-canvas">
                {album.cover_image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={resolveMediaUrl(album.cover_image) || undefined} alt={album.title} className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full items-center justify-center text-muted">
                    <GalleryHorizontalEnd size={32} />
                  </span>
                )}
                <span className="absolute left-3 top-3 badge badge-muted bg-surface/90">{album.media?.length ?? 0} items</span>
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-ink">{album.title}</p>
                    <p className="mt-0.5 truncate text-xs text-muted">{album.category?.name || "Uncategorised"}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEditing(album)}
                      className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-muted transition hover:bg-accent-soft hover:text-primary"
                      aria-label={`Edit ${album.title}`}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleting(album)}
                      className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-muted transition hover:bg-danger-soft hover:text-danger"
                      aria-label={`Delete ${album.title}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <span className={album.is_published ? "badge badge-success" : "badge badge-muted"}>
                    {album.is_published ? "Published" : "Draft"}
                  </span>
                  <span className="text-[0.68rem] text-muted">Order {album.display_order}</span>
                </div>
              </div>
            </AdminCard>
          ))}
        </div>
      ) : (
        <AdminCard>
          <EmptyState
            icon={GalleryHorizontalEnd}
            title="No albums yet"
            description="Create your first album to start publishing gallery photos."
            className="border-0"
            action={
              <Button size="sm" onClick={() => setEditing("new")}>
                <Plus size={14} /> New album
              </Button>
            }
          />
        </AdminCard>
      )}

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === "new" ? "New album" : "Edit album"}
        size="md"
      >
        {editing !== null ? (
          <AlbumForm
            key={editing === "new" ? "new" : editing.id}
            album={editing === "new" ? undefined : editing}
            categories={categoriesQuery.data?.items || []}
            onDone={() => {
              setEditing(null);
              queryClient.invalidateQueries({ queryKey: ["admin-gallery-albums"] });
            }}
            onCancel={() => setEditing(null)}
          />
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this album?"
        description={deleting ? `“${deleting.title}” will be deleted. Media inside the album will be unassigned.` : undefined}
        confirmLabel="Delete album"
        loading={remove.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
      />
    </div>
  );
}

function AlbumForm({
  album,
  categories,
  onDone,
  onCancel,
}: {
  album?: GalleryAlbum;
  categories: { id: string; name: string }[];
  onDone: () => void;
  onCancel: () => void;
}) {
  const toast = useToast();
  const {register, handleSubmit, setValue, control} = useForm<FormValues>({
    defaultValues: {
      title: album?.title || "",
      slug: album?.slug || "",
      description: album?.description || "",
      cover_image: album?.cover_image || "",
      category_id: album?.category?.id || "",
      display_order: album?.display_order ?? 0,
      is_published: album?.is_published ?? true,
    },
  });
  const coverImage = useWatch({ control, name: "cover_image" });

  const mutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      album ? adminApi.galleryAlbums.update(album.id, payload) : adminApi.galleryAlbums.create(payload),
    onSuccess: () => {
      toast.success(album ? "Album updated" : "Album created");
      onDone();
    },
    onError: (error) => toast.error("Could not save album", getErrorMessage(error)),
  });

  return (
    <form
      onSubmit={handleSubmit((values) =>
        mutation.mutate({
          ...values,
          category_id: values.category_id || null,
          display_order: Number(values.display_order) || 0,
        })
      )}
      className="space-y-4"
    >
      <div>
        <label className="label">Title *</label>
        <input className="input" {...register("title", { required: true })} />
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
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="label">Description</label>
        <textarea className="textarea" rows={3} {...register("description")} />
      </div>
      <ImageInput value={coverImage} onChange={(value) => setValue("cover_image", value)} label="Cover image" />
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Display order</label>
          <input type="number" className="input" {...register("display_order", { valueAsNumber: true })} />
        </div>
        <label className="mt-6 flex items-center gap-2 text-sm text-body">
          <input type="checkbox" className="h-4 w-4 accent-[var(--color-primary)]" {...register("is_published")} />
          Published
        </label>
      </div>
      <div className="flex justify-end gap-2 border-t border-line pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Saving..." : "Save album"}
        </Button>
      </div>
    </form>
  );
}
