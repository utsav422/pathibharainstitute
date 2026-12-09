import { api } from "./api-client";
import type {
  AdminUser,
  BlogPostDetail,
  BlogPostListItem,
  CareerApplication,
  CareerOpeningDetail,
  CareerOpeningListItem,
  Category,
  ContactInformation,
  CourseDetail,
  CourseListItem,
  GalleryAlbum,
  GalleryMedia,
  HomepageSection,
  Inquiry,
  MediaAsset,
  Notice,
  Paginated,
  ServiceDetail,
  ServiceListItem,
  Testimonial,
} from "./types";

export type ListQuery = Record<string, string | number | boolean | undefined | null>;

export type DashboardStats = {
  courses: { total: number; active: number };
  services: { total: number; active: number };
  blog_posts: { total: number; published: number };
  gallery_media: { total: number };
  notices: { active: number };
  inquiries: { total: number; pending: number };
  careers: { total: number; published: number };
  career_applications: { total: number; pending: number };
  recent_inquiries: {
    id: string;
    full_name: string;
    phone: string;
    course_title?: string | null;
    status: string;
    created_at?: string | null;
  }[];
  recent_activity: {
    id: string;
    user_email?: string | null;
    action: string;
    entity_type?: string | null;
    created_at?: string | null;
  }[];
};

export type InquiryStats = { total: number; by_status: Record<string, number> };

export type SiteSetting = {
  id: string;
  key: string;
  value?: string | null;
  description?: string | null;
  updated_at?: string | null;
};

export type AuditLog = {
  id: string;
  user_email?: string | null;
  action: string;
  entity_type?: string | null;
  entity_id?: string | null;
  details?: Record<string, unknown> | null;
  ip_address?: string | null;
  created_at: string;
};

export type Role = { id: string; name: string };

function cleanParams(input?: ListQuery) {
  if (!input) return undefined;
  const clean: Record<string, string | number | boolean> = {};
  Object.entries(input).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") clean[key] = value;
  });
  return clean;
}

function resource<TList, TDetail>(path: string) {
  return {
    list: (params?: ListQuery) =>
      api.get<Paginated<TList>>(path, { params: cleanParams(params) }).then((r) => r.data),
    get: (id: string) => api.get<TDetail>(`${path}/${id}`).then((r) => r.data),
    create: (payload: Record<string, unknown>) => api.post<TDetail>(path, payload).then((r) => r.data),
    update: (id: string, payload: Record<string, unknown>) =>
      api.put<TDetail>(`${path}/${id}`, payload).then((r) => r.data),
    remove: (id: string) => api.delete<{ message: string }>(`${path}/${id}`).then((r) => r.data),
  };
}

export const adminApi = {
  me: () => api.get<AdminUser>("/auth/me").then((r) => r.data),
  login: (payload: { email: string; password: string }) =>
    api.post<{ access_token: string; user: AdminUser }>("/auth/login", payload).then((r) => r.data),
  logout: () => api.post<{ message: string }>("/auth/logout").then((r) => r.data),

  stats: () => api.get<DashboardStats>("/admin/stats").then((r) => r.data),

  courses: resource<CourseListItem, CourseDetail>("/admin/courses"),
  services: resource<ServiceListItem, ServiceDetail>("/admin/services"),
  blogs: resource<BlogPostListItem, BlogPostDetail>("/admin/blogs"),
  notices: resource<Notice, Notice>("/admin/notices"),
  galleryAlbums: resource<GalleryAlbum, GalleryAlbum>("/admin/gallery-albums"),
  galleryMedia: resource<GalleryMedia, GalleryMedia>("/admin/gallery-media"),
  inquiries: resource<Inquiry, Inquiry>("/admin/inquiries"),
  careers: resource<CareerOpeningListItem, CareerOpeningDetail>("/admin/careers"),
  careerApplications: resource<CareerApplication, CareerApplication>("/admin/career-applications"),
  testimonials: resource<Testimonial, Testimonial>("/admin/testimonials"),

  courseCategories: resource<Category, Category>("/admin/course-categories"),
  serviceCategories: resource<Category, Category>("/admin/service-categories"),
  blogCategories: resource<Category, Category>("/admin/blog-categories"),
  galleryCategories: resource<Category, Category>("/admin/gallery-categories"),

  inquiryStats: () => api.get<InquiryStats>("/admin/inquiries/stats").then((r) => r.data),
  careerApplicationStats: () =>
    api.get<{ total: number; by_status: Record<string, number> }>("/admin/career-applications/stats").then((r) => r.data),

  contact: {
    get: () => api.get<ContactInformation>("/admin/contact").then((r) => r.data),
    update: (payload: Record<string, unknown>) => api.put<ContactInformation>("/admin/contact", payload).then((r) => r.data),
  },

  homepage: {
    list: () => api.get<HomepageSection[]>("/admin/homepage-sections").then((r) => r.data),
    create: (payload: Record<string, unknown>) =>
      api.post<HomepageSection>("/admin/homepage-sections", payload).then((r) => r.data),
    update: (id: string, payload: Record<string, unknown>) =>
      api.put<HomepageSection>(`/admin/homepage-sections/${id}`, payload).then((r) => r.data),
    remove: (id: string) => api.delete<{ message: string }>(`/admin/homepage-sections/${id}`).then((r) => r.data),
  },

  settings: {
    list: () => api.get<SiteSetting[]>("/admin/settings").then((r) => r.data),
    create: (payload: { key: string; value?: string; description?: string }) => api.post<SiteSetting>("/admin/settings", payload).then((r) => r.data),
    update: (id: string, payload: { key?: string; value?: string; description?: string }) =>
      api.put<SiteSetting>(`/admin/settings/${id}`, payload).then((r) => r.data),
    remove: (id: string) => api.delete<{ message: string }>(`/admin/settings/${id}`).then((r) => r.data),
  },

  users: {
    list: (params?: ListQuery) => api.get<Paginated<AdminUser>>("/admin/users", { params: cleanParams(params) }).then((r) => r.data),
    roles: () => api.get<Role[]>("/admin/roles").then((r) => r.data),
    create: (payload: Record<string, unknown>) => api.post<AdminUser>("/admin/users", payload).then((r) => r.data),
    update: (id: string, payload: Record<string, unknown>) => api.put<AdminUser>(`/admin/users/${id}`, payload).then((r) => r.data),
    remove: (id: string) => api.delete<{ message: string }>(`/admin/users/${id}`).then((r) => r.data),
  },

  auditLogs: (params?: ListQuery) =>
    api.get<Paginated<AuditLog>>("/admin/audit-logs", { params: cleanParams(params) }).then((r) => r.data),

  media: {
    list: (params?: ListQuery) =>
      api.get<Paginated<MediaAsset>>("/admin/media", { params: cleanParams(params) }).then((r) => r.data),
    upload: (file: File, altText?: string) => {
      const form = new FormData();
      form.append("file", file);
      if (altText) form.append("alt_text", altText);
      return api
        .post<MediaAsset>("/admin/media", form, { headers: { "Content-Type": "multipart/form-data" } })
        .then((r) => r.data);
    },
    remove: (id: string) => api.delete<{ message: string }>(`/admin/media/${id}`).then((r) => r.data),
  },
};
