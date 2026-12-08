import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, Download, FileText, Pin } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { RichContent } from "@/components/site/rich-content";
import { SectionHeading } from "@/components/ui/section-heading";
import { ButtonLink } from "@/components/ui/button";
import { serverGet } from "@/lib/server-api";
import { formatDate } from "@/lib/utils";
import type { Notice, Paginated } from "@/lib/types";

type Params = { slug: string };

async function getNotice(slug: string) {
  return serverGet<Notice>(`/notices/${slug}`);
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const notice = await getNotice(slug);
  if (!notice) return { title: "Notice not found" };
  return {
    title: notice.title,
    description: notice.short_description || undefined,
    alternates: { canonical: `/notices/${notice.slug}` },
  };
}

export default async function NoticeDetailPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const notice = await getNotice(slug);
  if (!notice) notFound();

  const latest = await serverGet<Paginated<Notice>>("/notices?page_size=4");
  const others = (latest?.items ?? []).filter((item) => item.id !== notice.id).slice(0, 3);

  return (
    <>
      <PageHero
        eyebrow={notice.category || "Official notice"}
        title={notice.title}
        description={notice.short_description || ""}
        image={notice.image}
        breadcrumb={[{ label: "Notices", href: "/notices" }, { label: notice.title }]}
      >
        <div className="flex flex-wrap items-center gap-3 text-xs text-white/65">
          {notice.published_at ? (
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays size={13} /> {formatDate(notice.published_at)}
            </span>
          ) : null}
          {notice.is_pinned ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-warm px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-wide text-primary-dark">
              <Pin size={10} /> Pinned
            </span>
          ) : null}
        </div>
      </PageHero>

      <section className="section bg-canvas">
        <div className="container-page max-w-3xl">
          <Link href="/notices" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
            <ArrowLeft size={15} /> Back to notices
          </Link>

          <div className="mt-8 rounded-[var(--radius-xl)] border border-line bg-surface p-6 sm:p-9">
            {notice.content ? <RichContent html={notice.content} className="prose-article" /> : <p className="text-muted">No further details are available for this notice.</p>}

            {notice.attachment ? (
              <div className="mt-8 flex flex-col gap-3 rounded-[var(--radius-md)] border border-line bg-canvas p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-xs)] bg-accent-soft text-primary">
                    <FileText size={18} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink">Download attachment</p>
                    <p className="text-xs text-muted">Official document related to this notice</p>
                  </div>
                </div>
                <a href={notice.attachment} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                  <Download size={15} /> Open file
                </a>
              </div>
            ) : null}
          </div>

          <div className="mt-6 rounded-[var(--radius-md)] border border-warning/20 bg-warning-soft p-4 text-xs leading-relaxed text-warning/90">
            This notice was published by Pathibhara Institute of Training and Skills. For confirmation or clarification,
            please contact the institute directly using the details on our contact page.
          </div>
        </div>
      </section>

      {others.length ? (
        <section className="section bg-surface pt-0">
          <div className="container-page">
            <SectionHeading
              eyebrow="More updates"
              title="Other notices"
              actions={
                <ButtonLink href="/notices" variant="secondary">
                  All notices <ArrowRight size={16} />
                </ButtonLink>
              }
            />
            <div className="mt-10 grid gap-4">
              {others.map((item) => (
                <Link
                  key={item.id}
                  href={`/notices/${item.slug}`}
                  className="group flex items-center justify-between gap-4 rounded-[var(--radius-md)] border border-line bg-canvas p-4 transition hover:border-primary/30 hover:shadow-[var(--shadow-soft)]"
                >
                  <div>
                    <p className="text-xs text-muted">{item.published_at ? formatDate(item.published_at) : ""}</p>
                    <p className="mt-1 font-medium text-ink group-hover:text-primary">{item.title}</p>
                  </div>
                  <ArrowRight size={16} className="shrink-0 text-muted transition group-hover:translate-x-1 group-hover:text-primary" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
