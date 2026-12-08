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
  title: "Overview — AgentStudio",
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300 mb-2">
            1. Workspace Overview
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Command Center Overview
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
            Monitor your AI agents, Drive knowledge base, connected models, and deployment channels.
          </p>
        </div>

        <Link
          href="/dashboard/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-500 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_4px_14px_rgba(2,132,199,0.28)] transition"
        >
          <Plus className="h-4 w-4" />
          New AI Agent
        </Link>
      </div>

      {/* 3-Step Onboarding Checklist */}
      {showOnboardingStepper && (
        <div className="rounded-2xl border border-sky-200 dark:border-sky-500/25 bg-white dark:bg-[#111113] p-5 shadow-[0_4px_20px_-4px_rgba(14,165,233,0.08)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Quick Workspace Setup
            </h2>
            <span className="text-xs font-medium text-sky-700 dark:text-sky-300">
              {[hasKey, hasDrive, hasAgent].filter(Boolean).length}/3 completed
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              {
                num: "1",
                title: "Connect Your LLM Model",
                done: hasKey,
                desc: "Add your free Gemini, Groq, or OpenAI key.",
                href: "/dashboard/models",
                cta: "Connect Model",
                external: false,
              },
              {
                num: "2",
                title: "Connect Google Drive",
                done: hasDrive,
                desc: "Authorize read-only access for RAG memory.",
                href: "/api/google/auth?returnTo=/dashboard/knowledge-base",
                cta: "Connect Drive",
                external: true,
              },
              {
                num: "3",
                title: "Launch AI Agent",
                done: hasAgent,
                desc: "Pick a department template & test live.",
                href: "/dashboard/create",
                cta: "Create Agent",
                external: false,
              },
            ].map((step) => (
              <div
                key={step.num}
                className="rounded-xl border border-slate-200 dark:border-white/10 bg-[#FAFBFD] dark:bg-[#18181B] p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
                        step.done
                          ? "bg-emerald-500 text-white"
                          : "bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300"
                      }`}
                    >
                      {step.done ? "✓" : step.num}
                    </span>
                    <span className="text-xs font-semibold text-slate-900 dark:text-white">
                      {step.title}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-600 dark:text-zinc-400">
                    {step.desc}
                  </p>
                </div>

                {!step.done &&
                  (step.external ? (
                    <a
                      href={step.href}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:underline"
                    >
                      {step.cta}
                      <ArrowRight className="h-3 w-3" />
                    </a>
                  ) : (
                    <Link
                      href={step.href}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:underline"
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
              className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113] hover:border-sky-300 transition px-4 py-4 flex items-center justify-between shadow-[0_4px_20px_-4px_rgba(14,165,233,0.06)]"
            >
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  {stat.label}
                </p>
                <p className="mt-1 text-xl font-semibold text-slate-900 dark:text-white">
                  {stat.value}
                </p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-500/30 text-sky-600">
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
              className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113] hover:border-sky-300 p-4 flex items-center gap-3 transition shadow-2xs"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-50 dark:bg-sky-500/15 text-sky-600">
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">{q.title}</p>
                <p className="text-[11px] text-slate-500 truncate">{q.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Active Agents Grid */}
      {agents.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113] p-10 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 border border-sky-200 text-sky-600">
            <Bot className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            No AI Agents yet
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-zinc-400 max-w-md mx-auto">
            Launch your first department specialist, connect your Google Drive folder, and test
            grounded replies in the Playground.
          </p>
          <Link
            href="/dashboard/create"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white"
          >
            <Plus className="h-4 w-4" />
            Create Your First AI Agent
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Active AI Agents ({agents.length})
            </h2>
            <Link
              href="/dashboard/agents"
              className="text-xs font-semibold text-sky-600 hover:underline"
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
