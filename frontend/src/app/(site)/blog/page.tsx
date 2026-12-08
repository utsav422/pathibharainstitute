import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { BlogBrowser } from "@/components/site/blog-browser";

export const metadata: Metadata = {
  title: "Insights and Updates",
  description:
    "Practical articles on caregiving, elderly care, health and social care, training and career guidance from Pathibhara Institute of Training and Skills.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  return (
    <>
      <PageHero
        eyebrow="Knowledge hub"
        title="Insights for better caregiving"
        description="Practical guidance, sector updates and stories from the field of care, written for trainees, caregivers and families."
        breadcrumb={[{ label: "Blog" }]}
      />
      <BlogBrowser initialCategory={params.category} />
    </>
  );
}
