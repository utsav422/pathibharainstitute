"use client";

import { useQuery } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";
import { useState } from "react";
import { adminApi } from "@/lib/admin-api";
import { AdminPageHeader, AdminCard, StatusPill, TableSkeleton } from "@/components/admin/admin-ui";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { formatDateTime } from "@/lib/utils";

const actions = ["CREATE", "UPDATE", "DELETE", "LOGIN", "LOGOUT"];

export default function AdminAuditLogsPage() {
  const [action, setAction] = useState("");
  const [entityType, setEntityType] = useState("");
  const [page, setPage] = useState(1);

  const listQuery = useQuery({
    queryKey: ["admin-audit-logs", { action, entityType, page }],
    queryFn: () => adminApi.auditLogs({ action, entity_type: entityType, page, page_size: 30 }),
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Audit logs"
        description="A chronological record of changes made through the dashboard."
      />

      <AdminCard>
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row">
          <select
            value={action}
            onChange={(event) => {
              setAction(event.target.value);
              setPage(1);
            }}
            className="select w-auto py-2 text-sm"
          >
            <option value="">All actions</option>
            {actions.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
          <input
            value={entityType}
            onChange={(event) => {
              setEntityType(event.target.value);
              setPage(1);
            }}
            className="input w-auto py-2 text-sm sm:max-w-xs"
            placeholder="Filter by entity type..."
          />
        </div>

        {listQuery.isLoading ? (
          <TableSkeleton rows={8} cols={5} />
        ) : listQuery.data?.items.length ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-[0.68rem] uppercase tracking-wide text-muted">
                    <th className="px-5 py-3 font-semibold">When</th>
                    <th className="px-5 py-3 font-semibold">User</th>
                    <th className="px-5 py-3 font-semibold">Action</th>
                    <th className="px-5 py-3 font-semibold">Entity</th>
                    <th className="px-5 py-3 font-semibold">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {listQuery.data.items.map((log) => (
                    <tr key={log.id} className="align-top transition hover:bg-canvas/60">
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs text-muted">{formatDateTime(log.created_at)}</td>
                      <td className="px-5 py-3.5 text-xs text-body">{log.user_email || "System"}</td>
                      <td className="px-5 py-3.5">
                        <StatusPill status={log.action} />
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-xs font-medium text-ink">{log.entity_type || "—"}</p>
                        {log.entity_id ? <p className="font-mono text-[0.62rem] text-muted">{log.entity_id.slice(0, 8)}…</p> : null}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-muted">
                        {log.details && Object.keys(log.details).length ? (
                          <details>
                            <summary className="cursor-pointer text-primary">View</summary>
                            <pre className="mt-1 max-w-xs overflow-x-auto rounded bg-canvas p-2 text-[0.62rem]">
                              {JSON.stringify(log.details, null, 2)}
                            </pre>
                          </details>
                        ) : (
                          "—"
                        )}
                        {log.ip_address ? <p className="mt-1 text-[0.62rem]">IP {log.ip_address}</p> : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3">
              <p className="text-xs text-muted">{listQuery.data.meta.total} entries</p>
              <Pagination page={listQuery.data.meta.page} totalPages={listQuery.data.meta.pages} onPageChange={setPage} />
            </div>
          </>
        ) : (
          <EmptyState icon={ShieldCheck} title="No audit logs" description="Activity will appear here as changes are made." className="border-0" />
        )}
      </AdminCard>
    </div>
  );
}
