import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ dark = false, className }: { dark?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn("group flex items-center gap-3", className)} aria-label="Pathibhara Institute home">
      <Image
        src="/brand-mark.png"
        alt=""
        width={444}
        height={444}
        priority
        className="h-12 w-12 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 sm:h-14 sm:w-14"
      />
      <span className="flex flex-col">
        <span
          className={cn(
            "font-display text-[1.24rem] font-bold leading-none tracking-[-0.02em] sm:text-[1.34rem]",
            dark ? "text-white" : "text-ink"
          )}
        >
          Pathibhara
        </span>
        <span
          className={cn(
            "mt-1 text-[0.58rem] font-semibold uppercase leading-none tracking-[0.2em]",
            dark ? "text-white/70" : "text-muted"
          )}
        >
          Institute of Training &amp; Skills
        </span>
      </span>
    </Link>
  );
}
