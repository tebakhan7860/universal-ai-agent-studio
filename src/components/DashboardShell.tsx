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
      label: "Connect Your LLM Model",
      href: "/dashboard/models",
      icon: Cpu,
      active: pathname.startsWith("/dashboard/models"),
    },
    {
      num: "5",
      label: "Communication Channels",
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
    <div className="flex h-full flex-col justify-between bg-white dark:bg-[#0c0c0f] border-r border-[#FFE4D6] dark:border-white/10 shadow-[4px_0_24px_-8px_rgba(249,115,22,0.06)]">
      <div>
        <div className="flex h-14 items-center justify-between px-4 border-b border-[#FFE4D6] dark:border-white/10">
          {(!collapsed || isMobile) && <BrandLogo href="/dashboard" size="sm" />}
          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation drawer"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-orange-50 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="rounded-lg p-1.5 text-slate-500 hover:text-orange-600 dark:hover:text-white hover:bg-orange-50 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        <div className="p-3">
          <Link
            href="/dashboard/create"
            prefetch={true}
            onClick={() => setMobileOpen(false)}
            className={cn(
              "flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FF6B4A] via-[#F97316] to-[#A855F7] hover:opacity-95 text-white font-semibold text-xs shadow-md shadow-orange-500/15 transition-all",
              collapsed && !isMobile ? "h-10 w-10 mx-auto px-0" : "w-full px-3.5 py-2.5"
            )}
            title="New Agent"
          >
            <Plus className="h-4 w-4 shrink-0" />
            {(!collapsed || isMobile) && <span>New Agent</span>}
          </Link>
        </div>

        {/* Exact 6-Item Numbered Navigation */}
        <nav className="px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.num}
                href={item.href}
                prefetch={true}
                onClick={() => setMobileOpen(false)}
                title={`${item.num}. ${item.label}`}
                className={cn(
                  "flex items-center gap-2.5 rounded-2xl px-2.5 py-2 text-xs font-medium transition-colors border",
                  item.active
                    ? "bg-gradient-to-r from-orange-50/70 to-purple-50/70 dark:from-orange-500/15 dark:to-purple-500/15 border-orange-200 dark:border-orange-500/30 text-[#1E1B4B] dark:text-white font-semibold"
                    : "border-transparent text-[#4B5563] dark:text-zinc-400 hover:text-[#1E1B4B] dark:hover:text-white hover:bg-orange-50/40 dark:hover:bg-white/[0.05]",
                  collapsed && !isMobile && "justify-center px-0"
                )}
              >
                <span
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-bold",
                    item.active
                      ? "bg-sunset-gradient text-white shadow-xs"
                      : "bg-orange-50 dark:bg-white/10 text-orange-600 dark:text-orange-300"
                  )}
                >
                  {item.num}
                </span>
                {(!collapsed || isMobile) && (
                  <>
                    <Icon
                      className={cn(
                        "h-3.5 w-3.5 shrink-0",
                        item.active ? "text-orange-600 dark:text-orange-300" : "text-slate-400"
                      )}
                    />
                    <span className="truncate">{item.label}</span>
                  </>
                )}
              </Link>
            );
          })}

          {isAdmin && (
            <Link
              href="/admin"
              prefetch={true}
              onClick={() => setMobileOpen(false)}
              title="Admin Panel"
              className={cn(
                "mt-3 flex items-center justify-between gap-2 rounded-2xl px-3 py-2 text-xs font-semibold border border-purple-200 dark:border-purple-500/30 bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-300 hover:bg-purple-100 transition-colors",
                collapsed && !isMobile && "justify-center px-0"
              )}
            >
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                {(!collapsed || isMobile) && <span>Admin Panel</span>}
              </span>
              {(!collapsed || isMobile) && (
                <span className="rounded bg-sunset-gradient px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                  Admin
                </span>
              )}
            </Link>
          )}
        </nav>
      </div>

      {/* Bottom Drive Status + Profile Card + Sign Out */}
      <div className="p-3 space-y-2.5 border-t border-[#FFE4D6] dark:border-white/10">
        {(!collapsed || isMobile) && (
          <div className="rounded-2xl border border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#111113] px-3 py-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {googleConnected ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              ) : (
                <HardDrive className="h-3.5 w-3.5 text-orange-400 shrink-0" />
              )}
              <span className="text-[11px] text-[#4B5563] dark:text-zinc-300 truncate">
                {googleConnected ? googleEmail || "Drive Connected" : "Drive Not Linked"}
              </span>
            </div>
            {!googleConnected && (
              <a
                href={`/api/google/auth?returnTo=${encodeURIComponent(pathname || "/dashboard")}`}
                className="text-[11px] font-semibold text-orange-600 dark:text-orange-400 hover:underline shrink-0"
              >
                Connect
              </a>
            )}
          </div>
        )}

        <div
          className={cn(
            "flex items-center gap-2.5 rounded-2xl border border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#111113] p-2.5",
            collapsed && !isMobile && "flex-col justify-center"
          )}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-orange-50 dark:bg-orange-500/20 border border-orange-100 dark:border-orange-500/30 text-xs font-semibold text-orange-600 dark:text-orange-300">
            {initials}
          </div>

          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#1E1B4B] dark:text-white truncate">
                {fullName || companyName || userEmail?.split("@")[0] || "Workspace"}
              </p>
              {userEmail && (
                <p className="text-[10px] text-[#6B7280] dark:text-zinc-400 truncate">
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
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-white/[0.04] hover:bg-rose-50 hover:text-rose-600 text-slate-500 dark:text-zinc-400 transition-colors cursor-pointer disabled:opacity-50"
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
    <div className="min-h-screen w-full overflow-x-hidden flex bg-[#FFFBF9] dark:bg-[#09090B] text-[#1E1B4B] dark:text-[#FAFAFA]">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={cn(
          "hidden lg:block shrink-0 sticky top-0 h-screen transition-all duration-150",
          collapsed ? "w-[74px]" : "w-64"
        )}
      >
        {sidebarContent(false)}
      </aside>

      {/* 3-Line Slide-Out Drawer Overlay (Mobile + Split-Screen) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/35"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full">{sidebarContent(true)}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9]/95 dark:bg-zinc-950/95 px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-white/[0.04] text-[#1E1B4B] dark:text-zinc-200 cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="lg:hidden">
              <BrandLogo href="/dashboard" size="sm" />
            </div>

            <div className="hidden lg:flex items-center gap-2 text-xs text-[#6B7280]">
              <Link
                href="/"
                prefetch={true}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium text-[#4B5563] dark:text-zinc-300 hover:bg-orange-50 hover:text-orange-600 transition-colors"
              >
                <Home className="h-3.5 w-3.5" />
                Landing Page
              </Link>
              <span className="text-orange-200 dark:text-zinc-700">/</span>
              <span className="font-semibold text-[#1E1B4B] dark:text-white">
                {navItems.find((n) => n.active)?.label || "Workspace"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isAdmin && (
              <Link
                href="/admin"
                prefetch={true}
                className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-purple-50 dark:bg-purple-500/10 hover:bg-purple-100 px-3 py-1.5 text-xs font-semibold text-purple-700 dark:text-purple-300 transition-colors"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin Panel
              </Link>
            )}
            <ThemeToggle />
            <Link
              href="/dashboard/create"
              prefetch={true}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#FF6B4A] via-[#F97316] to-[#A855F7] hover:opacity-95 px-3 py-1.5 text-xs font-semibold text-white shadow-md shadow-orange-500/15 transition-all"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New Agent</span>
            </Link>
          </div>
        </header>

        <div className="relative flex-1 min-w-0">
          {announcement && dismissedBannerId !== announcement.id && (
            <div
              className={cn(
                "relative z-20 border-b px-4 py-2.5 text-xs flex items-center justify-between gap-3",
                announcement.variant === "warning"
                  ? "border-amber-200 bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-200"
                  : announcement.variant === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200"
                  : "border-orange-200 bg-orange-50 text-orange-800 dark:bg-orange-500/10 dark:text-orange-200"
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
