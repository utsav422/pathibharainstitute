import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { CareersBrowser } from "@/components/site/careers-browser";

export const metadata: Metadata = {
  title: "Careers",
  description:
    "Explore open career opportunities at Pathibhara Institute of Training and Skills. Join our team of instructors, counsellors and care professionals in Damak, Jhapa.",
  alternates: { canonical: "/careers" },
};

export default function CareersPage() {
  return (
    <>
      <PageHero
        eyebrow="Work with us"
        title="Build a career that makes a difference"
        description="Join a team committed to practical, compassionate caregiving education. Explore open roles and apply online to become part of Pathibhara Institute."
        breadcrumb={[{ label: "Careers" }]}
      />
      <CareersBrowser />
    </>
  );
}
