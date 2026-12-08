"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Bell,
  Bot,
  Briefcase,
  CheckCircle2,
  Cpu,
  Database,
  Gift,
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
  Puzzle,
  Share2,
  ShieldCheck,
  UserCheck,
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
  const [perkClaimed, setPerkClaimed] = useState(false);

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

  // Exact Sketch Order (1 -> 6)
  const navItems = [
    {
      num: "1",
      label: "Knowledge Base",
      href: "/dashboard/knowledge-base",
      icon: Database,
      active: pathname.startsWith("/dashboard/knowledge-base"),
      badgeClass: "bg-orange-50 text-orange-600 border-orange-200",
    },
    {
      num: "2",
      label: "AI Agent Builder",
      href: "/dashboard/agents",
      icon: Bot,
      active:
        pathname.startsWith("/dashboard/agents") ||
        pathname.startsWith("/dashboard/agent/") ||
        pathname.startsWith("/dashboard/create"),
      badgeClass: "bg-pink-50 text-pink-600 border-pink-200",
    },
    {
      num: "3",
      label: "Communication Channel",
      href: "/dashboard/channels",
      icon: Share2,
      active: pathname.startsWith("/dashboard/channels"),
      badgeClass: "bg-violet-50 text-violet-600 border-violet-200",
    },
    {
      num: "4",
      label: "Reports & Analytics",
      href: "/dashboard/analytics",
      icon: BarChart3,
      active: pathname.startsWith("/dashboard/analytics"),
      badgeClass: "bg-sky-50 text-sky-600 border-sky-200",
    },
    {
      num: "5",
      label: "Connect Your LLM Model",
      href: "/dashboard/models",
      icon: Cpu,
      active: pathname.startsWith("/dashboard/models"),
      badgeClass: "bg-amber-50 text-amber-600 border-amber-200",
    },
    {
      num: "6",
      label: "Overview",
      href: "/dashboard",
      icon: LayoutDashboard,
      active: pathname === "/dashboard" || pathname === "/dashboard/welcome",
      badgeClass: "bg-emerald-50 text-emerald-600 border-emerald-200",
    },
  ];

  const initials = (fullName || userEmail || "A").slice(0, 2).toUpperCase();

  const sidebarContent = (isMobile: boolean) => (
    <div className="flex h-full flex-col justify-between bg-white dark:bg-[#0c0c0f] border-r border-[#FFE4D6] dark:border-white/10">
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

        <div className="p-3 space-y-2">
          <Link
            href="/dashboard/create"
            prefetch={true}
            onClick={() => setMobileOpen(false)}
            className={cn(
              "flex items-center justify-center gap-2 rounded-xl bg-brand-gradient hover:opacity-95 text-white font-semibold text-xs shadow-md shadow-orange-500/15 transition-all",
              collapsed && !isMobile ? "h-10 w-10 mx-auto px-0" : "w-full px-3.5 py-2.5"
            )}
            title="Start Your Journey"
          >
            <Plus className="h-4 w-4 shrink-0" />
            {(!collapsed || isMobile) && <span>Start Your Journey</span>}
          </Link>

          <Link
            href="/dashboard/profile"
            prefetch={true}
            onClick={() => setMobileOpen(false)}
            title="Profile / Portfolio"
            className={cn(
              "flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium transition-colors border",
              pathname.startsWith("/dashboard/profile")
                ? "bg-[#FDF2F8] border-pink-200 text-pink-700 font-semibold"
                : "border-transparent text-slate-600 dark:text-zinc-400 hover:bg-pink-50/60 hover:text-pink-700",
              collapsed && !isMobile && "justify-center px-0"
            )}
          >
            <UserCheck className="h-4 w-4 shrink-0 text-pink-500" />
            {(!collapsed || isMobile) && <span className="truncate">Profile / Portfolio</span>}
          </Link>
        </div>

        {/* 6-Item Sketch Sequence Navigation */}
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
                  "flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium transition-colors border",
                  item.active
                    ? "bg-[#FFF7ED] dark:bg-orange-500/15 border-[#FFE4D6] dark:border-orange-500/30 text-orange-700 dark:text-orange-300 font-semibold"
                    : "border-transparent text-slate-600 dark:text-zinc-400 hover:text-[#1E1B2E] dark:hover:text-white hover:bg-[#FFFBF9] dark:hover:bg-white/[0.05]",
                  collapsed && !isMobile && "justify-center px-0"
                )}
              >
                <span
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-bold border",
                    item.active
                      ? "bg-brand-gradient border-transparent text-white"
                      : item.badgeClass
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
                "mt-3 flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-semibold border border-[#F3E8FF] dark:border-violet-500/30 bg-[#F5F3FF] dark:bg-violet-500/10 text-violet-700 dark:text-violet-300 hover:bg-violet-100 transition-colors",
                collapsed && !isMobile && "justify-center px-0"
              )}
            >
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                {(!collapsed || isMobile) && <span>Admin Panel</span>}
              </span>
              {(!collapsed || isMobile) && (
                <span className="rounded bg-violet-600 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                  Admin
                </span>
              )}
            </Link>
          )}
        </nav>

        {/* Workspace Polish: Extensions & Claim Offer */}
        {(!collapsed || isMobile) && (
          <div className="px-3 mt-4 pt-3 border-t border-[#FFE4D6] dark:border-white/10 space-y-1.5">
            <Link
              href="/dashboard/channels"
              prefetch={true}
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between rounded-xl px-2.5 py-1.5 text-[11px] font-medium text-slate-600 dark:text-zinc-400 hover:bg-orange-50 hover:text-orange-700 transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <Puzzle className="h-3.5 w-3.5 text-orange-500" />
                Extensions
              </span>
              <span className="rounded-full bg-[#FFF7ED] border border-[#FFE4D6] px-1.5 py-0.5 text-[9px] font-bold text-orange-700">
                6 Ready
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setPerkClaimed(true)}
              className="w-full flex items-center justify-between rounded-xl px-2.5 py-1.5 text-[11px] font-medium text-slate-600 dark:text-zinc-400 hover:bg-pink-50 hover:text-pink-700 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Gift className="h-3.5 w-3.5 text-pink-500" />
                Workspace Perks
              </span>
              <span className="rounded-full bg-[#FDF2F8] border border-pink-200 px-1.5 py-0.5 text-[9px] font-bold text-pink-700">
                {perkClaimed ? "Claimed ✓" : "Claim Offer"}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Bottom Drive Status + Profile / Portfolio Card + Sign Out */}
      <div className="p-3 space-y-2.5 border-t border-[#FFE4D6] dark:border-white/10">
        {(!collapsed || isMobile) && (
          <div className="rounded-xl border border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#111113] px-3 py-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {googleConnected ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              ) : (
                <HardDrive className="h-3.5 w-3.5 text-orange-400 shrink-0" />
              )}
              <span className="text-[11px] text-slate-600 dark:text-zinc-300 truncate">
                {googleConnected ? googleEmail || "Drive Connected" : "Drive Not Linked"}
              </span>
            </div>
            {!googleConnected && (
              <a
                href={`/api/google/auth?returnTo=${encodeURIComponent(pathname || "/dashboard")}`}
                className="text-[11px] font-semibold text-orange-600 hover:underline shrink-0"
              >
                Connect
              </a>
            )}
          </div>
        )}

        <div
          className={cn(
            "flex items-center gap-2.5 rounded-xl border border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#111113] p-2.5",
            collapsed && !isMobile && "flex-col justify-center"
          )}
        >
          <Link
            href="/dashboard/profile"
            prefetch={true}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-gradient text-xs font-bold text-white shadow-xs"
          >
            {initials}
          </Link>

          {(!collapsed || isMobile) && (
            <Link href="/dashboard/profile" prefetch={true} className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#1E1B2E] dark:text-white truncate">
                {fullName || companyName || userEmail?.split("@")[0] || "Workspace"}
              </p>
              <p className="text-[10px] text-slate-500 dark:text-zinc-400 truncate flex items-center gap-1">
                <Briefcase className="h-2.5 w-2.5 shrink-0 text-pink-500" />
                Portfolio &amp; Profile
              </p>
            </Link>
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
    <div className="min-h-screen w-full overflow-x-hidden flex bg-[#FFFBF9] dark:bg-[#09090B] text-[#1E1B2E] dark:text-[#FAFAFA]">
      <aside
        className={cn(
          "hidden lg:block shrink-0 sticky top-0 h-screen transition-all duration-150",
          collapsed ? "w-[74px]" : "w-64"
        )}
      >
        {sidebarContent(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/35"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full">{sidebarContent(true)}</div>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[#FFE4D6] dark:border-white/10 bg-white/95 dark:bg-zinc-950/95 backdrop-blur px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-white/[0.04] text-slate-700 dark:text-zinc-200 cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="lg:hidden">
              <BrandLogo href="/dashboard" size="sm" />
            </div>

            <div className="hidden lg:flex items-center gap-2 text-xs text-slate-500">
              <Link
                href="/"
                prefetch={true}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium text-slate-600 dark:text-zinc-300 hover:bg-orange-50 hover:text-orange-700 transition-colors"
              >
                <Home className="h-3.5 w-3.5 text-orange-500" />
                Home
              </Link>
              <span className="text-slate-300 dark:text-zinc-700">/</span>
              <span className="font-semibold text-[#1E1B2E] dark:text-white">
                {pathname.startsWith("/dashboard/profile")
                  ? "Profile & Portfolio"
                  : navItems.find((n) => n.active)?.label || "Workspace"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isAdmin && (
              <Link
                href="/admin"
                prefetch={true}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#F3E8FF] dark:border-violet-500/30 bg-[#F5F3FF] dark:bg-violet-500/10 hover:bg-violet-100 px-3 py-1.5 text-xs font-semibold text-violet-700 dark:text-violet-300 transition-colors"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin Panel
              </Link>
            )}

            <Link
              href="/dashboard/knowledge-base"
              prefetch={true}
              title="Notifications & Sync Status"
              className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-white/[0.04] hover:bg-orange-50 text-slate-600 dark:text-zinc-300 transition-colors"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-gradient-to-r from-[#FF6B4A] to-[#EC4899]" />
            </Link>

            <ThemeToggle />

            <Link
              href="/dashboard/create"
              prefetch={true}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-gradient hover:opacity-95 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-all"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New Helper</span>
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
                  : "border-[#FFE4D6] bg-[#FFF7ED] text-orange-800 dark:bg-orange-500/10 dark:text-orange-200"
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
