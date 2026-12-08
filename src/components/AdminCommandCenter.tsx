"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Bot,
  CheckCircle2,
  Cpu,
  Database,
  Home,
  LayoutDashboard,
  Loader2,
  LogOut,
  Megaphone,
  Menu,
  MessageSquareText,
  Plus,
  Search,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { formatRelativeTime, cn } from "@/lib/utils";
import { BrandLogo } from "./BrandLogo";
import { ThemeToggle } from "./ThemeProvider";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "./ToastProvider";

export interface AdminUserRow {
  id: string;
  email: string | null;
  full_name: string | null;
  company_name: string | null;
  role: string;
  plan_tier: "Free" | "Pro";
  status: "Active" | "Suspended";
  created_at: string;
  last_active_at: string | null;
  agent_count: number;
  synced_docs_count: number;
  connected_providers: string[];
  drive_connected: boolean;
}

export interface AdminKpis {
  total_users: number;
  active_agents: number;
  synced_docs: number;
  chats_24h: number;
  chats_all_time: number;
}

export interface AuditLogRow {
  id: string;
  user_email: string | null;
  event_type: string;
  summary: string;
  created_at: string;
}

export interface AnnouncementRow {
  id: string;
  message: string;
  variant: "info" | "warning" | "success";
  is_active: boolean;
  created_at: string;
}

interface AdminCommandCenterProps {
  adminEmail: string;
  initialKpis: AdminKpis;
  initialUsers: AdminUserRow[];
  initialLogs: AuditLogRow[];
  initialAnnouncement: AnnouncementRow | null;
  migrationMissing?: boolean;
}

export function AdminCommandCenter({
  adminEmail,
  initialKpis,
  initialUsers,
  initialLogs,
  initialAnnouncement,
  migrationMissing,
}: AdminCommandCenterProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [users, setUsers] = useState<AdminUserRow[]>(initialUsers);
  const [logs, setLogs] = useState<AuditLogRow[]>(initialLogs);
  const [announcement, setAnnouncement] = useState<AnnouncementRow | null>(initialAnnouncement);
  const [search, setSearch] = useState("");
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  const [bannerText, setBannerText] = useState(initialAnnouncement?.message ?? "");
  const [bannerVariant, setBannerVariant] = useState<"info" | "warning" | "success">(
    initialAnnouncement?.variant ?? "info"
  );
  const [savingBanner, setSavingBanner] = useState(false);

  const filteredUsers = users.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (u.email ?? "").toLowerCase().includes(q) ||
      (u.full_name ?? "").toLowerCase().includes(q) ||
      (u.company_name ?? "").toLowerCase().includes(q)
    );
  });

  async function handleTogglePlan(row: AdminUserRow) {
    const nextPlan = row.plan_tier === "Free" ? "Pro" : "Free";
    setUpdatingUserId(row.id);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: row.id, plan_tier: nextPlan }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");

      setUsers((prev) =>
        prev.map((u) => (u.id === row.id ? { ...u, plan_tier: nextPlan } : u))
      );
      toast({
        type: "success",
        title: `Plan updated to ${nextPlan}`,
        description: row.email || row.id,
      });
    } catch (err) {
      toast({
        type: "error",
        title: "Plan update failed",
        description: err instanceof Error ? err.message : "Error",
      });
    } finally {
      setUpdatingUserId(null);
    }
  }

  async function handleToggleStatus(row: AdminUserRow) {
    const nextStatus = row.status === "Active" ? "Suspended" : "Active";
    setUpdatingUserId(row.id);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: row.id, status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Status update failed");

      setUsers((prev) =>
        prev.map((u) => (u.id === row.id ? { ...u, status: nextStatus } : u))
      );
      toast({
        type: nextStatus === "Suspended" ? "info" : "success",
        title: `User ${nextStatus}`,
        description: row.email || row.id,
      });
    } catch (err) {
      toast({
        type: "error",
        title: "Status update failed",
        description: err instanceof Error ? err.message : "Error",
      });
    } finally {
      setUpdatingUserId(null);
    }
  }

  async function handlePublishAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    if (!bannerText.trim()) return;
    setSavingBanner(true);
    try {
      const res = await fetch("/api/admin/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: bannerText.trim(), variant: bannerVariant }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to publish");
      setAnnouncement(data.announcement);
      setLogs((prev) => [
        {
          id: `local-${Date.now()}`,
          user_email: adminEmail,
          event_type: "announcement_published",
          summary: `Published global ${bannerVariant} banner`,
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
      toast({ type: "success", title: "Global announcement published" });
    } catch (err) {
      toast({
        type: "error",
        title: "Failed to publish announcement",
        description: err instanceof Error ? err.message : "Error",
      });
    } finally {
      setSavingBanner(false);
    }
  }

  async function handleClearAnnouncement() {
    setSavingBanner(true);
    try {
      const res = await fetch("/api/admin/announcements", { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to clear");
      setAnnouncement(null);
      setBannerText("");
      toast({ type: "info", title: "Global announcement cleared" });
    } catch (err) {
      toast({
        type: "error",
        title: "Could not clear announcement",
        description: err instanceof Error ? err.message : "Error",
      });
    } finally {
      setSavingBanner(false);
    }
  }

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
    <div className="min-h-screen w-full overflow-x-hidden bg-[#FFFBF9] dark:bg-[#09090B] text-[#1E1B2E] dark:text-[#FAFAFA]">
      <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-zinc-950/95 border-b border-[#FFE4D6] dark:border-white/10">
        <div className="w-full max-w-7xl mx-auto flex h-14 items-center justify-between px-4 sm:px-6 lg:px-8 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 dark:border-white/10 bg-white dark:bg-white/[0.04] hover:bg-zinc-100 dark:hover:bg-white/[0.09] cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <BrandLogo href="/admin" size="sm" />
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-600 dark:text-indigo-300">
              <ShieldCheck className="h-3 w-3" />
              Super Admin
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-1.5 text-xs font-medium">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.06]"
            >
              <Home className="h-3.5 w-3.5" />
              Home
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.06]"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              User Dashboard
            </Link>
            <Link
              href="/dashboard/create"
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.06]"
            >
              <Plus className="h-3.5 w-3.5" />
              Create Agent
            </Link>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle />
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-white/10 px-2.5 py-1.5 text-xs font-medium hover:text-rose-500 cursor-pointer"
            >
              {signingOut ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <LogOut className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* 3-Line Slide-Out Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/35"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full bg-white dark:bg-[#0c0c0f] border-r border-zinc-200 dark:border-white/10 flex flex-col justify-between p-4 shadow-2xl">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-white/10">
                <BrandLogo href="/" size="sm" />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-white/10 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="space-y-1">
                <Link href="/" onClick={() => setDrawerOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium hover:bg-orange-50 hover:text-orange-700">
                  <Home className="h-4 w-4 text-orange-500" />
                  Home / Landing Page
                </Link>
                <Link href="/dashboard/profile" onClick={() => setDrawerOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium hover:bg-pink-50 hover:text-pink-700">
                  <Users className="h-4 w-4 text-pink-500" />
                  Profile / Portfolio
                </Link>
                <Link href="/dashboard/knowledge-base" onClick={() => setDrawerOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium hover:bg-orange-50 hover:text-orange-700">
                  <Database className="h-4 w-4 text-orange-500" />
                  1. Knowledge Base
                </Link>
                <Link href="/dashboard/agents" onClick={() => setDrawerOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium hover:bg-pink-50 hover:text-pink-700">
                  <Bot className="h-4 w-4 text-pink-500" />
                  2. AI Agent Builder
                </Link>
                <Link href="/dashboard/channels" onClick={() => setDrawerOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium hover:bg-violet-50 hover:text-violet-700">
                  <Share2 className="h-4 w-4 text-violet-500" />
                  3. Communication Channel
                </Link>
                <Link href="/dashboard/analytics" onClick={() => setDrawerOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium hover:bg-sky-50 hover:text-sky-700">
                  <BarChart3 className="h-4 w-4 text-sky-500" />
                  4. Reports &amp; Analytics
                </Link>
                <Link href="/dashboard/models" onClick={() => setDrawerOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium hover:bg-amber-50 hover:text-amber-700">
                  <Cpu className="h-4 w-4 text-amber-500" />
                  5. Connect Your LLM Model
                </Link>
                <Link href="/dashboard" onClick={() => setDrawerOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium hover:bg-emerald-50 hover:text-emerald-700">
                  <LayoutDashboard className="h-4 w-4 text-emerald-500" />
                  6. Overview
                </Link>
                <Link href="/admin" onClick={() => setDrawerOpen(false)} className="mt-2 flex items-center gap-3 rounded-xl border border-[#F3E8FF] bg-[#F5F3FF] px-3 py-2.5 text-xs font-semibold text-violet-700">
                  <ShieldCheck className="h-4 w-4" />
                  Admin Panel
                </Link>
              </nav>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="w-full flex items-center gap-2.5 rounded-xl border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-300 hover:bg-rose-500/10 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>
      )}

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 dark:border-white/10 pb-6">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111113] px-3 py-1.5 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-white/10 transition"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                User Panel
              </Link>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Super Admin Console
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
              Platform Command Center
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
              Authenticated strictly as <span className="font-mono text-indigo-500">{adminEmail}</span> · Raw API keys and document contents remain encrypted &amp; hidden.
            </p>
          </div>
        </div>

        {migrationMissing && (
          <div className="rounded-2xl border border-amber-500/35 bg-amber-500/10 p-5 flex items-start gap-3 text-xs text-amber-800 dark:text-amber-200">
            <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm">Admin SQL Migration Needed</p>
              <p className="mt-1 leading-relaxed">
                Run <code>supabase/admin_upgrade.sql</code> in your Supabase SQL Editor to enable
                the <code>admin_get_platform_overview()</code> RPC, <code>activity_logs</code>,
                and <code>global_announcements</code> tables.
              </p>
            </div>
          </div>
        )}

        {/* KPI Overview Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Total Registered Users",
              value: initialKpis.total_users,
              sub: "Isolated multi-tenant accounts",
              icon: Users,
            },
            {
              label: "Total Active Agents",
              value: initialKpis.active_agents,
              sub: "Department AI specialists",
              icon: Bot,
            },
            {
              label: "Synced Drive Sources",
              value: initialKpis.synced_docs,
              sub: "Indexed Google Drive items",
              icon: Database,
            },
            {
              label: "Chat Messages (24h / All)",
              value: `${initialKpis.chats_24h} / ${initialKpis.chats_all_time}`,
              sub: "24h vs all-time turns",
              icon: MessageSquareText,
            },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111113] p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                    {kpi.label}
                  </span>
                  <Icon className="h-4 w-4 text-indigo-500" />
                </div>
                <p className="mt-2 text-2xl font-semibold">{kpi.value}</p>
                <p className="mt-1 text-[11px] text-zinc-500">{kpi.sub}</p>
              </div>
            );
          })}
        </div>

        {/* Global Announcement Control */}
        <section className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111113] p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <Megaphone className="h-4 w-4 text-indigo-500" />
              Global Announcement Banner
            </h2>
            {announcement && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-300">
                <CheckCircle2 className="h-3 w-3" />
                Active on /dashboard
              </span>
            )}
          </div>

          <form
            onSubmit={handlePublishAnnouncement}
            className="flex flex-col sm:flex-row gap-3"
          >
            <input
              type="text"
              value={bannerText}
              onChange={(e) => setBannerText(e.target.value)}
              placeholder="e.g. Scheduled maintenance tonight at 11 PM UTC — all RAG indexes remain online."
              className="flex-1 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-none"
            />
            <select
              value={bannerVariant}
              onChange={(e) => setBannerVariant(e.target.value as "info" | "warning" | "success")}
              className="rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] px-3 py-2 text-xs"
            >
              <option value="info">Info (Indigo)</option>
              <option value="success">Success (Emerald)</option>
              <option value="warning">Warning (Amber)</option>
            </select>
            <button
              type="submit"
              disabled={savingBanner || !bannerText.trim()}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 px-4 py-2 text-xs font-semibold text-white shadow-xs cursor-pointer disabled:opacity-50"
            >
              {savingBanner ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              Publish
            </button>
            {announcement && (
              <button
                type="button"
                disabled={savingBanner}
                onClick={handleClearAnnouncement}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs font-medium hover:text-rose-500 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
          </form>
        </section>

        {/* Users & Activity Table + Live Audit Feed */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Users Table */}
          <section className="xl:col-span-8 rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111113] overflow-hidden">
            <div className="p-5 border-b border-zinc-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-sm font-semibold">Registered Users ({filteredUsers.length})</h2>
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search email or name..."
                  className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] pl-8 pr-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#141417] text-[11px] uppercase tracking-wider text-zinc-500">
                  <tr>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Plan</th>
                    <th className="px-4 py-3">Agents / Docs</th>
                    <th className="px-4 py-3">Providers</th>
                    <th className="px-4 py-3">Last Active</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-white/5">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-zinc-500">
                        No matching users found.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => {
                      const busy = updatingUserId === u.id;
                      const isSelf = (u.email ?? "").toLowerCase() === adminEmail.toLowerCase();
                      return (
                        <tr key={u.id} className="hover:bg-zinc-50 dark:hover:bg-white/[0.02]">
                          <td className="px-4 py-3">
                            <div className="font-medium text-zinc-900 dark:text-white">
                              {u.email || "—"}
                            </div>
                            <div className="text-[11px] text-zinc-500">
                              Joined {formatRelativeTime(u.created_at)}
                              {isSelf && (
                                <span className="ml-1.5 rounded bg-indigo-500/15 px-1.5 py-0.5 text-[10px] text-indigo-500">
                                  Admin
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={cn(
                                "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                                u.plan_tier === "Pro"
                                  ? "bg-violet-500/15 text-violet-600 dark:text-violet-300"
                                  : "bg-zinc-200 dark:bg-white/10 text-zinc-700 dark:text-zinc-300"
                              )}
                            >
                              {u.plan_tier}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-mono">
                            {u.agent_count} / {u.synced_docs_count}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-1">
                              {u.connected_providers.length === 0 ? (
                                <span className="text-zinc-400">None</span>
                              ) : (
                                u.connected_providers.map((p) => (
                                  <span
                                    key={p}
                                    className="rounded bg-zinc-100 dark:bg-white/10 px-1.5 py-0.5 text-[10px] font-mono"
                                  >
                                    {p}
                                  </span>
                                ))
                              )}
                              {u.drive_connected && (
                                <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-600 dark:text-emerald-300">
                                  Drive
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-zinc-500">
                            {formatRelativeTime(u.last_active_at)}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={cn(
                                "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                                u.status === "Active"
                                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                                  : "bg-rose-500/15 text-rose-600 dark:text-rose-300"
                              )}
                            >
                              {u.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleTogglePlan(u)}
                                className="rounded-lg border border-zinc-200 dark:border-white/10 px-2 py-1 text-[11px] font-medium hover:bg-zinc-100 dark:hover:bg-white/10 cursor-pointer disabled:opacity-40"
                              >
                                {u.plan_tier === "Free" ? "Make Pro" : "Make Free"}
                              </button>
                              {!isSelf && (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleToggleStatus(u)}
                                  className={cn(
                                    "rounded-lg border px-2 py-1 text-[11px] font-medium cursor-pointer disabled:opacity-40",
                                    u.status === "Active"
                                      ? "border-rose-500/30 text-rose-600 dark:text-rose-300 hover:bg-rose-500/10"
                                      : "border-emerald-500/30 text-emerald-600 dark:text-emerald-300 hover:bg-emerald-500/10"
                                  )}
                                >
                                  {u.status === "Active" ? "Suspend" : "Restore"}
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Live Audit & Activity Feed */}
          <section className="xl:col-span-4 rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111113] flex flex-col max-h-[560px]">
            <div className="p-5 border-b border-zinc-200 dark:border-white/10 flex items-center justify-between">
              <h2 className="text-sm font-semibold flex items-center gap-2">
                <Activity className="h-4 w-4 text-indigo-500" />
                Live Audit Feed
              </h2>
              <ShieldAlert className="h-4 w-4 text-zinc-400" />
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-zinc-200 dark:divide-white/5 p-3 space-y-1">
              {logs.length === 0 ? (
                <div className="py-10 text-center text-xs text-zinc-500">
                  No platform events recorded yet.
                </div>
              ) : (
                logs.map((log) => (
                  <div key={log.id} className="py-2.5 px-2 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-indigo-500/10 px-1.5 py-0.5 text-[10px] font-mono text-indigo-600 dark:text-indigo-300">
                        {log.event_type}
                      </span>
                      <span className="text-[10px] text-zinc-400">
                        {formatRelativeTime(log.created_at)}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-800 dark:text-zinc-200">{log.summary}</p>
                    {log.user_email && (
                      <p className="text-[10px] text-zinc-500 truncate">{log.user_email}</p>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
