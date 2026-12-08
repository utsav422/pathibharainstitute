import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { NoticesBrowser } from "@/components/site/notices-browser";

export const metadata: Metadata = {
  title: "Notices and Announcements",
  description:
    "Official notices, admission announcements and updates from Pathibhara Institute of Training and Skills, Damak, Jhapa.",
  alternates: { canonical: "/notices" },
};

export default function NoticesPage() {
  return (
    <>
      <PageHero
        eyebrow="Stay informed"
        title="Notices and announcements"
        description="Official updates about admissions, programmes, examinations and institute events. Important information, published in one place."
        breadcrumb={[{ label: "Notices" }]}
      />
      <NoticesBrowser />
    </>
  );
}
