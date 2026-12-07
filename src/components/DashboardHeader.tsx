"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  HardDrive,
  LayoutGrid,
  Loader2,
  LogOut,
  Plus,
  CheckCircle2,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

interface DashboardHeaderProps {
  userEmail: string | null;
  fullName: string | null;
  googleConnected: boolean;
  googleEmail: string | null;
}

export function DashboardHeader({
  userEmail,
  fullName,
  googleConnected,
  googleEmail,
}: DashboardHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#09090b]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 gap-4">
        <div className="flex items-center gap-6">
          <BrandLogo href="/dashboard" size="sm" />

          <nav className="hidden sm:flex items-center gap-1">
            <Link
              href="/dashboard"
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition",
                pathname === "/dashboard"
                  ? "bg-white/10 text-white"
                  : "text-zinc-400 hover:text-white hover:bg-white/[0.04]"
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              My Agents
            </Link>
            <Link
              href="/dashboard/create"
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition",
                pathname === "/dashboard/create"
                  ? "bg-white/10 text-white"
                  : "text-zinc-400 hover:text-white hover:bg-white/[0.04]"
              )}
            >
              <Plus className="h-3.5 w-3.5" />
              New Agent
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {googleConnected ? (
            <span
              title={`Google Drive connected: ${googleEmail || "Active"}`}
              className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-300"
            >
              <CheckCircle2 className="h-3 w-3" />
              Drive: {googleEmail || "Connected"}
            </span>
          ) : (
            <a
              href={`/api/google/auth?returnTo=${encodeURIComponent(pathname || "/dashboard")}`}
              className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] px-3 py-1 text-[11px] font-medium text-zinc-300 transition"
            >
              <HardDrive className="h-3 w-3 text-indigo-400" />
              Connect Google Drive
            </a>
          )}

          <div className="hidden sm:flex flex-col items-end leading-tight">
            <span className="text-xs font-medium text-zinc-200 max-w-[160px] truncate">
              {fullName || userEmail?.split("@")[0] || "Workspace"}
            </span>
            {userEmail && (
              <span className="text-[10px] text-zinc-500 max-w-[160px] truncate">{userEmail}</span>
            )}
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            title="Sign out"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition cursor-pointer disabled:opacity-60"
          >
            {signingOut ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <LogOut className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
