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
      <span
        className={cn(
          "flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0EA5E9] to-[#0284C7] text-white shadow-sm",
          size === "sm" ? "h-8 w-8" : "h-9 w-9"
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={size === "sm" ? "h-4.5 w-4.5" : "h-5 w-5"}
          aria-hidden="true"
        >
          <path
            d="M12 3.5L13.9 10.1L20.5 12L13.9 13.9L12 20.5L10.1 13.9L3.5 12L10.1 10.1L12 3.5Z"
            fill="currentColor"
          />
          <circle cx="18.5" cy="5.5" r="1.4" fill="#E0F2FE" />
          <circle cx="5.5" cy="18.5" r="1.2" fill="#E0F2FE" />
        </svg>
      </span>
      <span className="flex flex-col justify-center whitespace-nowrap">
        <span
          className={cn(
            "font-bold text-slate-900 dark:text-white tracking-tight leading-none",
            size === "sm" ? "text-sm" : "text-[15px]"
          )}
        >
          Universal AI
        </span>
        <span className="text-xs font-medium text-sky-600 dark:text-sky-400 leading-tight mt-0.5">
          Agent Studio
        </span>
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
