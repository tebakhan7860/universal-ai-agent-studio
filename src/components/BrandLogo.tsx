import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  href?: string;
  size?: "sm" | "md";
  className?: string;
}

export function BrandLogo({ href = "/", size = "md", className }: BrandLogoProps) {
  const inner = (
    <span className={cn("inline-flex items-center gap-2.5 select-none shrink-0", className)}>
      {/* 3 interlocking modular blocks in Sunset Coral -> Magenta -> Violet */}
      <svg
        viewBox="0 0 40 32"
        fill="none"
        className={cn("shrink-0", size === "sm" ? "h-7 w-9" : "h-8 w-10")}
        aria-hidden="true"
      >
        <rect x="1" y="9" width="13" height="13" rx="3.5" fill="#FF6B4A" />
        <rect
          x="13"
          y="4"
          width="13"
          height="13"
          rx="3.5"
          fill="#EC4899"
          stroke="#FFFFFF"
          strokeWidth="1.2"
        />
        <rect
          x="25"
          y="11"
          width="13"
          height="13"
          rx="3.5"
          fill="#8B5CF6"
          stroke="#FFFFFF"
          strokeWidth="1.2"
        />
        <path
          d="M7.5 15.5L19.5 10.5L31.5 17.5"
          stroke="#FFFFFF"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="19.5" cy="10.5" r="1.6" fill="#FFFFFF" />
      </svg>

      <span
        className={cn(
          "font-bold tracking-tight text-[#1E1B2E] dark:text-white leading-none whitespace-nowrap",
          size === "sm" ? "text-sm" : "text-[16px]"
        )}
      >
        AI Agent Builder
      </span>
    </span>
  );

  if (!href) return inner;
  return (
    <Link href={href} prefetch={true} className="focus:outline-none inline-flex items-center">
      {inner}
    </Link>
  );
}
