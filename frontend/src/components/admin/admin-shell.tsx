"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  Briefcase,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  ExternalLink,
  FileText,
  GalleryHorizontalEnd,
  GraduationCap,
  Home,
  ImageIcon,
  Images,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Newspaper,
  Settings,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { adminApi } from "@/lib/admin-api";
import { getErrorMessage } from "@/lib/api-client";
import { cn, getInitials } from "@/lib/utils";
import { Logo } from "@/components/site/logo";
import { useToast } from "@/providers/toast-provider";

const groups = [
  {
    label: "Overview",
    items: [{ href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Content",
    items: [
      { href: "/admin/courses", label: "Courses", icon: GraduationCap },
      { href: "/admin/course-categories", label: "Course categories", icon: BookOpen },
      { href: "/admin/services", label: "Services", icon: ClipboardList },
      { href: "/admin/service-categories", label: "Service categories", icon: ClipboardList },
      { href: "/admin/blog", label: "Blog posts", icon: Newspaper },
      { href: "/admin/blog-categories", label: "Blog categories", icon: FileText },
      { href: "/admin/notices", label: "Notices", icon: CalendarDays },
      { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquare },
    ],
  },
  {
    label: "Careers",
    items: [
      { href: "/admin/careers", label: "Job openings", icon: Briefcase },
      { href: "/admin/career-applications", label: "Career applications", icon: ClipboardList },
    ],
  },
  {
    label: "Media",
    items: [
      { href: "/admin/gallery", label: "Gallery media", icon: Images },
      { href: "/admin/gallery-albums", label: "Gallery albums", icon: GalleryHorizontalEnd },
      { href: "/admin/gallery-categories", label: "Gallery categories", icon: ImageIcon },
      { href: "/admin/media", label: "Media library", icon: ImageIcon },
    ],
  },
  {
    label: "Communication",
    items: [{ href: "/admin/inquiries", label: "Inquiries", icon: Mail }],
  },
  {
    label: "Site",
    items: [
      { href: "/admin/homepage", label: "Homepage content", icon: Home },
      { href: "/admin/contact", label: "Contact information", icon: Settings },
      { href: "/admin/settings", label: "Site settings", icon: Settings },
    ],
  },
  {
    label: "System",
    items: [
      { href: "/admin/users", label: "Admin users", icon: Users, superAdmin: true },
      { href: "/admin/audit-logs", label: "Audit logs", icon: ShieldCheck },
    ],
  },
];

const labelMap: Record<string, string> = {
  admin: "Dashboard",
  dashboard: "Dashboard",
  courses: "Courses",
  "course-categories": "Course categories",
  services: "Services",
  "service-categories": "Service categories",
  blog: "Blog posts",
  "blog-categories": "Blog categories",
  notices: "Notices",
  testimonials: "Testimonials",
  careers: "Job openings",
  "career-applications": "Career applications",
  gallery: "Gallery media",
  "gallery-albums": "Gallery albums",
  "gallery-categories": "Gallery categories",
  media: "Media library",
  inquiries: "Inquiries",
  homepage: "Homepage content",
  contact: "Contact information",
  settings: "Site settings",
  users: "Admin users",
  "audit-logs": "Audit logs",
};

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);

  const meQuery = useQuery({ queryKey: ["admin-me"], queryFn: adminApi.me, retry: false });
  const user = meQuery.data;
  const isSuper = user?.role?.name === "SUPER_ADMIN";

  const logout = useMutation({
    mutationFn: adminApi.logout,
    onSuccess: () => {
      queryClient.clear();
      router.replace("/admin/login");
    },
    onError: (error) => toast.error("Could not sign out", getErrorMessage(error)),
  });

  const segments = pathname.split("/").filter(Boolean);
  const crumbs = segments.map((segment, index) => ({
    label: labelMap[segment] || decodeURIComponent(segment),
    href: `/${segments.slice(0, index + 1).join("/")}`,
  }));

  return (
    <div className="min-h-screen bg-canvas">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[260px] flex-col border-r border-line bg-surface lg:flex">
        <div className="flex h-16 items-center border-b border-line px-5">
          <Logo />
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Admin navigation">
          {groups.map((group) => (
            <div key={group.label} className="mb-5">
              <p className="px-3 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-muted/70">{group.label}</p>
              <div className="mt-1.5 space-y-0.5">
                {group.items
                  .filter((item) => !item.superAdmin || isSuper)
                  .map(({ href, label, icon: Icon }) => {
                    const active = pathname === href || (pathname.startsWith(`${href}/`) && href !== "/admin/dashboard");
                    return (
                      <Link
                        key={href}
                        href={href}
                        className={cn(
                          "flex items-center gap-2.5 rounded-[var(--radius-xs)] px-3 py-2 text-[0.82rem] font-medium transition",
                          active ? "bg-accent-soft text-primary-dark" : "text-body/80 hover:bg-canvas hover:text-ink"
                        )}
                      >
                        <Icon size={16} className={active ? "text-primary" : "text-muted"} />
                        {label}
                      </Link>
                    );
                  })}
              </div>
            </div>
          ))}
        </nav>
        <div className="border-t border-line p-3">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2.5 rounded-[var(--radius-xs)] px-3 py-2 text-[0.82rem] font-medium text-body/80 transition hover:bg-canvas hover:text-ink"
          >
            <ExternalLink size={16} className="text-muted" /> View website
          </Link>
        </div>
      </aside>

      <div className="lg:pl-[260px]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line bg-surface/90 px-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-xs)] border border-line text-ink lg:hidden"
              aria-label="Open admin menu"
            >
              <Menu size={18} />
            </button>
            <nav className="flex min-w-0 items-center gap-1.5 text-sm" aria-label="Breadcrumb">
              {crumbs.map((crumb, index) => (
                <span key={crumb.href} className="flex min-w-0 items-center gap-1.5">
                  {index > 0 ? <span className="text-muted/50">/</span> : null}
                  {index === crumbs.length - 1 ? (
                    <span className="truncate font-medium text-ink">{crumb.label}</span>
                  ) : (
                    <Link href={crumb.href} className="truncate text-muted hover:text-primary">
                      {crumb.label}
                    </Link>
                  )}
                </span>
              ))}
            </nav>
          </div>

          <div className="relative flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMenu((prev) => !prev)}
              className="flex items-center gap-2.5 rounded-full border border-line bg-surface py-1 pl-1 pr-2.5 transition hover:border-primary/30"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                {user ? getInitials(user.full_name) : "…"}
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-xs font-semibold text-ink">{user?.full_name || "Loading"}</span>
                <span className="block text-[0.65rem] text-muted">{user?.role?.name?.replace("_", " ") || ""}</span>
              </span>
              <ChevronDown size={14} className="text-muted" />
            </button>
            {menu ? (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenu(false)} aria-hidden />
                <div className="absolute right-0 top-12 z-20 w-56 rounded-[var(--radius-md)] border border-line bg-surface p-1.5 shadow-[var(--shadow-elevated)]">
                  <div className="border-b border-line px-3 py-2">
                    <p className="truncate text-xs font-semibold text-ink">{user?.full_name}</p>
                    <p className="truncate text-[0.68rem] text-muted">{user?.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => logout.mutate()}
                    disabled={logout.isPending}
                    className="mt-1 flex w-full items-center gap-2 rounded-[var(--radius-xs)] px-3 py-2 text-left text-sm text-danger transition hover:bg-danger-soft disabled:opacity-60"
                  >
                    <LogOut size={15} /> {logout.isPending ? "Signing out..." : "Sign out"}
                  </button>
                </div>
              </>
            ) : null}
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:py-8">{children}</main>
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={() => setOpen(false)} aria-hidden />
          <aside className="absolute inset-y-0 left-0 flex w-[280px] flex-col bg-surface shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-line px-4">
              <Logo />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted"
                aria-label="Close admin menu"
              >
                <X size={17} />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4">
              {groups.map((group) => (
                <div key={group.label} className="mb-4">
                  <p className="px-3 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-muted/70">{group.label}</p>
                  <div className="mt-1 space-y-0.5">
                    {group.items
                      .filter((item) => !item.superAdmin || isSuper)
                      .map(({ href, label, icon: Icon }) => (
                        <Link
                          key={href}
                          href={href}
                          onClick={() => setOpen(false)}
                          className={cn(
                            "flex items-center gap-2.5 rounded-[var(--radius-xs)] px-3 py-2 text-[0.82rem] font-medium transition",
                            pathname === href ? "bg-accent-soft text-primary-dark" : "text-body/80 hover:bg-canvas"
                          )}
                        >
                          <Icon size={16} className="text-muted" /> {label}
                        </Link>
                      ))}
                  </div>
                </div>
              ))}
            </nav>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
