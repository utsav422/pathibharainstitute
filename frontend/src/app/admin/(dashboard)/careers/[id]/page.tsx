"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { adminApi } from "@/lib/admin-api";
import { CareerForm } from "../career-form";
import { EmptyState } from "@/components/ui/empty-state";

export default function EditCareerPage() {
  const params = useParams<{ id: string }>();
  const careerQuery = useQuery({
    queryKey: ["admin-career", params.id],
    queryFn: () => adminApi.careers.get(params.id),
    enabled: Boolean(params.id),
  });

  if (careerQuery.isLoading) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-10 w-64" />
        <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
          <div className="skeleton h-[520px]" />
          <div className="skeleton h-[420px]" />
        </div>
      </div>
    );
  }

  if (careerQuery.isError || !careerQuery.data) {
    return (
      <EmptyState
        title="Career not found"
        description="This opening may have been deleted or the link is incorrect."
        action={
          <Link href="/admin/careers" className="btn btn-secondary">
            Back to careers
          </Link>
        }
      />
    );
  }

  return <CareerForm career={careerQuery.data} />;
}
