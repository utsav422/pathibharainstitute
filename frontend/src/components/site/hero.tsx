"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, ChevronLeft, ChevronRight, Check, MouseIcon, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import type { HomepageSection } from "@/lib/types";
import { easeSoft } from "@/lib/motion";
import { cn, resolveMediaUrl } from "@/lib/utils";

type HeroData = {
  eyebrow?: string;
  secondary_cta_label?: string;
  secondary_cta_url?: string;
  images?: string[];
  highlights?: string[];
};

const fallbackImages = [
  "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1800&q=80",
  "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=1800&q=80",
  "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1800&q=80",
];

export function Hero({ section }: { section?: HomepageSection }) {
  const data = (section?.data ?? {}) as HeroData;
  const images = (data.images?.length ? data.images : section?.image ? [section.image, ...fallbackImages.slice(1)] : fallbackImages).map((image) => resolveMediaUrl(image) || image);
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    if (images.length <= 1) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % images.length), 6500);
    return () => window.clearInterval(timer);
  }, [images.length, reduce]);

  const highlights = data.highlights?.length
    ? data.highlights
    : ["Practical training", "Experienced instructors", "Career-oriented learning"];

  return (
    <section className="relative isolate overflow-hidden bg-ink">
      <div className="absolute inset-0">
        <AnimatePresence mode="sync" initial={false}>
          <motion.div
            key={index}
            className="absolute inset-0"
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.06 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0.3 : 1.5, ease: easeSoft }}
          >
            <Image
              src={images[index]}
              alt="Caregiver training and compassionate care"
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
            />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-r from-ink/92 via-ink/55 to-ink/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-ink/10" />
        <div className="hero-glow absolute inset-0 opacity-25" />
      </div>

      <div className="container-page relative flex min-h-[calc(100svh-var(--nav-height))] flex-col justify-center py-16 sm:py-20 lg:min-h-[720px]">
        <div className="max-w-3xl">
          {data.eyebrow ? (
            <motion.span
              className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/8 px-4 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-accent-strong backdrop-blur"
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1, ease: easeSoft }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-accent-strong" />
              {data.eyebrow}
            </motion.span>
          ) : null}

          <motion.h1
            className="display-1 hero-title mt-6"
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.18, ease: easeSoft }}
          >
            {section?.title || "Building Skilled Caregivers. Creating Compassionate Futures."}
          </motion.h1>

          <motion.p
            className="mt-6 max-w-2xl text-[1.02rem] leading-relaxed text-white/92 sm:text-lg"
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.32, ease: easeSoft }}
          >
            {section?.subtitle ||
              "Empowering individuals with professional caregiver training, practical skills, and internationally oriented learning opportunities."}
          </motion.p>

          <motion.div
            className="mt-8 flex flex-col gap-3 sm:flex-row"
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.44, ease: easeSoft }}
          >
            <Link href={section?.cta_url || "/courses"} className="btn btn-on-dark btn-lg">
              {section?.cta_label || "Explore Our Courses"}
              <ArrowRight size={17} />
            </Link>
            <Link href={data.secondary_cta_url || "/contact"} className="btn btn-outline-light btn-lg">
              <Phone size={16} />
              {data.secondary_cta_label || "Contact Us"}
            </Link>
          </motion.div>

          <motion.ul
            className="mt-9 flex flex-wrap gap-x-6 gap-y-2.5"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.6 }}
          >
            {highlights.map((item) => (
              <li key={item} className="flex items-center gap-2 text-[0.8rem] font-medium text-white/90">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent/20 text-accent-strong">
                  <Check size={12} strokeWidth={3} />
                </span>
                {item}
              </li>
            ))}
          </motion.ul>
        </div>

        <div className="mt-12 flex items-center justify-between gap-4 border-t border-white/12 pt-5">
          <div className="flex items-center gap-4">
            <MouseIcon size={16} className="hidden text-white/60 sm:block" />
            <span className="hidden text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-white/80 sm:block">
              Compassionate care begins with training
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              {images.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Show hero image ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300",
                    i === index ? "w-7 bg-accent-strong" : "w-1.5 bg-white/45 hover:bg-white/75"
                  )}
                />
              ))}
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setIndex((i) => (i - 1 + images.length) % images.length)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 text-white/85 transition hover:border-white hover:text-white"
                aria-label="Previous hero image"
              >
                <ChevronLeft size={15} />
              </button>
              <button
                type="button"
                onClick={() => setIndex((i) => (i + 1) % images.length)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 text-white/85 transition hover:border-white hover:text-white"
                aria-label="Next hero image"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
