"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { adminApi } from "@/lib/admin-api";
import { CourseForm } from "../course-form";
import { EmptyState } from "@/components/ui/empty-state";

export default function EditCoursePage() {
  const params = useParams<{ id: string }>();
  const courseQuery = useQuery({
    queryKey: ["admin-course", params.id],
    queryFn: () => adminApi.courses.get(params.id),
    enabled: Boolean(params.id),
  });

  if (courseQuery.isLoading) {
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

  if (courseQuery.isError || !courseQuery.data) {
    return (
      <EmptyState
        title="Course not found"
        description="This course may have been deleted or the link is incorrect."
        action={
          <Link href="/admin/courses" className="btn btn-secondary">
            Back to courses
          </Link>
        }
      />
    );
  }

  return <CourseForm course={courseQuery.data} />;
}
