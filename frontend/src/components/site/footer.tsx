import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Clock, Mail, MapPin, Phone } from "lucide-react";
import type { ReactNode, SVGProps } from "react";
import { Logo } from "./logo";
import type { Category, ContactInformation } from "@/lib/types";

function FacebookIcon({ size = 16, ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14C17.17 2.09 16.03 2 14.8 2 12.24 2 10.5 3.56 10.5 6.7V9.5H7v4h3.5V22h4v-8.5z" />
    </svg>
  );
}

function InstagramIcon({ size = 16, ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedinIcon({ size = 16, ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M20.45 3H3.55A.55.55 0 0 0 3 3.55v16.9c0 .3.25.55.55.55h16.9a.55.55 0 0 0 .55-.55V3.55a.55.55 0 0 0-.55-.55zM8.34 18.34H5.67V9.75h2.67v8.59zM7 8.55a1.55 1.55 0 1 1 0-3.1 1.55 1.55 0 0 1 0 3.1zm11.34 9.79h-2.67v-4.18c0-1 0-2.28-1.39-2.28s-1.6 1.09-1.6 2.21v4.25h-2.67V9.75h2.56v1.17h.04a2.8 2.8 0 0 1 2.53-1.39c2.7 0 3.2 1.78 3.2 4.09v4.72z" />
    </svg>
  );
}

function YoutubeIcon({ size = 16, ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-2C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 2A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 2C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-2A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58zM9.75 15.02V8.98L15.5 12l-5.75 3.02z" />
    </svg>
  );
}

const quickLinks = [
  { href: "/about", label: "About Us" },
  { href: "/courses", label: "Training Courses" },
  { href: "/services", label: "Our Services" },
  { href: "/blog", label: "Insights & Blog" },
  { href: "/gallery", label: "Gallery" },
  { href: "/notices", label: "Notices" },
  { href: "/careers", label: "Careers" },
  { href: "/contact", label: "Contact Us" },
  { href: "/apply", label: "Apply / Inquire" },
];

const highlights = ["Practical training", "Experienced instructors", "Person-centred care"];

function FooterHeading({ children }: { children: ReactNode }) {
  return (
    <div>
      <h3 className="font-display text-[0.82rem] font-semibold uppercase tracking-[0.18em] text-white">{children}</h3>
      <span className="mt-3 block h-0.5 w-8 rounded-full bg-accent" aria-hidden />
    </div>
  );
}

export function Footer({
  contact,
  categories,
  settings,
}: {
  contact?: ContactInformation | null;
  categories: Category[];
  settings?: Record<string, string> | null;
}) {
  const socials = [
    { href: contact?.facebook_url, icon: FacebookIcon, label: "Facebook" },
    { href: contact?.instagram_url, icon: InstagramIcon, label: "Instagram" },
    { href: contact?.linkedin_url, icon: LinkedinIcon, label: "LinkedIn" },
    { href: contact?.youtube_url, icon: YoutubeIcon, label: "YouTube" },
  ].filter((s) => Boolean(s.href));

  return (
    <footer className="relative overflow-hidden bg-ink text-white">
      <div className="h-1 w-full bg-gradient-to-r from-secondary via-accent to-primary-light" />
      <div className="grid-overlay pointer-events-none absolute inset-0 opacity-[0.04]" aria-hidden />
      <div
        className="pointer-events-none absolute -right-32 -top-32 h-[420px] w-[420px] rounded-full bg-primary-light/20 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-44 left-1/4 h-[380px] w-[380px] rounded-full bg-secondary/10 blur-3xl"
        aria-hidden
      />

      <div className="container-page relative">
        <div className="grid gap-7 py-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.9fr_1.15fr] lg:gap-6 lg:py-10">
          <div className="sm:col-span-2 lg:col-span-1">
            <Logo dark imageSrc="/logobg.jpg" imageClassName="h-16 w-auto rounded-lg object-contain sm:h-[4.5rem] sm:w-auto" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/72">
              {settings?.site_description ||
                "A caregiver training institute in Damak-6, Jhapa, Nepal, building skilled, compassionate caregivers through practical, person-centred education."}
            </p>
            <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-white/70">
              {highlights.map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <Check size={12} strokeWidth={3} className="text-accent-strong" />
                  {item}
                </li>
              ))}
            </ul>
            {socials.length ? (
              <div className="mt-5 flex flex-wrap gap-2">
                {socials.map(({ href, icon: Icon, label }) => (
                  <a
                    key={label}
                    href={href as string}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-xs)] border border-white/12 bg-white/[0.04] text-white/75 transition hover:border-accent hover:bg-accent hover:text-primary-dark"
                  >
                    <Icon size={16} />
                  </a>
                ))}
              </div>
            ) : null}
            <Link href="/apply" className="btn btn-on-dark btn-sm mt-5">
              Apply Now <ArrowRight size={14} />
            </Link>
          </div>

          <nav aria-label="Footer quick links">
            <FooterHeading>Quick Links</FooterHeading>
            <ul className="mt-3 space-y-2 text-sm">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center gap-1.5 text-white/70 transition hover:translate-x-0.5 hover:text-accent-strong"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Footer course categories">
            <FooterHeading>Courses</FooterHeading>
            <ul className="mt-3 space-y-2 text-sm">
              {categories.length ? (
                categories.slice(0, 7).map((category) => (
                  <li key={category.id}>
                    <Link
                      href={`/courses?category=${category.slug}`}
                      className="inline-flex items-center gap-1.5 text-white/70 transition hover:translate-x-0.5 hover:text-accent-strong"
                    >
                      {category.name}
                    </Link>
                  </li>
                ))
              ) : (
                <li>
                  <Link href="/courses" className="text-white/70 transition hover:text-accent-strong">
                    View all courses
                  </Link>
                </li>
              )}
            </ul>
            <Link
              href="/courses"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-accent-strong transition hover:text-white"
            >
              Explore all <ArrowUpRight size={13} />
            </Link>
          </nav>

          <div className="sm:col-span-2 lg:col-span-1">
            <FooterHeading>Get in Touch</FooterHeading>
            <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-1">
              {contact?.address ? (
                <li className="flex gap-3 rounded-[var(--radius-sm)] border border-white/10 bg-white/[0.04] px-3 py-2">
                  <MapPin size={16} className="mt-0.5 shrink-0 text-accent-strong" />
                  <span className="text-white/75">{contact.address}</span>
                </li>
              ) : null}
              {contact?.phone ? (
                <li className="flex gap-3 rounded-[var(--radius-sm)] border border-white/10 bg-white/[0.04] px-3 py-2">
                  <Phone size={16} className="mt-0.5 shrink-0 text-accent-strong" />
                  <a href={`tel:${contact.phone.replace(/\s+/g, "")}`} className="text-white/75 transition hover:text-white">
                    {contact.phone}
                  </a>
                </li>
              ) : null}
              {contact?.telephone ? (
                <li className="flex gap-3 rounded-[var(--radius-sm)] border border-white/10 bg-white/[0.04] px-3 py-2">
                  <Phone size={16} className="mt-0.5 shrink-0 text-accent-strong" />
                  <a href={`tel:${contact.telephone.replace(/\s+/g, "")}`} className="text-white/75 transition hover:text-white">
                    {contact.telephone}
                  </a>
                </li>
              ) : null}
              {contact?.email ? (
                <li className="flex gap-3 rounded-[var(--radius-sm)] border border-white/10 bg-white/[0.04] px-3 py-2">
                  <Mail size={16} className="mt-0.5 shrink-0 text-accent-strong" />
                  <a href={`mailto:${contact.email}`} className="break-all text-white/75 transition hover:text-white">
                    {contact.email}
                  </a>
                </li>
              ) : null}
              {contact?.office_hours ? (
                <li className="flex gap-3 rounded-[var(--radius-sm)] border border-white/10 bg-white/[0.04] px-3 py-2">
                  <Clock size={16} className="mt-0.5 shrink-0 text-accent-strong" />
                  <span className="text-white/75">{contact.office_hours}</span>
                </li>
              ) : null}
            </ul>
            <Link
              href="/apply"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-strong transition hover:text-white"
            >
              Start an inquiry <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>

        <div className="border-t border-white/10 py-4">
          <p className="rounded-[var(--radius-md)] border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs leading-relaxed text-white/60">
            Pathibhara Institute of Training and Skills provides training and guidance. We do not guarantee employment,
            foreign placement or government selection. Accreditation, affiliation and programme details are confirmed
            directly by the institute.
          </p>
          <div className="mt-4 flex flex-col gap-3 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} Pathibhara Institute of Training and Skills. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <Link href="/privacy" className="transition hover:text-white">
                Privacy Policy
              </Link>
              <Link href="/terms" className="transition hover:text-white">
                Terms &amp; Conditions
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
