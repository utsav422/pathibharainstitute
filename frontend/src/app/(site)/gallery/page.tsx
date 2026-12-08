import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { GalleryBrowser } from "@/components/site/gallery-browser";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Photos and moments from training sessions, practical demonstrations and events at Pathibhara Institute of Training and Skills.",
  alternates: { canonical: "/gallery" },
};

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  return (
    <>
      <PageHero
        eyebrow="Life at the institute"
        title="Moments of learning and care"
        description="A look inside our classrooms, practical sessions and community activities. Real skills begin with real practice."
        breadcrumb={[{ label: "Gallery" }]}
      />
      <GalleryBrowser initialCategory={params.category} />
    </>
  );
}
