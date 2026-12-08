"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Images, Pencil, Play, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { adminApi } from "@/lib/admin-api";
import { resolveMediaUrl } from "@/lib/utils";
import { getErrorMessage } from "@/lib/api-client";
import { AdminPageHeader, AdminCard, TableSkeleton } from "@/components/admin/admin-ui";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ImageInput } from "@/components/admin/image-input";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { useToast } from "@/providers/toast-provider";
import type { GalleryMedia } from "@/lib/types";

type FormValues = {
  album_id: string;
  title: string;
  caption: string;
  description: string;
  media_type: string;
  url: string;
  thumbnail_url: string;
  video_url: string;
  alt_text: string;
  display_order: number;
  is_featured: boolean;
  is_published: boolean;
};

export default function AdminGalleryMediaPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [albumId, setAlbumId] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<GalleryMedia | "new" | null>(null);
  const [deleting, setDeleting] = useState<GalleryMedia | null>(null);

  const albumsQuery = useQuery({
    queryKey: ["admin-gallery-albums-all"],
    queryFn: () => adminApi.galleryAlbums.list({ page_size: 100 }),
  });
  const listQuery = useQuery({
    queryKey: ["admin-gallery-media", { albumId, page }],
    queryFn: () => adminApi.galleryMedia.list({ album_id: albumId || undefined, page, page_size: 24 }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => adminApi.galleryMedia.remove(id),
    onSuccess: () => {
      toast.success("Media deleted");
      setDeleting(null);
      queryClient.invalidateQueries({ queryKey: ["admin-gallery-media"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (error) => toast.error("Could not delete", getErrorMessage(error)),
  });

  const albums = albumsQuery.data?.items || [];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Gallery media"
        description="Upload photos and add videos to gallery albums."
        actions={
          <Button size="sm" onClick={() => setEditing("new")} disabled={!albums.length}>
            <Plus size={15} /> Add media
          </Button>
        }
      />

      {!albumsQuery.isLoading && !albums.length ? (
        <AdminCard>
          <EmptyState
            icon={Images}
            title="Create an album first"
            description="Gallery media must belong to an album. Create an album, then add photos or videos."
            className="border-0"
            action={
              <a href="/admin/gallery-albums" className="btn btn-primary btn-sm">
                <Plus size={14} /> New album
              </a>
            }
          />
        </AdminCard>
      ) : (
        <>
          <AdminCard>
            <div className="border-b border-line p-4">
              <select
                value={albumId}
                onChange={(event) => {
                  setAlbumId(event.target.value);
                  setPage(1);
                }}
                className="select w-auto py-2 text-sm"
              >
                <option value="">All albums</option>
                {albums.map((album) => (
                  <option key={album.id} value={album.id}>
                    {album.title}
                  </option>
                ))}
              </select>
            </div>

            {listQuery.isLoading ? (
              <TableSkeleton rows={4} cols={4} />
            ) : listQuery.data?.items.length ? (
              <div className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-3 lg:grid-cols-4">
                {listQuery.data.items.map((item) => (
                  <div key={item.id} className="group overflow-hidden rounded-[var(--radius-md)] border border-line bg-surface">
                    <div className="relative aspect-square bg-canvas">
                      {item.media_type === "video" ? (
                        <span className="flex h-full items-center justify-center text-muted">
                          <Play size={28} />
                        </span>
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={resolveMediaUrl(item.thumbnail_url || item.url) || undefined} alt={item.alt_text || item.title || "Gallery media"} className="h-full w-full object-cover" />
                      )}
                      <div className="absolute right-2 top-2 flex gap-1 opacity-0 transition group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={() => setEditing(item)}
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-surface/90 text-ink shadow-sm"
                          aria-label="Edit media"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(item)}
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-surface/90 text-danger shadow-sm"
                          aria-label="Delete media"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                      {item.is_featured ? <span className="absolute left-2 top-2 badge badge-warning bg-surface/90">Featured</span> : null}
                    </div>
                    <div className="p-2.5">
                      <p className="truncate text-xs font-medium text-ink">{item.title || "Untitled"}</p>
                      <div className="mt-1 flex items-center justify-between">
                        <span className={item.is_published ? "badge badge-success" : "badge badge-muted"}>
                          {item.is_published ? "Live" : "Hidden"}
                        </span>
                        <span className="text-[0.62rem] uppercase text-muted">{item.media_type}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Images}
                title="No media in this view"
                description="Add photos or videos to build out the gallery."
                className="border-0"
              />
            )}

            {listQuery.data && listQuery.data.meta.pages > 1 ? (
              <div className="flex items-center justify-between border-t border-line px-5 py-3">
                <p className="text-xs text-muted">{listQuery.data.meta.total} items</p>
                <Pagination page={listQuery.data.meta.page} totalPages={listQuery.data.meta.pages} onPageChange={setPage} />
              </div>
            ) : null}
          </AdminCard>
        </>
      )}

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === "new" ? "Add gallery media" : "Edit gallery media"}
        size="md"
      >
        {editing !== null ? (
          <GalleryMediaForm
            key={editing === "new" ? "new" : editing.id}
            media={editing === "new" ? undefined : editing}
            albums={albums}
            onDone={() => {
              setEditing(null);
              queryClient.invalidateQueries({ queryKey: ["admin-gallery-media"] });
            }}
            onCancel={() => setEditing(null)}
          />
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this media?"
        description="This item will be permanently removed from the gallery."
        confirmLabel="Delete media"
        loading={remove.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
      />
    </div>
  );
}

function GalleryMediaForm({
  media,
  albums,
  onDone,
  onCancel,
}: {
  media?: GalleryMedia;
  albums: { id: string; title: string }[];
  onDone: () => void;
  onCancel: () => void;
}) {
  const toast = useToast();
  const {register, handleSubmit, setValue, control} = useForm<FormValues>({
    defaultValues: {
      album_id: media?.album_id || albums[0]?.id || "",
      title: media?.title || "",
      caption: media?.caption || "",
      description: media?.description || "",
      media_type: media?.media_type || "image",
      url: media?.url || "",
      thumbnail_url: media?.thumbnail_url || "",
      video_url: media?.video_url || "",
      alt_text: media?.alt_text || "",
      display_order: media?.display_order ?? 0,
      is_featured: media?.is_featured ?? false,
      is_published: media?.is_published ?? true,
    },
  });
  const url = useWatch({ control, name: "url" });

  const mediaType = useWatch({ control, name: "media_type" });

  const mutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      media ? adminApi.galleryMedia.update(media.id, payload) : adminApi.galleryMedia.create(payload),
    onSuccess: () => {
      toast.success(media ? "Media updated" : "Media added");
      onDone();
    },
    onError: (error) => toast.error("Could not save media", getErrorMessage(error)),
  });

  return (
    <form
      onSubmit={handleSubmit((values) =>
        mutation.mutate({
          ...values,
          url: values.url || values.video_url,
          album_id: values.album_id || null,
          display_order: Number(values.display_order) || 0,
        })
      )}
      className="space-y-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Album *</label>
          <select className="select" {...register("album_id", { required: true })}>
            {albums.map((album) => (
              <option key={album.id} value={album.id}>
                {album.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Media type</label>
          <select className="select" {...register("media_type")}>
            <option value="image">Image</option>
            <option value="video">Video</option>
          </select>
        </div>
      </div>
      <div>
        <label className="label">Title</label>
        <input className="input" {...register("title")} />
      </div>
      {mediaType === "video" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Video URL *</label>
            <input className="input" {...register("video_url", { required: true })} placeholder="YouTube, Vimeo or MP4 URL" />
          </div>
          <div>
            <label className="label">Poster image URL</label>
            <input className="input" {...register("url")} placeholder="Thumbnail image URL" />
          </div>
        </div>
      ) : (
        <ImageInput value={url} onChange={(value) => setValue("url", value)} label="Image *" />
      )}
      <div>
        <label className="label">Caption</label>
        <input className="input" {...register("caption")} />
      </div>
      <div>
        <label className="label">Description</label>
        <textarea className="textarea" rows={2} {...register("description")} />
      </div>
      <div>
        <label className="label">Alt text</label>
        <input className="input" {...register("alt_text")} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Display order</label>
          <input type="number" className="input" {...register("display_order", { valueAsNumber: true })} />
        </div>
        <div className="flex flex-col justify-end gap-1.5 pb-1">
          <label className="flex items-center gap-2 text-sm text-body">
            <input type="checkbox" className="h-4 w-4 accent-[var(--color-primary)]" {...register("is_featured")} />
            Featured
          </label>
          <label className="flex items-center gap-2 text-sm text-body">
            <input type="checkbox" className="h-4 w-4 accent-[var(--color-primary)]" {...register("is_published")} />
            Published
          </label>
        </div>
      </div>
      <div className="flex justify-end gap-2 border-t border-line pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Saving..." : "Save media"}
        </Button>
      </div>
    </form>
  );
}
