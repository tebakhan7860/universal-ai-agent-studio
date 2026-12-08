"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Bot,
  CheckCircle2,
  FolderGit2,
  HardDrive,
  Home,
  KeyRound,
  LayoutDashboard,
  Loader2,
  LogOut,
  Megaphone,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { ThemeToggle } from "./ThemeProvider";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

interface DashboardShellProps {
  userEmail: string | null;
  fullName: string | null;
  companyName: string | null;
  googleConnected: boolean;
  googleEmail: string | null;
  isAdmin?: boolean;
  announcement?: {
    id: string;
    message: string;
    variant: "info" | "warning" | "success";
  } | null;
  children: React.ReactNode;
}

export function DashboardShell({
  userEmail,
  fullName,
  companyName,
  googleConnected,
  googleEmail,
  isAdmin = false,
  announcement = null,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [dismissedBannerId, setDismissedBannerId] = useState<string | null>(null);

  const currentView = searchParams.get("view") || "agents";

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

  const navItems = [
    {
      label: "User Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
      active: pathname === "/dashboard" && currentView === "agents",
    },
    {
      label: "Create New Agent",
      href: "/dashboard/create",
      icon: Plus,
      active: pathname === "/dashboard/create",
    },
    {
      label: "Drive Memory",
      href: "/dashboard?view=drive",
      icon: FolderGit2,
      active: pathname === "/dashboard" && currentView === "drive",
    },
    {
      label: "API Keys",
      href: "/dashboard?view=keys",
      icon: KeyRound,
      active: pathname === "/dashboard" && currentView === "keys",
    },
    {
      label: "Settings",
      href: "/dashboard?view=settings",
      icon: Settings,
      active: pathname === "/dashboard" && currentView === "settings",
    },
  ];

  const initials = (fullName || userEmail || "A").slice(0, 2).toUpperCase();

  const sidebarContent = (isMobile: boolean) => (
    <div className="flex h-full flex-col justify-between bg-white dark:bg-[#0c0c0f] border-r border-zinc-200 dark:border-white/10">
      <div>
        {/* Workspace Header */}
        <div className="flex h-14 items-center justify-between px-4 border-b border-zinc-200 dark:border-white/10">
          {(!collapsed || isMobile) && <BrandLogo href="/dashboard" size="sm" />}
          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation drawer"
              className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="rounded-lg p-1.5 text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/10 transition cursor-pointer"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* Primary + New Agent Gradient Button */}
        <div className="p-3">
          <Link
            href="/dashboard/create"
            onClick={() => setMobileOpen(false)}
            className={cn(
              "flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-400 hover:to-violet-500 text-white font-semibold text-xs shadow-[0_0_20px_rgba(99,102,241,0.3)] transition",
              collapsed && !isMobile ? "h-10 w-10 mx-auto px-0" : "w-full px-3.5 py-2.5"
            )}
            title="New Agent"
          >
            <Bot className="h-4 w-4 shrink-0" />
            {(!collapsed || isMobile) && <span>+ New Agent</span>}
          </Link>
        </div>

        {/* Nav Links */}
        <nav className="px-3 space-y-1">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            title="Home / Landing Page"
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.05] transition",
              collapsed && !isMobile && "justify-center px-0"
            )}
          >
            <Home className="h-4 w-4 shrink-0" />
            {(!collapsed || isMobile) && <span>Home / Landing Page</span>}
          </Link>

          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                title={item.label}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium transition",
                  item.active
                    ? "bg-indigo-500/12 text-indigo-600 dark:text-indigo-300 border border-indigo-500/25"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.05] border border-transparent",
                  collapsed && !isMobile && "justify-center px-0"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {(!collapsed || isMobile) && <span>{item.label}</span>}
              </Link>
            );
          })}

          {isAdmin && (
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              title="Admin Command Center"
              className={cn(
                "mt-2 flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold border border-indigo-500/30 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20 transition",
                collapsed && !isMobile && "justify-center px-0"
              )}
            >
              <span className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                {(!collapsed || isMobile) && <span>Admin Command Center</span>}
              </span>
              {(!collapsed || isMobile) && (
                <span className="rounded bg-indigo-500 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                  Admin
                </span>
              )}
            </Link>
          )}
        </nav>
      </div>

      {/* Bottom Drive Status + Profile Card + Sign Out */}
      <div className="p-3 space-y-2.5 border-t border-zinc-200 dark:border-white/10">
        {(!collapsed || isMobile) && (
          <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#111113] px-3 py-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {googleConnected ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              ) : (
                <HardDrive className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
              )}
              <span className="text-[11px] text-zinc-600 dark:text-zinc-300 truncate">
                {googleConnected ? googleEmail || "Drive Connected" : "Drive Not Linked"}
              </span>
            </div>
            {!googleConnected && (
              <a
                href={`/api/google/auth?returnTo=${encodeURIComponent(pathname || "/dashboard")}`}
                className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
              >
                Connect
              </a>
            )}
          </div>
        )}

        <div
          className={cn(
            "flex items-center gap-2.5 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#111113] p-2.5",
            collapsed && !isMobile && "flex-col justify-center"
          )}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500/20 to-violet-500/20 border border-indigo-500/30 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
            {initials}
          </div>

          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-zinc-900 dark:text-white truncate">
                {fullName || companyName || userEmail?.split("@")[0] || "Workspace"}
              </p>
              {userEmail && (
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
                  {userEmail}
                </p>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            title="Sign Out"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-zinc-200 dark:border-white/10 bg-white dark:bg-white/[0.04] hover:bg-rose-500/10 hover:text-rose-500 text-zinc-500 dark:text-zinc-400 transition cursor-pointer disabled:opacity-50"
          >
            {signingOut ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <LogOut className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex bg-white dark:bg-[#09090B] text-[#0F172A] dark:text-[#FAFAFA]">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={cn(
          "hidden lg:block shrink-0 sticky top-0 h-screen transition-all duration-200",
          collapsed ? "w-[72px]" : "w-64"
        )}
      >
        {sidebarContent(false)}
      </aside>

      {/* 3-Line Slide-Out Drawer Overlay (Mobile + Split-Screen) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full">{sidebarContent(true)}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Universal Top Bar (3-Line Menu on <lg + Quick Switcher on Desktop) */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-zinc-200 dark:border-white/10 bg-white/85 dark:bg-zinc-950/80 backdrop-blur-md px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 dark:border-white/10 bg-white dark:bg-white/[0.04] text-zinc-700 dark:text-zinc-200 cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="lg:hidden">
              <BrandLogo href="/dashboard" size="sm" />
            </div>

            {/* Desktop Quick-Switcher Links */}
            <nav className="hidden lg:flex items-center gap-1 text-xs font-medium">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.06] transition"
              >
                <Home className="h-3.5 w-3.5" />
                Home
              </Link>
              <Link
                href="/dashboard"
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition",
                  pathname === "/dashboard" && currentView === "agents"
                    ? "bg-slate-100 dark:bg-white/10 text-slate-950 dark:text-white"
                    : "text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                )}
              >
                <LayoutDashboard className="h-3.5 w-3.5 text-indigo-600" />
                User Panel
              </Link>
              <Link
                href="/dashboard?view=drive"
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition",
                  currentView === "drive"
                    ? "bg-slate-100 dark:bg-white/10 text-slate-950 dark:text-white"
                    : "text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                )}
              >
                <FolderGit2 className="h-3.5 w-3.5" />
                Drive Memory
              </Link>
              <Link
                href="/dashboard?view=keys"
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition",
                  currentView === "keys"
                    ? "bg-slate-100 dark:bg-white/10 text-slate-950 dark:text-white"
                    : "text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                )}
              >
                <KeyRound className="h-3.5 w-3.5" />
                API Keys
              </Link>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 dark:border-indigo-500/25 bg-indigo-50 dark:bg-indigo-500/10 px-2.5 py-1.5 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin Panel
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle />
            <Link
              href="/dashboard/create"
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-400 hover:to-violet-500 px-3 py-1.5 text-xs font-semibold text-white transition"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New Agent</span>
            </Link>
          </div>
        </header>

        {/* Subtle Top Spotlight Glow + Global Announcement */}
        <div className="relative flex-1 min-w-0">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-500/12 via-transparent to-transparent"
          />
          {announcement && dismissedBannerId !== announcement.id && (
            <div
              className={cn(
                "relative z-20 border-b px-4 py-2.5 text-xs flex items-center justify-between gap-3",
                announcement.variant === "warning"
                  ? "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-200"
                  : announcement.variant === "success"
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200"
                  : "border-indigo-500/25 bg-indigo-500/10 text-indigo-800 dark:text-indigo-200"
              )}
            >
              <div className="flex items-center gap-2 font-medium min-w-0">
                <Megaphone className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{announcement.message}</span>
              </div>
              <button
                type="button"
                onClick={() => setDismissedBannerId(announcement.id)}
                className="opacity-70 hover:opacity-100 cursor-pointer shrink-0"
                aria-label="Dismiss announcement"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
          <div className="relative z-10 w-full min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
}
