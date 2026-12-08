import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { NoticePopup } from "@/components/site/notice-popup";
import { serverGet } from "@/lib/server-api";
import type { Category, ContactInformation } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [contact, categories, settings] = await Promise.all([
    serverGet<ContactInformation>("/contact"),
    serverGet<Category[]>("/course-categories"),
    serverGet<Record<string, string>>("/settings"),
  ]);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <Navbar contact={contact} />
      <main id="main">{children}</main>
      <Footer contact={contact} categories={categories ?? []} settings={settings} />
      <NoticePopup />
    </>
  );
}
