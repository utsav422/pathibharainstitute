import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { ServicesBrowser } from "@/components/site/services-browser";

export const metadata: Metadata = {
  title: "Caregiving Services",
  description:
    "Training, home care, nursing support, elderly care and career counseling from Pathibhara Institute of Training and Skills in Damak, Jhapa.",
  alternates: { canonical: "/services" },
};

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  return (
    <>
      <PageHero
        eyebrow="What we offer"
        title="Care and learning, delivered with purpose"
        description="From practical training and hands-on support to home care and career guidance, our services are built around dignity, safety and real human needs."
        breadcrumb={[{ label: "Services" }]}
      />
      <ServicesBrowser initialCategory={params.category} />
    </>
  );
}
