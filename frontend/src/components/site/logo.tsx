import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  dark = false,
  className,
  imageSrc = "/brand-mark-logo.png",
  imageClassName,
}: {
  dark?: boolean;
  className?: string;
  imageSrc?: string;
  imageClassName?: string;
}) {
  return (
    <Link href="/" className={cn("group flex items-center gap-3", className)} aria-label="Pathibhara Institute home">
      <Image
        src={imageSrc}
        alt=""
        width={500}
        height={500}
        priority
        className={cn(
          "h-16 w-16 shrink-0 object-contain transition-transform duration-300 group-hover:-translate-y-0.5 sm:h-[4.5rem] sm:w-[4.5rem]",
          imageClassName
        )}
      />
      <span className="flex flex-col">
        <span className="font-display text-[1.45rem] font-bold leading-none tracking-[-0.02em] text-secondary sm:text-[1.6rem]">
          Pathibhara
        </span>
        <span
          className={cn(
            "mt-1.5 text-[0.66rem] font-semibold uppercase leading-none tracking-[0.16em]",
            dark ? "text-white/75" : "text-muted"
          )}
        >
          Institute of Training &amp; Skills(PITS)
        </span>
      </span>
    </Link>
  );
}
