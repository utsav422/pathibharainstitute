export type PageMeta = {
  total: number;
  page: number;
  page_size: number;
  pages: number;
};

export type Paginated<T> = {
  items: T[];
  meta: PageMeta;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type CourseModule = {
  id: string;
  title: string;
  description?: string | null;
  duration?: string | null;
  order_index: number;
  is_practical: boolean;
};

export type CourseListItem = {
  id: string;
  title: string;
  slug: string;
  short_description?: string | null;
  cover_image?: string | null;
  category?: Category | null;
  duration?: string | null;
  duration_unit?: string | null;
  qualification_level?: string | null;
  accreditation_name?: string | null;
  accreditation_status?: string | null;
  training_mode?: string | null;
  is_featured: boolean;
  is_published: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
};

export type CourseDetail = CourseListItem & {
  full_description?: string | null;
  overview?: string | null;
  eligibility?: string | null;
  learning_objectives?: string[] | null;
  skills?: string[] | null;
  practical_components?: string | null;
  theory_components?: string | null;
  assessment_method?: string | null;
  certificate_information?: string | null;
  career_opportunities?: string | null;
  faqs?: { question?: string; answer?: string }[] | null;
  course_fee?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  modules: CourseModule[];
};

export type ServiceListItem = {
  id: string;
  title: string;
  slug: string;
  short_description?: string | null;
  cover_image?: string | null;
  category?: Category | null;
  features?: string[] | null;
  availability?: string | null;
  is_featured: boolean;
  is_published: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
};

export type ServiceDetail = ServiceListItem & {
  full_description?: string | null;
  overview?: string | null;
  benefits?: string[] | null;
  target_audience?: string | null;
  service_process?: string[] | null;
  seo_title?: string | null;
  seo_description?: string | null;
};

export type BlogPostListItem = {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  cover_image?: string | null;
  category?: Category | null;
  author_name?: string | null;
  status: string;
  is_featured: boolean;
  published_at?: string | null;
  created_at: string;
  updated_at: string;
};

export type BlogPostDetail = BlogPostListItem & {
  content?: string | null;
  scheduled_at?: string | null;
  reading_minutes?: number | null;
  seo_title?: string | null;
  seo_description?: string | null;
};

export type GalleryMedia = {
  id: string;
  album_id?: string | null;
  title?: string | null;
  caption?: string | null;
  description?: string | null;
  media_type: string;
  url: string;
  thumbnail_url?: string | null;
  video_url?: string | null;
  alt_text?: string | null;
  display_order: number;
  is_featured: boolean;
  is_published: boolean;
  created_at: string;
};

export type GalleryAlbum = {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  cover_image?: string | null;
  category?: Category | null;
  display_order: number;
  is_published: boolean;
  media: GalleryMedia[];
  created_at: string;
};

export type Notice = {
  id: string;
  title: string;
  slug: string;
  short_description?: string | null;
  content?: string | null;
  image?: string | null;
  attachment?: string | null;
  category?: string | null;
  published_at?: string | null;
  expires_at?: string | null;
  priority: number;
  is_active: boolean;
  is_pinned: boolean;
  show_as_popup: boolean;
  popup_start_at?: string | null;
  popup_end_at?: string | null;
  created_at: string;
  updated_at: string;
};

export type Testimonial = {
  id: string;
  name: string;
  role?: string | null;
  photo?: string | null;
  content: string;
  rating: number;
  is_approved: boolean;
  is_featured: boolean;
  display_order: number;
  created_at: string;
};

export type HomepageSection = {
  id: string;
  key: string;
  title?: string | null;
  subtitle?: string | null;
  content?: string | null;
  image?: string | null;
  cta_label?: string | null;
  cta_url?: string | null;
  data?: Record<string, unknown> | null;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
};

export type ContactInformation = {
  id: string;
  address?: string | null;
  phone?: string | null;
  alt_phone?: string | null;
  telephone?: string | null;
  email?: string | null;
  website?: string | null;
  map_embed_url?: string | null;
  facebook_url?: string | null;
  instagram_url?: string | null;
  linkedin_url?: string | null;
  youtube_url?: string | null;
  tiktok_url?: string | null;
  office_hours?: string | null;
  updated_at: string;
};

export type Inquiry = {
  id: string;
  full_name: string;
  phone: string;
  email?: string | null;
  course_id?: string | null;
  course_title?: string | null;
  service_id?: string | null;
  service_title?: string | null;
  message?: string | null;
  status: "new" | "contacted" | "in_progress" | "closed" | "archived" | string;
  source?: string | null;
  admin_notes?: string | null;
  created_at: string;
  updated_at: string;
};

export type CareerOpeningListItem = {
  id: string;
  title: string;
  slug: string;
  department?: string | null;
  location?: string | null;
  employment_type: string;
  experience_level?: string | null;
  salary_range?: string | null;
  vacancies: number;
  short_description?: string | null;
  cover_image?: string | null;
  application_deadline?: string | null;
  is_featured: boolean;
  is_published: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
};

export type CareerOpeningDetail = CareerOpeningListItem & {
  description?: string | null;
  responsibilities?: string[] | null;
  requirements?: string[] | null;
  benefits?: string[] | null;
  seo_title?: string | null;
  seo_description?: string | null;
  applications_count: number;
};

export type CareerOptions = {
  departments: string[];
  employment_types: string[];
};

export type CareerApplication = {
  id: string;
  career_id?: string | null;
  career_title?: string | null;
  full_name: string;
  email: string;
  phone: string;
  current_location?: string | null;
  highest_qualification?: string | null;
  years_experience?: string | null;
  cover_letter?: string | null;
  resume_url?: string | null;
  portfolio_url?: string | null;
  status: string;
  source?: string | null;
  admin_notes?: string | null;
  created_at: string;
  updated_at: string;
};

export type AdminRole = { id: string; name: string };

export type AdminUser = {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  last_login_at?: string | null;
  role?: AdminRole | null;
};

export type MediaAsset = {
  id: string;
  filename: string;
  original_name: string;
  url: string;
  thumbnail_url?: string | null;
  mime_type: string;
  size: number;
  width?: number | null;
  height?: number | null;
  alt_text?: string | null;
  uploaded_by?: string | null;
  created_at: string;
};

export type SiteSetting = {
  id: string;
  key: string;
  value?: string | null;
  description?: string | null;
  updated_at: string;
};

export type AuditLog = {
  id: string;
  user_id?: string | null;
  user_email?: string | null;
  action: string;
  entity_type: string;
  entity_id?: string | null;
  details?: Record<string, unknown> | null;
  ip_address?: string | null;
  created_at: string;
};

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
    entity_type: string;
    created_at?: string | null;
  }[];
};
