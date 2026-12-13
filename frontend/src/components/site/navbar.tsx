"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, LogIn, Mail, MapPin, Menu, Phone, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Logo } from "./logo";
import { cn } from "@/lib/utils";
import type { ContactInformation } from "@/lib/types";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/courses", label: "Courses" },
  { href: "/services", label: "Services" },
  { href: "/blog", label: "Blog" },
  { href: "/gallery", label: "Gallery" },
  { href: "/notices", label: "Notices" },
  { href: "/careers", label: "Careers" },
  { href: "/contact", label: "Contact" },
];

export function Navbar({ contact }: { contact?: ContactInformation | null }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <div className="hidden bg-ink text-white/75 lg:block">
        <div className="container-page flex h-9 items-center justify-between text-[0.72rem]">
          <div className="flex items-center gap-6">
            {contact?.address ? (
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={12} className="text-accent-strong" />
                {contact.address}
              </span>
            ) : null}
            {contact?.telephone ? (
              <span className="inline-flex items-center gap-1.5">
                <Phone size={12} className="text-accent-strong" />
                Tel: {contact.telephone}
              </span>
            ) : null}
            {contact?.email ? (
              <span className="inline-flex items-center gap-1.5">
                <Mail size={12} className="text-accent-strong" />
                {contact.email}
              </span>
            ) : null}
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/admin/"
              className="inline-flex items-center gap-1.5 font-semibold text-white transition hover:text-accent-strong"
            >
              <LogIn size={12} /> Admin Login
            </Link>
          </div>
        </div>
      </div>

      <header
        className={cn(
          "sticky top-0 z-50 border-b transition-all duration-300",
          scrolled
            ? "border-line/80 glass shadow-[var(--shadow-soft)]"
            : "border-transparent bg-surface"
        )}
      >
        <nav className="container-page flex h-[var(--nav-height)] items-center justify-between gap-4" aria-label="Primary">
                <Logo imageSrc="/brand-mark-logo.png" />

          <div className="hidden items-center gap-7 xl:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="nav-link"
                data-active={isActive(link.href)}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <Link href="/apply" className="btn btn-primary btn-sm hidden sm:inline-flex">
              Apply Now
              <ArrowRight size={15} />
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-line bg-surface text-ink transition hover:border-primary hover:text-primary xl:hidden"
              aria-label="Open navigation menu"
              aria-expanded={open}
            >
              <Menu size={19} />
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            className="fixed inset-0 z-[70] xl:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={() => setOpen(false)} aria-hidden />
            <motion.aside
              className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-surface shadow-2xl"
              initial={reduce ? { opacity: 0 } : { x: "100%" }}
              animate={reduce ? { opacity: 1 } : { x: 0 }}
              exit={reduce ? { opacity: 0 } : { x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 280 }}
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
            >
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <Logo imageSrc="/brand-mark-logo.png" />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted transition hover:text-ink"
                  aria-label="Close navigation menu"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-6">
                <div className="flex flex-col gap-1">
                  {links.map((link, index) => (
                    <motion.div
                      key={link.href}
                      initial={reduce ? false : { opacity: 0, x: 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.04 * index, duration: 0.3 }}
                    >
                      <Link
                        href={link.href}
                        className={cn(
                          "flex items-center justify-between rounded-[var(--radius-sm)] px-3 py-3 font-display text-[1.02rem] font-semibold transition",
                          isActive(link.href)
                            ? "bg-accent-soft text-primary-dark"
                            : "text-body hover:bg-canvas hover:text-primary"
                        )}
                        onClick={() => setOpen(false)}
                      >
                        {link.label}
                        <ArrowRight size={16} className="opacity-40" />
                      </Link>
                    </motion.div>
                  ))}
                </div>

                <div className="mt-7 rounded-[var(--radius-md)] bg-canvas p-4 text-sm">
                  <p className="font-semibold text-ink">Talk to our team</p>
                  {contact?.phone ? (
                    <a href={`tel:${contact.phone.replace(/\s+/g, "")}`} className="mt-2 flex items-center gap-2 text-muted hover:text-primary">
                      <Phone size={14} /> {contact.phone}
                    </a>
                  ) : null}
                  {contact?.email ? (
                    <a href={`mailto:${contact.email}`} className="mt-1.5 flex items-center gap-2 text-muted hover:text-primary">
                      <Mail size={14} /> {contact.email}
                    </a>
                  ) : null}
                </div>
              </div>

              <div className="border-t border-line p-5">
                <Link href="/apply" className="btn btn-primary w-full" onClick={() => setOpen(false)}>
                  Apply for a Course
                  <ArrowRight size={16} />
                </Link>
              </div>
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
