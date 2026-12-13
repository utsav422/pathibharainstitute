import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, Clock3, UserRound } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { RichContent } from "@/components/site/rich-content";
import { SectionHeading } from "@/components/ui/section-heading";
import { ButtonLink } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";
import { CtaSection } from "@/components/site/cta-section";
import { serverGet } from "@/lib/server-api";
import { formatDate, getInitials } from "@/lib/utils";
import type { BlogPostDetail, BlogPostListItem, ContactInformation, Paginated } from "@/lib/types";

type Params = { slug: string };

async function getPost(slug: string) {
  return serverGet<BlogPostDetail>(`/blogs/${slug}`);
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Article not found" };
  const description = post.seo_description || post.excerpt || undefined;
  return {
    title: post.seo_title || post.title,
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description,
      publishedTime: post.published_at || undefined,
      authors: post.author_name ? [post.author_name] : undefined,
      images: post.cover_image ? [{ url: post.cover_image }] : undefined,
    },
  };
}

export default async function BlogDetailPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const [related, contact] = await Promise.all([
    post.category
      ? serverGet<Paginated<BlogPostListItem>>(`/blogs?category=${post.category.slug}&page_size=4`)
      : Promise.resolve(null),
    serverGet<ContactInformation>("/contact"),
  ]);

  const relatedPosts = (related?.items ?? []).filter((item) => item.id !== post.id).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt || undefined,
    image: post.cover_image || undefined,
    datePublished: post.published_at || undefined,
    dateModified: post.updated_at,
    author: { "@type": "Person", name: post.author_name || "Pathibhara Institute" },
    publisher: {
      "@type": "Organization",
      name: "Pathibhara Institute of Training and Skills",
      logo: { "@type": "ImageObject", url: "/brand-mark-logo.png" },
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero
        eyebrow={post.category?.name || "Article"}
        title={post.title}
        description={post.excerpt || ""}
        image={post.cover_image}
        breadcrumb={[{ label: "Blog", href: "/blog" }, { label: post.title }]}
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/65">
          {post.published_at ? (
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays size={13} /> {formatDate(post.published_at)}
            </span>
          ) : null}
          {post.author_name ? (
            <span className="inline-flex items-center gap-1.5">
              <UserRound size={13} /> {post.author_name}
            </span>
          ) : null}
          {post.reading_minutes ? (
            <span className="inline-flex items-center gap-1.5">
              <Clock3 size={13} /> {post.reading_minutes} min read
            </span>
          ) : null}
        </div>
      </PageHero>

      <article className="section bg-canvas">
        <div className="container-page max-w-3xl">
          <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
            <ArrowLeft size={15} /> Back to all articles
          </Link>

          <div className="mt-8">
            <RichContent html={post.content || ""} className="prose-article" />
          </div>

          <div className="mt-12 flex flex-col gap-4 rounded-[var(--radius-lg)] border border-line bg-surface p-6 sm:flex-row sm:items-center">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent-soft font-display text-sm font-bold text-primary">
              {getInitials(post.author_name || "Pathibhara Institute")}
            </span>
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted">Written by</p>
              <p className="font-display text-base font-semibold text-ink">{post.author_name || "Pathibhara Institute"}</p>
              <p className="mt-0.5 text-xs text-muted">
                Pathibhara Institute of Training and Skills, Damak-6, Jhapa.
              </p>
            </div>
          </div>
        </div>
      </article>

      {relatedPosts.length ? (
        <section className="section bg-surface">
          <div className="container-page">
            <SectionHeading
              eyebrow="Keep reading"
              title="Related articles"
              actions={
                <ButtonLink href="/blog" variant="secondary">
                  All articles <ArrowRight size={16} />
                </ButtonLink>
              }
            />
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedPosts.map((item) => (
                <article
                  key={item.id}
                  className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-line bg-canvas transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[var(--shadow-card)]"
                >
                  <Link href={`/blog/${item.slug}`} className="block overflow-hidden">
                    <SmartImage
                      src={item.cover_image}
                      alt={item.title}
                      className="aspect-[16/10] w-full transition duration-500 group-hover:scale-[1.04]"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-xs text-muted">{item.published_at ? formatDate(item.published_at) : ""}</p>
                    <h3 className="mt-1.5 font-display text-base font-bold leading-snug text-ink group-hover:text-primary">
                      <Link href={`/blog/${item.slug}`}>{item.title}</Link>
                    </h3>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <CtaSection
        title="Want to turn knowledge into a caregiving career?"
        description="Explore our practical training programmes and speak with our team about the right path for you."
        contact={contact}
      />
    </>
  );
}
