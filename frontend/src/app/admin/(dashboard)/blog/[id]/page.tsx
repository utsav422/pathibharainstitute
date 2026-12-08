"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { adminApi } from "@/lib/admin-api";
import { BlogForm } from "../blog-form";
import { EmptyState } from "@/components/ui/empty-state";

export default function EditBlogPage() {
  const params = useParams<{ id: string }>();
  const query = useQuery({
    queryKey: ["admin-blog", params.id],
    queryFn: () => adminApi.blogs.get(params.id),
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
        title="Article not found"
        description="This article may have been deleted or the link is incorrect."
        action={
          <Link href="/admin/blog" className="btn btn-secondary">
            Back to articles
          </Link>
        }
      />
    );
  }

  return <BlogForm post={query.data} />;
}
