"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Bot,
  CheckCircle2,
  Cpu,
  Database,
  HardDrive,
  Home,
  LayoutDashboard,
  Loader2,
  LogOut,
  Megaphone,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Share2,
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
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [dismissedBannerId, setDismissedBannerId] = useState<string | null>(null);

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
      num: "1",
      label: "Overview",
      href: "/dashboard",
      icon: LayoutDashboard,
      active: pathname === "/dashboard",
    },
    {
      num: "2",
      label: "Knowledge Base",
      href: "/dashboard/knowledge-base",
      icon: Database,
      active: pathname.startsWith("/dashboard/knowledge-base"),
    },
    {
      num: "3",
      label: "AI Agents",
      href: "/dashboard/agents",
      icon: Bot,
      active:
        pathname.startsWith("/dashboard/agents") ||
        pathname.startsWith("/dashboard/agent/") ||
        pathname.startsWith("/dashboard/create"),
    },
    {
      num: "4",
      label: "Connect LLM Model",
      href: "/dashboard/models",
      icon: Cpu,
      active: pathname.startsWith("/dashboard/models"),
    },
    {
      num: "5",
      label: "Channels",
      href: "/dashboard/channels",
      icon: Share2,
      active: pathname.startsWith("/dashboard/channels"),
    },
    {
      num: "6",
      label: "Reports & Analytics",
      href: "/dashboard/analytics",
      icon: BarChart3,
      active: pathname.startsWith("/dashboard/analytics"),
    },
  ];

  const initials = (fullName || userEmail || "A").slice(0, 2).toUpperCase();

  const sidebarContent = (isMobile: boolean) => (
    <div className="flex h-full flex-col justify-between bg-white dark:bg-[#0c0c0f] border-r border-slate-200 dark:border-white/10 shadow-[4px_0_24px_-8px_rgba(14,165,233,0.08)]">
      <div>
        {/* Workspace Header */}
        <div className="flex h-14 items-center justify-between px-4 border-b border-slate-200 dark:border-white/10">
          {(!collapsed || isMobile) && <BrandLogo href="/dashboard" size="sm" />}
          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation drawer"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-sky-50 dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="rounded-lg p-1.5 text-slate-500 hover:text-sky-700 dark:hover:text-white hover:bg-sky-50 dark:hover:bg-white/10 transition cursor-pointer"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* Primary + New Agent Sky Blue Button */}
        <div className="p-3">
          <Link
            href="/dashboard/create"
            onClick={() => setMobileOpen(false)}
            className={cn(
              "flex items-center justify-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs shadow-[0_4px_14px_rgba(2,132,199,0.28)] transition",
              collapsed && !isMobile ? "h-10 w-10 mx-auto px-0" : "w-full px-3.5 py-2.5"
            )}
            title="New Agent"
          >
            <Plus className="h-4 w-4 shrink-0" />
            {(!collapsed || isMobile) && <span>New Agent</span>}
          </Link>
        </div>

        {/* 6-Item Numbered Navigation */}
        <nav className="px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.num}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                title={`${item.num}. ${item.label}`}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium transition border",
                  item.active
                    ? "bg-sky-50 dark:bg-sky-500/15 border-sky-200 dark:border-sky-500/30 text-sky-700 dark:text-sky-300 shadow-2xs"
                    : "border-transparent text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-sky-50/60 dark:hover:bg-white/[0.05]",
                  collapsed && !isMobile && "justify-center px-0"
                )}
              >
                <span
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-bold",
                    item.active
                      ? "bg-sky-600 text-white"
                      : "bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-zinc-400"
                  )}
                >
                  {item.num}
                </span>
                {(!collapsed || isMobile) && (
                  <>
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </>
                )}
              </Link>
            );
          })}

          {isAdmin && (
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              title="Admin Panel"
              className={cn(
                "mt-3 flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-semibold border border-sky-200 dark:border-sky-500/30 bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-500/20 transition",
                collapsed && !isMobile && "justify-center px-0"
              )}
            >
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                {(!collapsed || isMobile) && <span>Admin Panel</span>}
              </span>
              {(!collapsed || isMobile) && (
                <span className="rounded bg-sky-600 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                  Admin
                </span>
              )}
            </Link>
          )}
        </nav>
      </div>

      {/* Bottom Drive Status + Profile Card + Sign Out */}
      <div className="p-3 space-y-2.5 border-t border-slate-200 dark:border-white/10">
        {(!collapsed || isMobile) && (
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-[#FAFBFD] dark:bg-[#111113] px-3 py-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {googleConnected ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              ) : (
                <HardDrive className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              )}
              <span className="text-[11px] text-slate-600 dark:text-zinc-300 truncate">
                {googleConnected ? googleEmail || "Drive Connected" : "Drive Not Linked"}
              </span>
            </div>
            {!googleConnected && (
              <a
                href={`/api/google/auth?returnTo=${encodeURIComponent(pathname || "/dashboard")}`}
                className="text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline shrink-0"
              >
                Connect
              </a>
            )}
          </div>
        )}

        <div
          className={cn(
            "flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-[#FAFBFD] dark:bg-[#111113] p-2.5",
            collapsed && !isMobile && "flex-col justify-center"
          )}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-100 dark:bg-sky-500/20 border border-sky-200 dark:border-sky-500/30 text-xs font-semibold text-sky-700 dark:text-sky-300">
            {initials}
          </div>

          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                {fullName || companyName || userEmail?.split("@")[0] || "Workspace"}
              </p>
              {userEmail && (
                <p className="text-[10px] text-slate-500 dark:text-zinc-400 truncate">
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
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] hover:bg-rose-50 hover:text-rose-600 text-slate-500 dark:text-zinc-400 transition cursor-pointer disabled:opacity-50"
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
    <div className="min-h-screen w-full overflow-x-hidden flex bg-[#FAFBFD] dark:bg-[#09090B] text-[#0F172A] dark:text-[#FAFAFA]">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={cn(
          "hidden lg:block shrink-0 sticky top-0 h-screen transition-all duration-200",
          collapsed ? "w-[74px]" : "w-64"
        )}
      >
        {sidebarContent(false)}
      </aside>

      {/* 3-Line Slide-Out Drawer Overlay (Mobile + Split-Screen) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full">{sidebarContent(true)}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-slate-200 dark:border-white/10 bg-white/90 dark:bg-zinc-950/85 backdrop-blur-md px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] text-slate-700 dark:text-zinc-200 cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="lg:hidden">
              <BrandLogo href="/dashboard" size="sm" />
            </div>

            <div className="hidden lg:flex items-center gap-2 text-xs text-slate-500">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium text-slate-600 dark:text-zinc-300 hover:bg-sky-50 hover:text-sky-700 transition"
              >
                <Home className="h-3.5 w-3.5" />
                Landing Page
              </Link>
              <span className="text-slate-300 dark:text-zinc-700">/</span>
              <span className="font-semibold text-slate-800 dark:text-white">
                {navItems.find((n) => n.active)?.label || "Workspace"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isAdmin && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 dark:border-sky-500/30 bg-sky-50 dark:bg-sky-500/10 hover:bg-sky-100 px-3 py-1.5 text-xs font-semibold text-sky-700 dark:text-sky-300 transition"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin Panel
              </Link>
            )}
            <ThemeToggle />
            <Link
              href="/dashboard/create"
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New Agent</span>
            </Link>
          </div>
        </header>

        {/* Global Announcement Banner + Page Content */}
        <div className="relative flex-1 min-w-0">
          {announcement && dismissedBannerId !== announcement.id && (
            <div
              className={cn(
                "relative z-20 border-b px-4 py-2.5 text-xs flex items-center justify-between gap-3",
                announcement.variant === "warning"
                  ? "border-amber-200 bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-200"
                  : announcement.variant === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200"
                  : "border-sky-200 bg-sky-50 text-sky-800 dark:bg-sky-500/10 dark:text-sky-200"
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
