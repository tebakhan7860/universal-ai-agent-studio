import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Cpu,
  Database,
  FolderGit2,
  Plus,
  Share2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { DashboardAgentGrid } from "@/components/DashboardAgentGrid";
import type { Agent, ModelConnection } from "@/lib/types";

export const metadata = {
  title: "Overview — AI Agent Builder",
};

export default async function DashboardPage() {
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
  const totalChunks = agents.reduce(
    (sum, a) =>
      sum + (a.memory_sources?.reduce((s, src) => s + (src.chunk_count || 0), 0) ?? 0),
    0
  );

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#FFE4D6] dark:border-white/10 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 dark:bg-orange-500/10 border border-orange-100 dark:border-orange-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-orange-600 dark:text-orange-300 mb-2">
            1. Overview
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-[#1E1B4B] dark:text-white">
            Command Center Overview
          </h1>
          <p className="mt-1 text-sm text-[#4B5563] dark:text-zinc-400">
            Monitor your AI agents, Drive knowledge base, connected models, and deployment channels.
          </p>
        </div>

        <Link
          href="/dashboard/create"
          prefetch={true}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FF6B4A] via-[#F97316] to-[#A855F7] hover:opacity-95 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-orange-500/15 transition-all"
        >
          <Plus className="h-4 w-4" />
          New AI Agent
        </Link>
      </div>

      {/* Spotlight Onboarding Card with Warm Sunset Glow Border */}
      {showOnboardingStepper && (
        <div className="rounded-3xl p-[1px] bg-gradient-to-br from-[#FF6B4A]/35 via-[#EC4899]/25 to-[#8B5CF6]/35 shadow-[0_8px_32px_-8px_rgba(249,115,22,0.12)]">
          <div className="rounded-[23px] bg-white dark:bg-[#111113] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#1E1B4B] dark:text-white">
                  Quick Workspace Setup
                </h2>
                <p className="text-xs text-[#4B5563] dark:text-zinc-400">
                  {[hasKey, hasDrive, hasAgent].filter(Boolean).length}/3 steps completed
                </p>
              </div>
              <Link
                href="/dashboard/create"
                prefetch={true}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#FF6B4A] via-[#F97316] to-[#A855F7] hover:opacity-95 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-orange-500/15 transition-all"
              >
                Start Your Journey
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                {
                  pill: "Step 1: Connect AI",
                  title: "Connect Your LLM Model",
                  done: hasKey,
                  desc: "Add your free Gemini, Groq, or OpenAI key.",
                  href: "/dashboard/models",
                  cta: "Connect Model",
                  external: false,
                  borderTint: "border-orange-100 bg-orange-50/40 dark:bg-[#18181B]",
                  pillClass: "bg-orange-50 text-orange-600 border-orange-100",
                },
                {
                  pill: "Step 2: Add Files",
                  title: "Sync Google Drive",
                  done: hasDrive,
                  desc: "Authorize read-only access for RAG memory.",
                  href: "/api/google/auth?returnTo=/dashboard/knowledge-base",
                  cta: "Connect Drive",
                  external: true,
                  borderTint: "border-pink-100 bg-pink-50/40 dark:bg-[#18181B]",
                  pillClass: "bg-pink-50 text-pink-600 border-pink-100",
                },
                {
                  pill: "Step 3: Launch",
                  title: "Create AI Agent",
                  done: hasAgent,
                  desc: "Pick a department template & test live.",
                  href: "/dashboard/create",
                  cta: "Create Agent",
                  external: false,
                  borderTint: "border-purple-100 bg-purple-50/40 dark:bg-[#18181B]",
                  pillClass: "bg-purple-50 text-purple-600 border-purple-100",
                },
              ].map((step) => (
                <div
                  key={step.pill}
                  className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${step.borderTint}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${step.pillClass}`}
                      >
                        {step.pill}
                      </span>
                      {step.done && (
                        <span className="rounded-full bg-emerald-50 text-emerald-600 px-2 py-0.5 text-[10px] font-bold">
                          ✓ Done
                        </span>
                      )}
                    </div>
                    <p className="mt-2.5 text-xs font-semibold text-[#1E1B4B] dark:text-white">
                      {step.title}
                    </p>
                    <p className="mt-1 text-[11px] text-[#4B5563] dark:text-zinc-400">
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
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Live Agents", value: agents.length, icon: Bot, href: "/dashboard/agents" },
          { label: "Model Keys", value: models.length, icon: Cpu, href: "/dashboard/models" },
          {
            label: "Drive Sources",
            value: totalSources,
            icon: FolderGit2,
            href: "/dashboard/knowledge-base",
          },
          {
            label: "pgvector Chunks",
            value: totalChunks,
            icon: Database,
            href: "/dashboard/knowledge-base",
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              prefetch={true}
              className="rounded-2xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#111113] hover:border-orange-300 transition-colors px-4 py-4 flex items-center justify-between shadow-[0_4px_20px_-4px_rgba(249,115,22,0.05)]"
            >
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#6B7280]">
                  {stat.label}
                </p>
                <p className="mt-1 text-xl font-semibold text-[#1E1B4B] dark:text-white">
                  {stat.value}
                </p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 dark:bg-orange-500/15 border border-orange-100 dark:border-orange-500/30 text-orange-600">
                <Icon className="h-4 w-4" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Module Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          {
            title: "Knowledge Base",
            desc: "Inspect synced Drive files & re-index",
            href: "/dashboard/knowledge-base",
            icon: Database,
          },
          {
            title: "Communication Channels",
            desc: "Copy Widget, WhatsApp, Slack & Telegram",
            href: "/dashboard/channels",
            icon: Share2,
          },
          {
            title: "Reports & Analytics",
            desc: "View top agents & most-cited Drive docs",
            href: "/dashboard/analytics",
            icon: BarChart3,
          },
        ].map((q) => {
          const Icon = q.icon;
          return (
            <Link
              key={q.title}
              href={q.href}
              prefetch={true}
              className="rounded-2xl border border-[#F3E8FF] dark:border-white/10 bg-white dark:bg-[#111113] hover:border-purple-300 p-4 flex items-center gap-3 transition-colors shadow-2xs"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-50 dark:bg-purple-500/15 text-purple-600">
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#1E1B4B] dark:text-white">{q.title}</p>
                <p className="text-[11px] text-[#4B5563] truncate">{q.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Active Agents Grid */}
      {agents.length === 0 ? (
        <div className="rounded-3xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#111113] p-10 text-center shadow-[0_8px_28px_-8px_rgba(249,115,22,0.06)]">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 border border-orange-100 text-orange-600">
            <Bot className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-semibold text-[#1E1B4B] dark:text-white">
            No AI Agents yet
          </h2>
          <p className="mt-2 text-sm text-[#4B5563] dark:text-zinc-400 max-w-md mx-auto">
            Launch your first department specialist, connect your Google Drive folder, and test
            grounded replies in the Playground.
          </p>
          <Link
            href="/dashboard/create"
            prefetch={true}
            className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#FF6B4A] via-[#F97316] to-[#A855F7] hover:opacity-95 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-orange-500/15"
          >
            <Plus className="h-4 w-4" />
            Create Your First AI Agent
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#1E1B4B] dark:text-white">
              Active AI Agents ({agents.length})
            </h2>
            <Link
              href="/dashboard/agents"
              prefetch={true}
              className="text-xs font-semibold text-orange-600 hover:underline"
            >
              View All →
            </Link>
          </div>
          <DashboardAgentGrid initialAgents={agents} />
        </div>
      )}
    </div>
  );
}
