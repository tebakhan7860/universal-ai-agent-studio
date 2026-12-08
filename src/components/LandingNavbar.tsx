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
  Plus,
  Share2,
  ShieldCheck,
  X,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { ThemeToggle } from "./ThemeProvider";
import { createClient } from "@/lib/supabase/client";

interface LandingNavbarProps {
  isAuthenticated: boolean;
  isAdmin: boolean;
  userEmail: string | null;
}

export function LandingNavbar({
  isAuthenticated,
  isAdmin,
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
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/90 dark:bg-zinc-950/80 border-b border-slate-200 dark:border-white/10">
        <div className="w-full max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] hover:bg-sky-50 dark:hover:bg-white/[0.09] text-slate-700 dark:text-zinc-200 transition cursor-pointer shadow-2xs"
            >
              <Menu className="h-4 w-4" />
            </button>
            <BrandLogo href="/" />
          </div>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-zinc-400">
            <a href="#live-demo" className="hover:text-sky-700 dark:hover:text-white transition">
              6-Module Showcase
            </a>
            <a href="#features" className="hover:text-sky-700 dark:hover:text-white transition">
              Architecture
            </a>
            <a href="#security" className="hover:text-sky-700 dark:hover:text-white transition">
              Security
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle />

            <Link
              href="/dashboard"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] hover:bg-sky-50 hover:border-sky-200 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-zinc-200 shadow-2xs transition"
            >
              <LayoutDashboard className="h-3.5 w-3.5 text-sky-600" />
              User Panel
            </Link>

            <Link
              href="/admin"
              className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-sky-200 dark:border-sky-500/30 bg-sky-50 dark:bg-sky-500/10 hover:bg-sky-100 px-3 py-2 text-xs font-semibold text-sky-700 dark:text-sky-300 transition"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Panel
            </Link>

            {isAuthenticated ? (
              <Link
                href="/dashboard/create"
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 px-3.5 py-2 text-xs font-semibold text-white shadow-[0_4px_14px_rgba(2,132,199,0.28)] transition"
              >
                <Plus className="h-3.5 w-3.5" />
                New Agent
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden sm:inline-flex rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] hover:bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 dark:text-zinc-200 transition"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 px-3.5 py-2 text-xs font-semibold text-white shadow-[0_4px_14px_rgba(2,132,199,0.28)] transition"
                >
                  Start Free
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 3-Line Slide-Out Navigation Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full bg-white dark:bg-[#0c0c0f] border-r border-slate-200 dark:border-white/10 flex flex-col justify-between p-4 shadow-2xl">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
                <BrandLogo href="/" size="sm" />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-sky-50 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <nav className="space-y-1">
                <Link
                  href="/"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:bg-sky-50 hover:text-sky-700"
                >
                  <Home className="h-4 w-4 text-sky-600" />
                  Home / Landing Page
                </Link>

                {[
                  { num: "1", label: "Overview", href: "/dashboard", icon: LayoutDashboard },
                  { num: "2", label: "Knowledge Base", href: "/dashboard/knowledge-base", icon: Database },
                  { num: "3", label: "AI Agents", href: "/dashboard/agents", icon: Bot },
                  { num: "4", label: "Connect LLM Model", href: "/dashboard/models", icon: Cpu },
                  { num: "5", label: "Communication Channels", href: "/dashboard/channels", icon: Share2 },
                  { num: "6", label: "Reports & Analytics", href: "/dashboard/analytics", icon: BarChart3 },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.num}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:bg-sky-50 hover:text-sky-700"
                    >
                      <span className="flex h-5 w-5 items-center justify-center rounded-md bg-sky-100 text-[10px] font-bold text-sky-700">
                        {item.num}
                      </span>
                      <Icon className="h-3.5 w-3.5 text-sky-600" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}

                <Link
                  href="/admin"
                  onClick={() => setDrawerOpen(false)}
                  className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-sky-200 dark:border-sky-500/30 bg-sky-50 dark:bg-sky-500/10 px-3 py-2.5 text-xs font-semibold text-sky-700 dark:text-sky-300 hover:bg-sky-100"
                >
                  <span className="flex items-center gap-2.5">
                    <ShieldCheck className="h-4 w-4" />
                    Admin Panel
                  </span>
                  <span className="rounded bg-sky-600 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                    {isAdmin ? "Admin" : "Console"}
                  </span>
                </Link>
              </nav>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-white/10 space-y-2">
              {isAuthenticated ? (
                <>
                  {userEmail && (
                    <p className="px-2 text-[11px] text-slate-500 truncate">{userEmail}</p>
                  )}
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="w-full flex items-center gap-2.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    {signingOut ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <LogOut className="h-4 w-4" />
                    )}
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    Log in
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-3 py-2 text-xs font-semibold text-white"
                  >
                    Start Free
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
