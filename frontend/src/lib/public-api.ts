import { api } from "./api-client";
import type {
  BlogPostDetail,
  BlogPostListItem,
  CareerOpeningDetail,
  CareerOpeningListItem,
  CareerOptions,
  Category,
  ContactInformation,
  CourseDetail,
  CourseListItem,
  GalleryAlbum,
  GalleryMedia,
  HomepageSection,
  Notice,
  Paginated,
  ServiceDetail,
  ServiceListItem,
  Testimonial,
} from "./types";

export type ListParams = Record<string, string | number | boolean | undefined | null>;

function params(input?: ListParams) {
  if (!input) return undefined;
  const clean: Record<string, string | number | boolean> = {};
  Object.entries(input).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") clean[key] = value;
  });
  return clean;
}

export const publicApi = {
  courses: (p?: ListParams) => api.get<Paginated<CourseListItem>>("/courses", { params: params(p) }).then((r) => r.data),
  course: (slug: string) => api.get<CourseDetail>(`/courses/${slug}`).then((r) => r.data),
  courseCategories: () => api.get<Category[]>("/course-categories").then((r) => r.data),
  services: (p?: ListParams) => api.get<Paginated<ServiceListItem>>("/services", { params: params(p) }).then((r) => r.data),
  service: (slug: string) => api.get<ServiceDetail>(`/services/${slug}`).then((r) => r.data),
  serviceCategories: () => api.get<Category[]>("/service-categories").then((r) => r.data),
  blogs: (p?: ListParams) => api.get<Paginated<BlogPostListItem>>("/blogs", { params: params(p) }).then((r) => r.data),
  blog: (slug: string) => api.get<BlogPostDetail>(`/blogs/${slug}`).then((r) => r.data),
  blogCategories: () => api.get<Category[]>("/blog-categories").then((r) => r.data),
  gallery: (p?: ListParams) => api.get<Paginated<GalleryMedia>>("/gallery", { params: params(p) }).then((r) => r.data),
  galleryCategories: () => api.get<Category[]>("/gallery/categories").then((r) => r.data),
  galleryAlbums: (category?: string) =>
    api.get<GalleryAlbum[]>("/gallery/albums", { params: params({ category }) }).then((r) => r.data),
  galleryAlbum: (slug: string) => api.get<GalleryAlbum>(`/gallery/albums/${slug}`).then((r) => r.data),
  notices: (p?: ListParams) => api.get<Paginated<Notice>>("/notices", { params: params(p) }).then((r) => r.data),
  activeNotices: (limit = 5) => api.get<Notice[]>("/notices/active", { params: { limit } }).then((r) => r.data),
  popupNotices: () => api.get<Notice[]>("/notices/popups").then((r) => r.data),
  notice: (slug: string) => api.get<Notice>(`/notices/${slug}`).then((r) => r.data),
  testimonials: (featured?: boolean) =>
    api.get<Testimonial[]>("/testimonials", { params: params({ featured }) }).then((r) => r.data),
  homepageSections: () => api.get<HomepageSection[]>("/homepage-sections").then((r) => r.data),
  contact: () => api.get<ContactInformation>("/contact").then((r) => r.data),
  settings: () => api.get<Record<string, string>>("/settings").then((r) => r.data),
  submitInquiry: (payload: {
    full_name: string;
    phone: string;
    email?: string;
    course_id?: string;
    service_id?: string;
    message?: string;
    source?: string;
  }) => api.post<{ message: string }>("/inquiries", payload).then((r) => r.data),

  careers: (p?: ListParams) => api.get<Paginated<CareerOpeningListItem>>("/careers", { params: params(p) }).then((r) => r.data),
  career: (slug: string) => api.get<CareerOpeningDetail>(`/careers/${slug}`).then((r) => r.data),
  careerOptions: () => api.get<CareerOptions>("/careers/options").then((r) => r.data),
  applyToCareer: (payload: FormData) =>
    api
      .post<{ message: string }>("/careers/apply", payload, { headers: { "Content-Type": "multipart/form-data" } })
      .then((r) => r.data),
};
