import type { MetadataRoute } from "next";
import { serverGet } from "@/lib/server-api";
import type {
  BlogPostListItem,
  CareerOpeningListItem,
  CourseListItem,
  GalleryAlbum,
  Notice,
  Paginated,
  ServiceListItem,
} from "@/lib/types";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://pathibharainstitute.org.np";

const staticRoutes: { path: string; priority: number; changeFrequency: "daily" | "weekly" | "monthly" | "yearly" }[] = [
  { path: "", priority: 1, changeFrequency: "weekly" },
  { path: "/about", priority: 0.8, changeFrequency: "monthly" },
  { path: "/courses", priority: 0.9, changeFrequency: "weekly" },
  { path: "/services", priority: 0.9, changeFrequency: "weekly" },
  { path: "/blog", priority: 0.8, changeFrequency: "weekly" },
  { path: "/gallery", priority: 0.7, changeFrequency: "monthly" },
  { path: "/notices", priority: 0.8, changeFrequency: "daily" },
  { path: "/careers", priority: 0.8, changeFrequency: "weekly" },
  { path: "/contact", priority: 0.7, changeFrequency: "monthly" },
  { path: "/apply", priority: 0.8, changeFrequency: "monthly" },
  { path: "/privacy", priority: 0.3, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.3, changeFrequency: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const [courses, services, blogs, notices, careers, albums] = await Promise.all([
    serverGet<Paginated<CourseListItem>>("/courses?page_size=100"),
    serverGet<Paginated<ServiceListItem>>("/services?page_size=100"),
    serverGet<Paginated<BlogPostListItem>>("/blogs?page_size=100"),
    serverGet<Paginated<Notice>>("/notices?page_size=100"),
    serverGet<Paginated<CareerOpeningListItem>>("/careers?page_size=100"),
    serverGet<GalleryAlbum[]>("/gallery/albums"),
  ]);

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  courses?.items.forEach((course) => {
    entries.push({
      url: `${baseUrl}/courses/${course.slug}`,
      lastModified: new Date(course.updated_at),
      changeFrequency: "monthly",
      priority: 0.7,
    });
  });

  services?.items.forEach((service) => {
    entries.push({
      url: `${baseUrl}/services/${service.slug}`,
      lastModified: new Date(service.updated_at),
      changeFrequency: "monthly",
      priority: 0.6,
    });
  });

  blogs?.items.forEach((post) => {
    entries.push({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: new Date(post.updated_at),
      changeFrequency: "monthly",
      priority: 0.6,
    });
  });

  notices?.items.forEach((notice) => {
    entries.push({
      url: `${baseUrl}/notices/${notice.slug}`,
      lastModified: new Date(notice.updated_at),
      changeFrequency: "weekly",
      priority: 0.5,
    });
  });

  careers?.items.forEach((career) => {
    entries.push({
      url: `${baseUrl}/careers/${career.slug}`,
      lastModified: new Date(career.updated_at),
      changeFrequency: "weekly",
      priority: 0.6,
    });
  });

  albums?.forEach((album) => {
    entries.push({
      url: `${baseUrl}/gallery?album=${album.slug}`,
      lastModified: new Date(album.created_at),
      changeFrequency: "monthly",
      priority: 0.4,
    });
  });

  return entries;
}
