import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Cpu,
  Database,
  FolderGit2,
  HeartHandshake,
  MessageSquareText,
  Plus,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getDepartmentTemplate } from "@/lib/departments";
import { formatRelativeTime } from "@/lib/utils";
import type { Agent } from "@/lib/types";

export const metadata = {
  title: "Dashboard — AgentStudio",
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: rawAgents } = await supabase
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
    .order("created_at", { ascending: false });

  const agents = (rawAgents ?? []) as Agent[];

  // Clean focused onboarding experience for brand-new workspaces
  if (agents.length === 0) {
    return (
      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 py-16 sm:py-24">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.16),transparent_65%)]"
        />

        <div className="relative rounded-3xl border border-white/10 bg-[#111114] p-8 sm:p-12 text-center shadow-2xl">
          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 border border-indigo-500/30 text-indigo-300">
            <Sparkles className="h-7 w-7" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            Welcome to your AI Agent Studio
          </h1>
          <p className="mt-3 text-sm sm:text-base text-zinc-400 max-w-xl mx-auto leading-relaxed">
            You haven&apos;t created any agents yet. Build your first department specialist, connect
            a Google Drive folder, Doc, or Sheet as its verified memory, and test live streaming
            responses in minutes.
          </p>

          <div className="mt-8">
            <Link
              href="/dashboard/create"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_0_32px_rgba(99,102,241,0.4)] transition"
            >
              <Plus className="h-4 w-4" />
              Create Your First AI Agent
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
            {[
              {
                step: "01",
                icon: Bot,
                title: "Pick a Department",
                desc: "Start with Sales, CX Support, HR, Operations, Finance, Legal, Marketing, or Custom.",
              },
              {
                step: "02",
                icon: Cpu,
                title: "Bring Model & Vector DB",
                desc: "Use Gemini or Groq Free Tier with AES-256 encrypted keys and Supabase pgvector (or BYOD).",
              },
              {
                step: "03",
                icon: FolderGit2,
                title: "Connect Google Drive",
                desc: "Sync folders, Docs, and Sheets so every reply is grounded with transparent citations.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-2xl border border-white/[0.07] bg-[#0b0b0e] p-4"
                >
                  <div className="flex items-center justify-between mb-3">
                    <Icon className="h-4 w-4 text-indigo-400" />
                    <span className="text-[11px] font-mono text-zinc-600">{item.step}</span>
                  </div>
                  <h3 className="text-sm font-medium text-white">{item.title}</h3>
                  <p className="mt-1 text-xs text-zinc-400 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Group agents by department
  const grouped = agents.reduce<Record<string, Agent[]>>((acc, agent) => {
    const dept = agent.department || "Custom";
    if (!acc[dept]) acc[dept] = [];
    acc[dept].push(agent);
    return acc;
  }, {});

  const totalSources = agents.reduce((sum, a) => sum + (a.memory_sources?.length ?? 0), 0);
  const totalChunks = agents.reduce(
    (sum, a) =>
      sum + (a.memory_sources?.reduce((s, src) => s + (src.chunk_count || 0), 0) ?? 0),
    0
  );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-white/[0.07]">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Your AI Agents</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Department-organized specialists grounded in your connected Google Drive memory.
          </p>
        </div>

        <Link
          href="/dashboard/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 px-4 py-2.5 text-sm font-medium text-white shadow-[0_0_24px_rgba(99,102,241,0.3)] transition"
        >
          <Plus className="h-4 w-4" />
          Create AI Agent
        </Link>
      </div>

      {/* Metrics Strip */}
      <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        {[
          { label: "Active Agents", value: agents.length, icon: Bot },
          { label: "Departments", value: Object.keys(grouped).length, icon: SlidersHorizontal },
          { label: "Drive Sources", value: totalSources, icon: FolderGit2 },
          { label: "Indexed Chunks", value: totalChunks, icon: Database },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-xl border border-white/[0.08] bg-[#111114] px-4 py-3.5 flex items-center justify-between"
            >
              <div>
                <p className="text-[11px] uppercase tracking-wider text-zinc-500">{stat.label}</p>
                <p className="mt-1 text-xl font-semibold text-white">{stat.value}</p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.04] border border-white/[0.07] text-zinc-400">
                <Icon className="h-4 w-4" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Department-Organized Agent Sections */}
      <div className="mt-10 space-y-10">
        {Object.entries(grouped).map(([department, deptAgents]) => {
          const tpl = getDepartmentTemplate(department);
          return (
            <section key={department}>
              <div className="flex items-center gap-3 mb-4">
                <span
                  className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-medium ${tpl.badgeClass}`}
                >
                  {department}
                </span>
                <span className="text-xs text-zinc-500">
                  {deptAgents.length} {deptAgents.length === 1 ? "specialist" : "specialists"}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {deptAgents.map((agent) => {
                  const sourceCount = agent.memory_sources?.length ?? 0;
                  const chunkCount =
                    agent.memory_sources?.reduce((s, m) => s + (m.chunk_count || 0), 0) ?? 0;
                  const syncedCount =
                    agent.memory_sources?.filter((m) => m.sync_status === "synced").length ?? 0;

                  return (
                    <div
                      key={agent.id}
                      className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111114] p-5 hover:border-white/15 transition"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h2 className="text-base font-semibold text-white">{agent.name}</h2>
                            <p className="mt-1 text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                              {agent.role_summary || agent.system_instructions}
                            </p>
                          </div>
                          <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                            Active
                          </span>
                        </div>

                        {/* Metadata badges */}
                        <div className="mt-4 space-y-2 text-xs">
                          <div className="flex items-center justify-between rounded-lg bg-[#0b0b0e] border border-white/[0.06] px-3 py-2">
                            <span className="inline-flex items-center gap-1.5 text-zinc-400">
                              <Cpu className="h-3.5 w-3.5 text-indigo-400" />
                              Model
                            </span>
                            <span className="font-mono text-[11px] text-zinc-200 truncate max-w-[165px]">
                              {agent.model_connection
                                ? `${agent.model_connection.provider} · ${agent.model_connection.model_name}`
                                : "Not connected"}
                            </span>
                          </div>

                          <div className="flex items-center justify-between rounded-lg bg-[#0b0b0e] border border-white/[0.06] px-3 py-2">
                            <span className="inline-flex items-center gap-1.5 text-zinc-400">
                              <FolderGit2 className="h-3.5 w-3.5 text-emerald-400" />
                              Drive Memory
                            </span>
                            <span className="text-[11px] text-zinc-200">
                              {sourceCount === 0
                                ? "No folders linked"
                                : `${syncedCount}/${sourceCount} synced · ${chunkCount} chunks`}
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-[11px] text-zinc-500 pt-1 px-1">
                            <span className="inline-flex items-center gap-1">
                              <HeartHandshake className="h-3 w-3 text-violet-400" />
                              Warmth {agent.tone_warmth}% · Politeness {agent.tone_politeness}%
                            </span>
                            <span>Updated {formatRelativeTime(agent.updated_at)}</span>
                          </div>
                        </div>
                      </div>

                      {/* Quick Actions */}
                      <div className="mt-5 pt-4 border-t border-white/[0.07] flex items-center gap-2">
                        <Link
                          href={`/dashboard/agent/${agent.id}`}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 px-3 py-2 text-xs font-medium text-white transition"
                        >
                          <MessageSquareText className="h-3.5 w-3.5" />
                          Live Playground
                        </Link>
                        <Link
                          href={`/dashboard/agent/${agent.id}?tab=memory`}
                          className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] px-2.5 py-2 text-xs font-medium text-zinc-300 transition"
                          title="Manage Drive Memory"
                        >
                          <FolderGit2 className="h-3.5 w-3.5" />
                        </Link>
                        <Link
                          href={`/dashboard/agent/${agent.id}?tab=settings`}
                          className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] px-2.5 py-2 text-xs font-medium text-zinc-300 transition"
                          title="Edit Skills & Tone"
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
