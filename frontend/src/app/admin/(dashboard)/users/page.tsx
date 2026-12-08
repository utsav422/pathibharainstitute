"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Search, ShieldCheck, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { adminApi } from "@/lib/admin-api";
import { getErrorMessage } from "@/lib/api-client";
import { AdminPageHeader, AdminCard, TableSkeleton } from "@/components/admin/admin-ui";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { useToast } from "@/providers/toast-provider";
import { formatDateTime } from "@/lib/utils";
import type { AdminUser } from "@/lib/types";

export default function AdminUsersPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<AdminUser | "new" | null>(null);
  const [deleting, setDeleting] = useState<AdminUser | null>(null);

  const listQuery = useQuery({
    queryKey: ["admin-users", { search, page }],
    queryFn: () => adminApi.users.list({ search, page, page_size: 20 }),
  });
  const rolesQuery = useQuery({ queryKey: ["admin-roles"], queryFn: adminApi.users.roles });

  const remove = useMutation({
    mutationFn: (id: string) => adminApi.users.remove(id),
    onSuccess: () => {
      toast.success("User deactivated and removed");
      setDeleting(null);
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (error) => toast.error("Could not delete user", getErrorMessage(error)),
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Admin users"
        description="Manage who can sign in to the dashboard and what they can access."
        actions={
          <Button size="sm" onClick={() => setEditing("new")}>
            <Plus size={15} /> Add user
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
              placeholder="Search by name or email..."
            />
          </div>
        </div>

        {listQuery.isLoading ? (
          <TableSkeleton rows={6} cols={4} />
        ) : listQuery.data?.items.length ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-[0.68rem] uppercase tracking-wide text-muted">
                    <th className="px-5 py-3 font-semibold">User</th>
                    <th className="px-5 py-3 font-semibold">Role</th>
                    <th className="px-5 py-3 font-semibold">Last login</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {listQuery.data.items.map((user) => (
                    <tr key={user.id} className="transition hover:bg-canvas/60">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-ink">{user.full_name}</p>
                        <p className="text-xs text-muted">{user.email}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={user.role?.name === "SUPER_ADMIN" ? "badge badge-info" : "badge badge-muted"}>
                          {user.role?.name?.replace("_", " ") || "—"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-muted">
                        {user.last_login_at ? formatDateTime(user.last_login_at) : "Never"}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={user.is_active ? "badge badge-success" : "badge badge-muted"}>
                          {user.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setEditing(user)}
                            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-muted transition hover:bg-accent-soft hover:text-primary"
                            aria-label={`Edit ${user.full_name}`}
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleting(user)}
                            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-muted transition hover:bg-danger-soft hover:text-danger"
                            aria-label={`Remove ${user.full_name}`}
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
              <p className="text-xs text-muted">{listQuery.data.meta.total} users total</p>
              <Pagination page={listQuery.data.meta.page} totalPages={listQuery.data.meta.pages} onPageChange={setPage} />
            </div>
          </>
        ) : (
          <EmptyState icon={Users} title="No users found" description="Add staff accounts to collaborate in the dashboard." className="border-0" />
        )}
      </AdminCard>

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === "new" ? "Add admin user" : "Edit admin user"}
        size="md"
      >
        {editing !== null ? (
          <UserForm
            key={editing === "new" ? "new" : editing.id}
            user={editing === "new" ? undefined : editing}
            roles={rolesQuery.data || []}
            onDone={() => {
              setEditing(null);
              queryClient.invalidateQueries({ queryKey: ["admin-users"] });
            }}
            onCancel={() => setEditing(null)}
          />
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Remove this user?"
        description={deleting ? `${deleting.full_name} (${deleting.email}) will be deactivated and can no longer sign in.` : undefined}
        confirmLabel="Remove user"
        loading={remove.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
      />
    </div>
  );
}

type FormValues = {
  full_name: string;
  email: string;
  password: string;
  role_name: string;
  is_active: boolean;
};

function UserForm({
  user,
  roles,
  onDone,
  onCancel,
}: {
  user?: AdminUser;
  roles: { id: string; name: string }[];
  onDone: () => void;
  onCancel: () => void;
}) {
  const toast = useToast();
  const { register, handleSubmit } = useForm<FormValues>({
    defaultValues: {
      full_name: user?.full_name || "",
      email: user?.email || "",
      password: "",
      role_name: user?.role?.name || "ADMIN",
      is_active: user?.is_active ?? true,
    },
  });

  const mutation = useMutation({
    mutationFn: (values: FormValues) => {
      if (user) {
        return adminApi.users.update(user.id, {
          full_name: values.full_name,
          role_name: values.role_name,
          is_active: values.is_active,
          ...(values.password ? { password: values.password } : {}),
        });
      }
      return adminApi.users.create({
        full_name: values.full_name,
        email: values.email,
        password: values.password,
        role_name: values.role_name,
      });
    },
    onSuccess: () => {
      toast.success(user ? "User updated" : "User created");
      onDone();
    },
    onError: (error) => toast.error("Could not save user", getErrorMessage(error)),
  });

  return (
    <form onSubmit={handleSubmit((values) => mutation.mutate(values))} className="space-y-4">
      <div>
        <label className="label">Full name *</label>
        <input className="input" {...register("full_name", { required: true })} />
      </div>
      <div>
        <label className="label">Email *</label>
        <input type="email" className="input" {...register("email", { required: !user })} disabled={Boolean(user)} />
        {user ? <p className="mt-1 text-[0.68rem] text-muted">Email addresses cannot be changed.</p> : null}
      </div>
      <div>
        <label className="label">{user ? "New password" : "Password *"}</label>
        <input
          type="password"
          className="input"
          {...register("password", { required: !user, minLength: 8 })}
          placeholder={user ? "Leave blank to keep current password" : "At least 8 characters"}
          autoComplete="new-password"
        />
      </div>
      <div>
        <label className="label">Role</label>
        <select className="select" {...register("role_name")}>
          {roles.length ? (
            roles.map((role) => (
              <option key={role.id} value={role.name}>
                {role.name.replace("_", " ")}
              </option>
            ))
          ) : (
            <>
              <option value="ADMIN">ADMIN</option>
              <option value="SUPER_ADMIN">SUPER ADMIN</option>
            </>
          )}
        </select>
        <p className="mt-1 flex items-center gap-1 text-[0.68rem] text-muted">
          <ShieldCheck size={11} /> Super admins can manage other users.
        </p>
      </div>
      {user ? (
        <label className="flex items-center gap-2 text-sm text-body">
          <input type="checkbox" className="h-4 w-4 accent-[var(--color-primary)]" {...register("is_active")} />
          Active account
        </label>
      ) : null}
      <div className="flex justify-end gap-2 border-t border-line pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Saving..." : "Save user"}
        </Button>
      </div>
    </form>
  );
}
