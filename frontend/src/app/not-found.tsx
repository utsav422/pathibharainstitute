import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-5 py-20">
      <div className="w-full max-w-lg text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent-soft text-primary">
          <Compass size={30} />
        </span>
        <p className="mt-6 font-display text-[0.7rem] font-bold uppercase tracking-[0.24em] text-primary">Page not found</p>
        <h1 className="mt-3 font-display text-4xl font-bold text-ink sm:text-5xl">This page has wandered off.</h1>
        <p className="mt-4 text-muted">
          The page you are looking for may have moved, or the link may be incorrect. Let us help you find your way.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-primary">
            <ArrowLeft size={16} /> Back to homepage
          </Link>
          <Link href="/courses" className="btn btn-secondary">
            Browse courses
          </Link>
          <Link href="/contact" className="btn btn-secondary">
            Contact us
          </Link>
        </div>
      </div>
    </main>
  );
}
