"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Settings, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { adminApi, type SiteSetting } from "@/lib/admin-api";
import { getErrorMessage } from "@/lib/api-client";
import { AdminPageHeader, AdminCard, TableSkeleton } from "@/components/admin/admin-ui";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/providers/toast-provider";
import { formatDateTime } from "@/lib/utils";

const commonKeys = [
  "site_name",
  "site_tagline",
  "seo_title",
  "meta_description",
  "announcement",
  "admission_open",
  "phone",
  "email",
];

export default function AdminSettingsPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<SiteSetting | "new" | null>(null);
  const [deleting, setDeleting] = useState<SiteSetting | null>(null);

  const listQuery = useQuery({ queryKey: ["admin-settings"], queryFn: adminApi.settings.list });

  const remove = useMutation({
    mutationFn: (id: string) => adminApi.settings.remove(id),
    onSuccess: () => {
      toast.success("Setting deleted");
      setDeleting(null);
      queryClient.invalidateQueries({ queryKey: ["admin-settings"] });
    },
    onError: (error) => toast.error("Could not delete", getErrorMessage(error)),
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Site settings"
        description="Global key–value settings used throughout the website."
        actions={
          <Button size="sm" onClick={() => setEditing("new")}>
            <Plus size={15} /> New setting
          </Button>
        }
      />

      <AdminCard>
        {listQuery.isLoading ? (
          <TableSkeleton rows={8} cols={3} />
        ) : listQuery.data?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-[0.68rem] uppercase tracking-wide text-muted">
                  <th className="px-5 py-3 font-semibold">Key</th>
                  <th className="px-5 py-3 font-semibold">Value</th>
                  <th className="px-5 py-3 font-semibold">Updated</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {listQuery.data.map((setting) => (
                  <tr key={setting.id} className="transition hover:bg-canvas/60">
                    <td className="px-5 py-3.5">
                      <p className="font-mono text-xs font-medium text-ink">{setting.key}</p>
                      {setting.description ? <p className="mt-0.5 text-[0.68rem] text-muted">{setting.description}</p> : null}
                    </td>
                    <td className="max-w-sm px-5 py-3.5">
                      <p className="line-clamp-2 text-xs text-body">{setting.value || <span className="text-muted">Empty</span>}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-muted">{formatDateTime(setting.updated_at)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setEditing(setting)}
                          className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-muted transition hover:bg-accent-soft hover:text-primary"
                          aria-label={`Edit ${setting.key}`}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(setting)}
                          className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-muted transition hover:bg-danger-soft hover:text-danger"
                          aria-label={`Delete ${setting.key}`}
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
        ) : (
          <EmptyState
            icon={Settings}
            title="No settings yet"
            description="Create key–value settings such as site name or SEO defaults."
            className="border-0"
          />
        )}
      </AdminCard>

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === "new" ? "New setting" : "Edit setting"}
        size="md"
      >
        {editing !== null ? (
          <SettingForm
            key={editing === "new" ? "new" : editing.id}
            setting={editing === "new" ? undefined : editing}
            onDone={() => {
              setEditing(null);
              queryClient.invalidateQueries({ queryKey: ["admin-settings"] });
            }}
            onCancel={() => setEditing(null)}
          />
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this setting?"
        description={deleting ? `“${deleting.key}” will be removed. The website may fall back to defaults.` : undefined}
        confirmLabel="Delete setting"
        loading={remove.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
      />
    </div>
  );
}

function SettingForm({
  setting,
  onDone,
  onCancel,
}: {
  setting?: SiteSetting;
  onDone: () => void;
  onCancel: () => void;
}) {
  const toast = useToast();
  const { register, handleSubmit } = useForm({
    defaultValues: {
      key: setting?.key || "",
      value: setting?.value || "",
      description: setting?.description || "",
    },
  });

  const mutation = useMutation({
    mutationFn: (values: { key: string; value: string; description: string }) =>
      setting
        ? adminApi.settings.update(setting.id, { value: values.value, description: values.description })
        : adminApi.settings.create({ key: values.key, value: values.value, description: values.description }),
    onSuccess: () => {
      toast.success(setting ? "Setting updated" : "Setting saved");
      onDone();
    },
    onError: (error) => toast.error("Could not save setting", getErrorMessage(error)),
  });

  return (
    <form onSubmit={handleSubmit((values) => mutation.mutate(values))} className="space-y-4">
      <div>
        <label className="label">Key *</label>
        <input
          className="input font-mono text-sm"
          list="setting-keys"
          {...register("key", { required: true })}
          disabled={Boolean(setting)}
          placeholder="e.g. site_tagline"
        />
        <datalist id="setting-keys">
          {commonKeys.map((key) => (
            <option key={key} value={key} />
          ))}
        </datalist>
        {setting ? <p className="mt-1 text-[0.68rem] text-muted">Keys cannot be changed after creation.</p> : null}
      </div>
      <div>
        <label className="label">Value</label>
        <textarea className="textarea" rows={4} {...register("value")} />
      </div>
      <div>
        <label className="label">Description</label>
        <input className="input" {...register("description")} placeholder="Optional note for staff" />
      </div>
      <div className="flex justify-end gap-2 border-t border-line pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Saving..." : "Save setting"}
        </Button>
      </div>
    </form>
  );
}
