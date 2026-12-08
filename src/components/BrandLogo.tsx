import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  href?: string;
  size?: "sm" | "md";
  className?: string;
}

export function BrandLogo({ href = "/", size = "md", className }: BrandLogoProps) {
  const inner = (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        className={cn(
          "relative flex items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-[0_0_22px_rgba(99,102,241,0.45)] ring-1 ring-white/25",
          size === "sm" ? "h-7 w-7" : "h-8 w-8"
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={size === "sm" ? "h-4 w-4" : "h-4.5 w-4.5"}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z" />
          <path d="M12 12 4 7.5" />
          <path d="M12 12l8-4.5" />
          <path d="M12 12v9" />
          <circle cx="12" cy="12" r="2" fill="currentColor" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-semibold tracking-tight text-zinc-950 dark:text-white",
            size === "sm" ? "text-sm" : "text-[15px]"
          )}
        >
          AgentStudio
        </span>
        <span className="text-[10px] font-medium tracking-wide text-zinc-500 dark:text-zinc-400">
          BYOM + Drive RAG
        </span>
      </span>
    </span>
  );

  if (!href) return inner;
  return (
    <Link href={href} className="focus:outline-none">
      {inner}
    </Link>
  );
}
