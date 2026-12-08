import type { Metadata } from "next";
import { Suspense } from "react";
import { ShieldCheck } from "lucide-react";
import { Logo } from "@/components/site/logo";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Admin sign in",
};

export default function AdminLoginPage() {
  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-40 top-10 h-[420px] w-[420px] rounded-full bg-primary/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-44 -left-20 h-[380px] w-[380px] rounded-full bg-secondary/20 blur-3xl" />
        <div className="relative">
          <Logo dark />
        </div>
        <div className="relative max-w-md">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-accent-strong">Content management</p>
          <h1 className="mt-4 font-display text-4xl font-bold leading-tight">
            Keep the website accurate, current and useful.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/60">
            Manage courses, services, notices, gallery and inquiries from one secure dashboard. Every change is
            recorded in the audit trail.
          </p>
          <div className="mt-8 flex items-center gap-3 rounded-[var(--radius-md)] border border-white/10 bg-white/5 p-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-accent-strong">
              <ShieldCheck size={19} />
            </span>
            <p className="text-xs leading-relaxed text-white/70">
              Protected with HTTP-only cookies, token rotation and rate limiting.
            </p>
          </div>
        </div>
        <p className="relative text-xs text-white/60">
          © {new Date().getFullYear()} Pathibhara Institute of Training and Skills
        </p>
      </section>

      <section className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden">
            <Logo />
          </div>
          <div className="mt-8 lg:mt-0">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-primary">Admin access</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-ink">Welcome back</h2>
            <p className="mt-2 text-sm text-muted">Sign in with your staff account to manage the website.</p>
          </div>
          <div className="mt-7">
            <Suspense fallback={<div className="skeleton h-72 w-full rounded-[var(--radius-md)]" />}>
              <LoginForm />
            </Suspense>
          </div>
        </div>
      </section>
    </main>
  );
}
