import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Cpu,
  Database,
  FolderGit2,
  Plus,
  Puzzle,
  Share2,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { DashboardAgentGrid } from "@/components/DashboardAgentGrid";
import type { Agent, ModelConnection } from "@/lib/types";

export const metadata = {
  title: "Overview — AI Agent Builder",
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams?: Promise<{ section?: string }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  const activeSection = resolvedParams?.section || "summary";
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: rawAgents }, { data: rawModels }, { data: googleToken }] =
    await Promise.all([
      supabase
        .from("agents")
        .select(
          `
          *,
          model_connection:model_connections(id, label, provider, model_name, api_key_last4),
          database_connection:database_connections(id, label, db_type),
          memory_sources(id, drive_item_name, drive_item_type, sync_status, file_count, chunk_count, last_synced_at)
        `
        )
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("model_connections")
        .select("id, label, provider, model_name")
        .eq("user_id", user!.id),
      supabase
        .from("google_oauth_tokens")
        .select("google_email")
        .eq("user_id", user!.id)
        .maybeSingle(),
    ]);

  const agents = (rawAgents ?? []) as Agent[];
  const models = (rawModels ?? []) as ModelConnection[];
  const hasKey = models.length > 0;
  const hasDrive = Boolean(googleToken);
  const hasAgent = agents.length > 0;
  const showOnboardingStepper = !hasAgent || !hasKey || !hasDrive;

  const totalSources = agents.reduce((sum, a) => sum + (a.memory_sources?.length ?? 0), 0);
  const totalSections = agents.reduce(
    (sum, a) =>
      sum + (a.memory_sources?.reduce((s, src) => s + (src.chunk_count || 0), 0) ?? 0),
    0
  );

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#FFE4D6] dark:border-white/10 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 mb-2">
            Overview
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-[#1E1B2E] dark:text-white">
            Workspace Overview
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
            Track your workspace progress, connected folders, active AI helpers, and channels.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/dashboard/profile"
            prefetch={true}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#FFE4D6] bg-white hover:bg-pink-50 px-3.5 py-2.5 text-xs font-semibold text-[#1E1B2E] transition-colors"
          >
            <UserCheck className="h-3.5 w-3.5 text-pink-500" />
            Profile / Portfolio
          </Link>
          <Link
            href="/dashboard/knowledge-base"
            prefetch={true}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-gradient hover:opacity-95 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-orange-500/15 transition-all"
          >
            Next: Client Idea &amp; Knowledge Base
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Sub-Section Quick Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: "summary", label: "Workspace Summary" },
          { id: "progress", label: "Setup Progress" },
          { id: "activity", label: "Recent Activity" },
        ].map((s) => (
          <Link
            key={s.id}
            href={`/dashboard?section=${s.id}`}
            prefetch={true}
            className={
              activeSection === s.id
                ? "rounded-xl bg-brand-gradient px-3.5 py-2 text-xs font-semibold text-white shadow-sm"
                : "rounded-xl border border-[#FFE4D6] bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-orange-50"
            }
          >
            {s.label}
          </Link>
        ))}
      </div>

      {/* Guided Onboarding Stepper */}
      {(showOnboardingStepper || activeSection === "progress") && (
        <div className="rounded-3xl border border-[#FFE4D6] dark:border-orange-500/30 bg-white dark:bg-[#111113] p-6 shadow-[0_10px_30px_-14px_rgba(249,115,22,0.12)] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#1E1B2E] dark:text-white">
                Setup Progress Checklist
              </h2>
              <p className="text-xs text-slate-600 dark:text-zinc-400">
                {[hasDrive, hasKey, hasAgent].filter(Boolean).length}/3 steps completed
              </p>
            </div>
            <Link
              href={!hasDrive ? "/dashboard/knowledge-base" : !hasKey ? "/dashboard/models" : "/dashboard/agents"}
              prefetch={true}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-gradient hover:opacity-95 px-4 py-2 text-xs font-semibold text-white transition-all"
            >
              Next
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              {
                pill: "Knowledge Base",
                title: "Organize Client Files",
                done: hasDrive,
                desc: "Enter your client idea and keep folders neatly synced.",
                href: "/api/google/auth?returnTo=/dashboard/knowledge-base",
                cta: "Connect Google Drive",
                external: true,
              },
              {
                pill: "Connect AI",
                title: "Connect Your LLM Model",
                done: hasKey,
                desc: "Pick Gemini, Groq, OpenAI, or Claude in clicks.",
                href: "/dashboard/models",
                cta: "Connect Model",
                external: false,
              },
              {
                pill: "Agent Builder",
                title: "Merge & Test Helper",
                done: hasAgent,
                desc: "Merge your files and role into a smart helper.",
                href: "/dashboard/agents",
                cta: "Open Builder",
                external: false,
              },
            ].map((step) => (
              <div
                key={step.pill}
                className="rounded-2xl border border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#18181B] p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-block rounded-full border border-[#FFE4D6] bg-[#FFF7ED] px-2.5 py-0.5 text-[10px] font-bold text-orange-700">
                      {step.pill}
                    </span>
                    {step.done && (
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 px-2 py-0.5 text-[10px] font-bold">
                        ✓ Done
                      </span>
                    )}
                  </div>
                  <p className="mt-2.5 text-xs font-bold text-[#1E1B2E] dark:text-white">
                    {step.title}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-600 dark:text-zinc-400">
                    {step.desc}
                  </p>
                </div>

                {!step.done &&
                  (step.external ? (
                    <a
                      href={step.href}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:underline"
                    >
                      {step.cta}
                      <ArrowRight className="h-3 w-3" />
                    </a>
                  ) : (
                    <Link
                      href={step.href}
                      prefetch={true}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:underline"
                    >
                      {step.cta}
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Multi-Color Status Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Active Helpers", value: agents.length, icon: Bot, href: "/dashboard/agents", accent: "bg-[#FDF2F8] text-pink-600 border-pink-200" },
          { label: "AI Models", value: models.length, icon: Cpu, href: "/dashboard/models", accent: "bg-[#FFF7ED] text-orange-600 border-[#FFE4D6]" },
          { label: "Drive Folders", value: totalSources, icon: FolderGit2, href: "/dashboard/knowledge-base", accent: "bg-[#F5F3FF] text-violet-600 border-[#F3E8FF]" },
          { label: "Readable Sections", value: totalSections, icon: Database, href: "/dashboard/knowledge-base", accent: "bg-[#F0F9FF] text-sky-600 border-sky-200" },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              prefetch={true}
              className="rounded-2xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#111113] hover:border-orange-300 transition-colors px-4 py-4 flex items-center justify-between shadow-2xs"
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {stat.label}
                </p>
                <p className="mt-1 text-xl font-bold text-[#1E1B2E] dark:text-white">
                  {stat.value}
                </p>
              </div>
              <div className={`flex h-9 w-9 items-center justify-center rounded-xl border ${stat.accent}`}>
                <Icon className="h-4 w-4" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Workspace Shortcuts (Extensions + Channels + Analytics) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Link
          href="/dashboard/channels#extensions"
          prefetch={true}
          className="rounded-2xl border border-[#FFE4D6] bg-white hover:border-orange-300 p-4 flex items-center justify-between gap-3 transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFF7ED] text-orange-600">
              <Puzzle className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#1E1B2E]">Extensions</p>
              <p className="text-[11px] text-slate-500 truncate">6 channel packs ready</p>
            </div>
          </div>
          <span className="rounded-full bg-[#FFF7ED] border border-[#FFE4D6] px-2 py-0.5 text-[10px] font-bold text-orange-700 shrink-0">
            Open
          </span>
        </Link>

        <Link
          href="/dashboard/channels"
          prefetch={true}
          className="rounded-2xl border border-[#F3E8FF] bg-white hover:border-violet-300 p-4 flex items-center gap-3 transition-colors"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F5F3FF] text-violet-600">
            <Share2 className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#1E1B2E]">Communication Channels</p>
            <p className="text-[11px] text-slate-500 truncate">WhatsApp, Telegram, LinkedIn, X, Web</p>
          </div>
        </Link>

        <Link
          href="/dashboard/analytics"
          prefetch={true}
          className="rounded-2xl border border-sky-200 bg-white hover:border-sky-300 p-4 flex items-center gap-3 transition-colors"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F0F9FF] text-sky-600">
            <BarChart3 className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#1E1B2E]">Reports &amp; Analytics</p>
            <p className="text-[11px] text-slate-500 truncate">Charts &amp; missed-question tips</p>
          </div>
        </Link>
      </div>

      {/* Active Agents Grid */}
      {agents.length === 0 ? (
        <div className="rounded-3xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#111113] p-10 text-center shadow-2xs">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF7ED] border border-[#FFE4D6] text-orange-600">
            <Sparkles className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-[#1E1B2E] dark:text-white">
            No AI Helpers yet
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-zinc-400 max-w-md mx-auto">
            Create your first AI helper, sync your Google Drive folder, and test replies live.
          </p>
          <Link
            href="/dashboard/create"
            prefetch={true}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-gradient hover:opacity-95 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-orange-500/15"
          >
            <Plus className="h-4 w-4" />
            Start Your Journey
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#1E1B2E] dark:text-white">
              Your AI Helpers ({agents.length})
            </h2>
            <Link
              href="/dashboard/agents"
              prefetch={true}
              className="text-xs font-semibold text-orange-600 hover:underline"
            >
              Open AI Agent Builder →
            </Link>
          </div>
          <DashboardAgentGrid initialAgents={agents} />
        </div>
      )}
    </div>
  );
}
