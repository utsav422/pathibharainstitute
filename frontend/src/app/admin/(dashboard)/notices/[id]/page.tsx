"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { adminApi } from "@/lib/admin-api";
import { NoticeForm } from "../notice-form";
import { EmptyState } from "@/components/ui/empty-state";

export default function EditNoticePage() {
  const params = useParams<{ id: string }>();
  const query = useQuery({
    queryKey: ["admin-notice", params.id],
    queryFn: () => adminApi.notices.get(params.id),
    enabled: Boolean(params.id),
  });

  if (query.isLoading) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-10 w-64" />
        <div className="skeleton h-[480px]" />
      </div>
    );
  }

  if (query.isError || !query.data) {
    return (
      <EmptyState
        title="Notice not found"
        description="This notice may have been deleted or the link is incorrect."
        action={
          <Link href="/admin/notices" className="btn btn-secondary">
            Back to notices
          </Link>
        }
      />
    );
  }

  return <NoticeForm notice={query.data} />;
}
