import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { CoursesBrowser } from "@/components/site/courses-browser";

export const metadata: Metadata = {
  title: "Caregiver Training Courses",
  description:
    "Explore caregiver training programmes at Pathibhara Institute of Training and Skills, including basic caregiving, nursing assistant, elderly care and health and social care courses.",
  alternates: { canonical: "/courses" },
};

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  return (
    <>
      <PageHero
        eyebrow="Training programmes"
        title="Courses that prepare you for real caregiving"
        description="Practical, person-centred training in caregiving, nursing assistance, elderly care and health and social care. Every programme is designed to build confidence and employable skills."
        breadcrumb={[{ label: "Courses" }]}
      />
      <CoursesBrowser initialCategory={params.category} />
    </>
  );
}
