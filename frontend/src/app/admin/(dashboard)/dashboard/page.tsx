"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Briefcase,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  ImageIcon,
  Mail,
  MessageSquare,
  Newspaper,
  Users,
} from "lucide-react";
import { adminApi } from "@/lib/admin-api";
import { AdminPageHeader, AdminCard, StatCard, StatusPill, TableSkeleton } from "@/components/admin/admin-ui";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDateTime } from "@/lib/utils";

const quickActions = [
  { href: "/admin/courses/new", label: "Add a course", icon: GraduationCap },
  { href: "/admin/notices/new", label: "Publish a notice", icon: CalendarDays },
  { href: "/admin/blog/new", label: "Write an article", icon: Newspaper },
  { href: "/admin/careers/new", label: "Post a job opening", icon: Briefcase },
  { href: "/admin/gallery", label: "Upload gallery media", icon: ImageIcon },
];

export default function DashboardPage() {
  const statsQuery = useQuery({ queryKey: ["admin-stats"], queryFn: adminApi.stats });
  const stats = statsQuery.data;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Dashboard"
        description="An overview of website content, inquiries and recent staff activity."
        actions={
          <Link href="/admin/inquiries" className="btn btn-primary btn-sm">
            <Mail size={15} /> Review inquiries
          </Link>
        }
      />

      {statsQuery.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="skeleton h-32 rounded-[var(--radius-lg)]" />
          ))}
        </div>
      ) : stats ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Courses" value={stats.courses.total} hint={`${stats.courses.active} published`} icon={GraduationCap} />
          <StatCard label="Services" value={stats.services.total} hint={`${stats.services.active} published`} icon={ClipboardList} tone="success" />
          <StatCard label="Blog posts" value={stats.blog_posts.total} hint={`${stats.blog_posts.published} published`} icon={Newspaper} tone="info" />
          <StatCard
            label="New inquiries"
            value={stats.inquiries.pending}
            hint={`${stats.inquiries.total} total inquiries`}
            icon={MessageSquare}
            tone="warm"
          />
          <StatCard label="Open roles" value={stats.careers.total} hint={`${stats.careers.published} published`} icon={Briefcase} />
          <StatCard
            label="Job applications"
            value={stats.career_applications.pending}
            hint={`${stats.career_applications.total} total applications`}
            icon={Users}
            tone="info"
          />
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {quickActions.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="group flex items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-line bg-surface p-4 transition hover:border-primary/30 hover:shadow-[var(--shadow-soft)]"
          >
            <span className="flex items-center gap-3 text-sm font-medium text-ink">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft text-primary">
                <Icon size={16} />
              </span>
              {label}
            </span>
            <ArrowRight size={15} className="text-muted transition group-hover:translate-x-1 group-hover:text-primary" />
          </Link>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <AdminCard
          title="Recent inquiries"
          description="Latest messages submitted through the website."
          actions={
            <Link href="/admin/inquiries" className="text-xs font-semibold text-primary hover:underline">
              View all
            </Link>
          }
        >
          {statsQuery.isLoading ? (
            <TableSkeleton rows={5} cols={4} />
          ) : stats?.recent_inquiries.length ? (
            <div className="divide-y divide-line">
              {stats.recent_inquiries.map((inquiry) => (
                <div key={inquiry.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">{inquiry.full_name}</p>
                    <p className="truncate text-xs text-muted">
                      {inquiry.phone}
                      {inquiry.course_title ? ` · ${inquiry.course_title}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusPill status={inquiry.status} />
                    <span className="text-[0.68rem] text-muted">{formatDateTime(inquiry.created_at)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon={Mail} title="No inquiries yet" description="New website inquiries will appear here." className="border-0" />
          )}
        </AdminCard>

        <AdminCard title="Recent activity" description="Actions recorded in the audit log.">
          {statsQuery.isLoading ? (
            <TableSkeleton rows={6} cols={2} />
          ) : stats?.recent_activity.length ? (
            <div className="divide-y divide-line">
              {stats.recent_activity.map((entry) => (
                <div key={entry.id} className="px-5 py-3">
                  <p className="text-xs font-medium text-ink">
                    {entry.action} · {entry.entity_type || "record"}
                  </p>
                  <p className="mt-0.5 truncate text-[0.68rem] text-muted">
                    {entry.user_email || "system"} · {formatDateTime(entry.created_at)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon={Users} title="No activity yet" description="Audit entries will appear here." className="border-0" />
          )}
        </AdminCard>
      </div>
    </div>
  );
}
