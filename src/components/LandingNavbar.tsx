"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Cpu,
  Database,
  Home,
  LayoutDashboard,
  Loader2,
  LogIn,
  LogOut,
  Menu,
  Share2,
  UserCheck,
  X,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { ThemeToggle } from "./ThemeProvider";
import { createClient } from "@/lib/supabase/client";

interface LandingNavbarProps {
  isAuthenticated: boolean;
  userEmail: string | null;
}

export function LandingNavbar({
  isAuthenticated,
  userEmail,
}: LandingNavbarProps) {
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      setDrawerOpen(false);
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#FFFBF9]/95 dark:bg-zinc-950/95 backdrop-blur border-b border-[#FFE4D6] dark:border-white/10">
        <div className="w-full max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-white/[0.04] hover:bg-orange-50 dark:hover:bg-white/[0.09] text-slate-700 dark:text-zinc-200 transition-colors cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <BrandLogo href="/" />
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-zinc-400">
            <a href="#modules" className="hover:text-orange-600 dark:hover:text-white transition-colors">
              Workspace Flow
            </a>
            <a href="#live-demo" className="hover:text-pink-600 dark:hover:text-white transition-colors">
              Preview
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle />

            {isAuthenticated ? (
              <Link
                href="/dashboard"
                prefetch={true}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-gradient hover:opacity-95 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-orange-500/15 transition-all"
              >
                Open Workspace
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  prefetch={true}
                  className="rounded-xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-white/[0.04] hover:bg-orange-50/60 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-zinc-200 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  prefetch={true}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-gradient hover:opacity-95 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-orange-500/15 transition-all"
                >
                  Start Free
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 3-Line Slide-Out Navigation Drawer (Public — Zero Admin Links) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/35"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full bg-[#FFFBF9] dark:bg-[#0c0c0f] border-r border-[#FFE4D6] dark:border-white/10 flex flex-col justify-between p-4 shadow-2xl">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#FFE4D6] dark:border-white/10">
                <BrandLogo href="/" size="sm" />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-orange-50 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <nav className="space-y-1">
                <Link
                  href="/"
                  prefetch={true}
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:bg-orange-50 hover:text-orange-700"
                >
                  <Home className="h-4 w-4 text-orange-500" />
                  Home
                </Link>

                <Link
                  href="/dashboard/profile"
                  prefetch={true}
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:bg-pink-50 hover:text-pink-700"
                >
                  <UserCheck className="h-4 w-4 text-pink-500" />
                  Profile &amp; Portfolio
                </Link>

                <div className="my-2 border-t border-[#FFE4D6] dark:border-white/10" />

                {[
                  { num: "1", label: "Knowledge Base", href: "/dashboard/knowledge-base", icon: Database, color: "text-orange-600 bg-orange-50 border-orange-200" },
                  { num: "2", label: "AI Agent Builder", href: "/dashboard/agents", icon: Bot, color: "text-pink-600 bg-pink-50 border-pink-200" },
                  { num: "3", label: "Communication Channel", href: "/dashboard/channels", icon: Share2, color: "text-violet-600 bg-violet-50 border-violet-200" },
                  { num: "4", label: "Reports & Analytics", href: "/dashboard/analytics", icon: BarChart3, color: "text-sky-600 bg-sky-50 border-sky-200" },
                  { num: "5", label: "Connect Your LLM Model", href: "/dashboard/models", icon: Cpu, color: "text-amber-600 bg-amber-50 border-amber-200" },
                  { num: "6", label: "Overview", href: "/dashboard", icon: LayoutDashboard, color: "text-emerald-600 bg-emerald-50 border-emerald-200" },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.num}
                      href={item.href}
                      prefetch={true}
                      onClick={() => setDrawerOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:bg-orange-50/70 hover:text-orange-700"
                    >
                      <span className={`flex h-5 w-5 items-center justify-center rounded-md text-[10px] font-bold border ${item.color}`}>
                        {item.num}
                      </span>
                      <Icon className="h-3.5 w-3.5 text-slate-400" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="pt-3 border-t border-[#FFE4D6] dark:border-white/10 space-y-2">
              {isAuthenticated ? (
                <>
                  <div className="px-2 text-[11px] text-slate-500 truncate">{userEmail}</div>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="w-full flex items-center justify-center gap-2 rounded-xl border border-[#FFE4D6] bg-white hover:bg-rose-50 hover:text-rose-700 px-3 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    {signingOut ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <LogOut className="h-3.5 w-3.5" />
                    )}
                    Sign Out
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  prefetch={true}
                  onClick={() => setDrawerOpen(false)}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-brand-gradient hover:opacity-95 px-3 py-2.5 text-xs font-semibold text-white shadow-sm"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
