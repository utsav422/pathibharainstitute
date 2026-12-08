"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { adminApi } from "@/lib/admin-api";
import { ServiceForm } from "../service-form";
import { EmptyState } from "@/components/ui/empty-state";

export default function EditServicePage() {
  const params = useParams<{ id: string }>();
  const query = useQuery({
    queryKey: ["admin-service", params.id],
    queryFn: () => adminApi.services.get(params.id),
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
        title="Service not found"
        description="This service may have been deleted or the link is incorrect."
        action={
          <Link href="/admin/services" className="btn btn-secondary">
            Back to services
          </Link>
        }
      />
    );
  }

  return <ServiceForm service={query.data} />;
}
