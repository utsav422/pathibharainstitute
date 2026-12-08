"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Copy, Image as ImageIcon, Search, Trash2, Upload } from "lucide-react";
import { useState } from "react";
import { adminApi } from "@/lib/admin-api";
import { resolveMediaUrl } from "@/lib/utils";
import { getErrorMessage } from "@/lib/api-client";
import { AdminPageHeader, AdminCard, TableSkeleton } from "@/components/admin/admin-ui";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { useToast } from "@/providers/toast-provider";
import { formatDateShort } from "@/lib/utils";
import type { MediaAsset } from "@/lib/types";

export default function AdminMediaPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [altText, setAltText] = useState("");
  const [deleting, setDeleting] = useState<MediaAsset | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const listQuery = useQuery({
    queryKey: ["admin-media", { search, page }],
    queryFn: () => adminApi.media.list({ search, page, page_size: 24 }),
  });

  const upload = useMutation({
    mutationFn: ({ file, alt }: { file: File; alt: string }) => adminApi.media.upload(file, alt || undefined),
    onSuccess: () => {
      toast.success("Image uploaded");
      setAltText("");
      queryClient.invalidateQueries({ queryKey: ["admin-media"] });
    },
    onError: (error) => toast.error("Upload failed", getErrorMessage(error)),
  });

  const remove = useMutation({
    mutationFn: (id: string) => adminApi.media.remove(id),
    onSuccess: () => {
      toast.success("Media deleted");
      setDeleting(null);
      queryClient.invalidateQueries({ queryKey: ["admin-media"] });
    },
    onError: (error) => toast.error("Could not delete", getErrorMessage(error)),
  });

  const handleUpload = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const fileInput = form.elements.namedItem("file") as HTMLInputElement | null;
    const file = fileInput?.files?.[0];
    if (!file) {
      toast.error("Choose an image", "Select a JPG, PNG, WEBP or GIF file first.");
      return;
    }
    upload.mutate(
      { file, alt: altText },
      {
        onSuccess: () => {
          form.reset();
        },
      }
    );
  };

  const copyUrl = async (asset: MediaAsset) => {
    try {
      await navigator.clipboard.writeText(asset.url);
      setCopied(asset.id);
      toast.success("URL copied");
      setTimeout(() => setCopied(null), 1500);
    } catch {
      toast.error("Could not copy", asset.url);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Media library" description="Upload and reuse images across the website." />

      <AdminCard title="Upload image" description="JPG, PNG, WEBP or GIF. Images are optimised on upload where possible.">
        <form onSubmit={handleUpload} className="grid gap-3 p-5 sm:grid-cols-[1fr_1fr_auto]">
          <input
            name="file"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="input py-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-accent-soft file:px-3 file:py-1 file:text-xs file:font-medium file:text-primary"
          />
          <input
            value={altText}
            onChange={(event) => setAltText(event.target.value)}
            className="input py-2 text-sm"
            placeholder="Alt text (optional)"
          />
          <Button type="submit" disabled={upload.isPending}>
            <Upload size={15} /> {upload.isPending ? "Uploading..." : "Upload"}
          </Button>
        </form>
      </AdminCard>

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
              placeholder="Search by filename..."
            />
          </div>
        </div>

        {listQuery.isLoading ? (
          <TableSkeleton rows={4} cols={4} />
        ) : listQuery.data?.items.length ? (
          <>
            <div className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
              {listQuery.data.items.map((asset) => (
                <div key={asset.id} className="group overflow-hidden rounded-[var(--radius-md)] border border-line bg-surface">
                  <div className="relative aspect-square bg-canvas">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={resolveMediaUrl(asset.thumbnail_url || asset.url) || undefined} alt={asset.alt_text || asset.original_name} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setDeleting(asset)}
                      className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-surface/90 text-danger opacity-0 shadow-sm transition group-hover:opacity-100"
                      aria-label={`Delete ${asset.original_name}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <div className="p-2.5">
                    <p className="truncate text-[0.68rem] font-medium text-ink" title={asset.original_name}>
                      {asset.original_name}
                    </p>
                    <p className="mt-0.5 text-[0.62rem] text-muted">
                      {asset.width && asset.height ? `${asset.width}×${asset.height} · ` : ""}
                      {(asset.size / 1024).toFixed(0)} KB · {formatDateShort(asset.created_at)}
                    </p>
                    <button
                      type="button"
                      onClick={() => copyUrl(asset)}
                      className="mt-2 flex w-full items-center justify-center gap-1 rounded-[var(--radius-xs)] border border-line py-1 text-[0.62rem] font-medium text-body transition hover:border-primary hover:text-primary"
                    >
                      {copied === asset.id ? <Check size={11} /> : <Copy size={11} />}
                      {copied === asset.id ? "Copied" : "Copy URL"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
            {listQuery.data.meta.pages > 1 ? (
              <div className="flex items-center justify-between border-t border-line px-5 py-3">
                <p className="text-xs text-muted">{listQuery.data.meta.total} files</p>
                <Pagination page={listQuery.data.meta.page} totalPages={listQuery.data.meta.pages} onPageChange={setPage} />
              </div>
            ) : null}
          </>
        ) : (
          <EmptyState icon={ImageIcon} title="No media yet" description="Upload an image to start building your media library." className="border-0" />
        )}
      </AdminCard>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this file?"
        description={deleting ? `“${deleting.original_name}” will be permanently deleted. Content using it will show a broken image.` : undefined}
        confirmLabel="Delete file"
        loading={remove.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
      />
    </div>
  );
}
