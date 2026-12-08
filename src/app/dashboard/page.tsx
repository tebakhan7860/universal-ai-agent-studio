import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Cpu,
  Database,
  FolderGit2,
  HardDrive,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { DashboardAgentGrid } from "@/components/DashboardAgentGrid";
import type { Agent, DatabaseConnection, ModelConnection } from "@/lib/types";

export const metadata = {
  title: "Dashboard — AgentStudio",
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const sp = await searchParams;
  const view = sp.view || "agents";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [
    { data: rawAgents },
    { data: rawModels },
    { data: rawDbs },
    { data: googleToken },
    { data: profile },
  ] = await Promise.all([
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
      .select("id, label, provider, model_name, api_key_last4, embedding_model, created_at")
      .eq("user_id", user!.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("database_connections")
      .select("id, label, db_type, vector_table_name, last_verified_at")
      .eq("user_id", user!.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("google_oauth_tokens")
      .select("google_email, updated_at")
      .eq("user_id", user!.id)
      .maybeSingle(),
    supabase
      .from("profiles")
      .select("full_name, email, company_name")
      .eq("id", user!.id)
      .maybeSingle(),
  ]);

  const agents = (rawAgents ?? []) as Agent[];
  const models = (rawModels ?? []) as ModelConnection[];
  const databases = (rawDbs ?? []) as DatabaseConnection[];
  const hasKey = models.length > 0;
  const hasDrive = Boolean(googleToken);
  const hasAgent = agents.length > 0;
  const showOnboardingStepper = !hasAgent || !hasKey || !hasDrive;

  // View: Drive Memory
  if (view === "drive") {
    return (
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 dark:border-white/10 pb-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Google Drive Memory</h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Manage your Google Drive OAuth connection and view indexed folders across agents.
            </p>
          </div>
          {!hasDrive ? (
            <a
              href="/api/google/auth?returnTo=/dashboard?view=drive"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white"
            >
              <HardDrive className="h-4 w-4" />
              Connect Google Drive
            </a>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              Connected as {googleToken?.google_email || "Google Account"}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {agents.length === 0 ? (
            <div className="md:col-span-2 rounded-xl border border-dashed border-zinc-300 dark:border-white/15 p-8 text-center text-sm text-zinc-500">
              Create an agent first, then attach specific Google Drive folders, Docs, or Sheets to
              it.
            </div>
          ) : (
            agents.map((agent) => (
              <div
                key={agent.id}
                className="rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-zinc-900/60 p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold">{agent.name}</h3>
                    <p className="text-xs text-zinc-500">{agent.department}</p>
                  </div>
                  <Link
                    href={`/dashboard/agent/${agent.id}?tab=memory`}
                    className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Manage Sources →
                  </Link>
                </div>
                {agent.memory_sources && agent.memory_sources.length > 0 ? (
                  <ul className="space-y-1.5 text-xs">
                    {agent.memory_sources.map((src) => (
                      <li
                        key={src.id}
                        className="flex items-center justify-between rounded-lg bg-zinc-50 dark:bg-[#18181B] px-3 py-2 border border-zinc-200 dark:border-white/5"
                      >
                        <span className="truncate">{src.drive_item_name}</span>
                        <span className="text-[11px] text-zinc-500 shrink-0">
                          {src.chunk_count} chunks · {src.sync_status}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-zinc-500">No Drive sources attached yet.</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // View: Model Keys & Vector Databases
  if (view === "keys") {
    return (
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 dark:border-white/10 pb-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">BYOM Model Keys &amp; Databases</h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              All API keys and PostgreSQL URIs are encrypted with AES-256-GCM at rest.
            </p>
          </div>
          <Link
            href="/dashboard/create"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white"
          >
            <Plus className="h-4 w-4" />
            Add Key in Agent Builder
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {models.length === 0 ? (
            <div className="md:col-span-2 rounded-xl border border-dashed border-zinc-300 dark:border-white/15 p-8 text-center text-sm text-zinc-500">
              No model keys saved yet. Create an agent to connect your free Gemini, Groq, or OpenAI
              key.
            </div>
          ) : (
            models.map((m) => (
              <div
                key={m.id}
                className="rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-zinc-900/60 p-5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">{m.label}</span>
                  <span className="rounded-md bg-indigo-500/10 px-2 py-0.5 text-[10px] font-mono uppercase text-indigo-600 dark:text-indigo-300">
                    {m.provider}
                  </span>
                </div>
                <p className="text-xs font-mono text-zinc-500">{m.model_name}</p>
                <p className="text-xs text-zinc-500">
                  Key ••••{m.api_key_last4 || "****"} · Embeddings: {m.embedding_model}
                </p>
              </div>
            ))
          )}
        </div>

        <div className="pt-4">
          <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Database className="h-4 w-4 text-emerald-500" />
            Vector Databases ({databases.length + 1})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.05] p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">Supabase Free Tier (pgvector)</span>
                <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-300">
                  Default Active
                </span>
              </div>
              <p className="mt-1 text-xs text-zinc-500">
                768-dim HNSW cosine index with strict per-user Row-Level Security.
              </p>
            </div>
            {databases.map((db) => (
              <div
                key={db.id}
                className="rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-zinc-900/60 p-4"
              >
                <span className="text-sm font-semibold">{db.label}</span>
                <p className="mt-1 text-xs font-mono text-zinc-500">
                  {db.db_type} · table: {db.vector_table_name}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // View: Settings
  if (view === "settings") {
    return (
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8 space-y-6">
        <div className="border-b border-zinc-200 dark:border-white/10 pb-6">
          <h1 className="text-2xl font-semibold tracking-tight">Workspace Settings</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Multi-tenant account isolation and security overview.
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-zinc-900/60 p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-xs text-zinc-500">Name</span>
              <p className="font-medium">{profile?.full_name || "—"}</p>
            </div>
            <div>
              <span className="text-xs text-zinc-500">Email</span>
              <p className="font-medium">{profile?.email || user?.email}</p>
            </div>
            <div>
              <span className="text-xs text-zinc-500">Company / Team</span>
              <p className="font-medium">{profile?.company_name || "Personal Workspace"}</p>
            </div>
            <div>
              <span className="text-xs text-zinc-500">Security</span>
              <p className="font-medium text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4" />
                RLS + AES-256-GCM Active
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default View: Command Center (My Agents)
  const totalSources = agents.reduce((sum, a) => sum + (a.memory_sources?.length ?? 0), 0);
  const totalChunks = agents.reduce(
    (sum, a) =>
      sum + (a.memory_sources?.reduce((s, src) => s + (src.chunk_count || 0), 0) ?? 0),
    0
  );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 dark:border-white/10 pb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Command Center</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Deploy, tune, and monitor your department AI specialists.
          </p>
        </div>

        <Link
          href="/dashboard/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-400 hover:to-violet-500 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_0_24px_rgba(99,102,241,0.3)] transition"
        >
          <Plus className="h-4 w-4" />
          Create Your First AI Agent
        </Link>
      </div>

      {/* First-Time Onboarding Stepper (when 0 agents or missing keys/Drive) */}
      {showOnboardingStepper && (
        <div className="rounded-2xl border border-indigo-500/25 bg-white dark:bg-[#111113] p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold">Workspace Setup Checklist</h2>
            <span className="text-xs text-zinc-500">
              {[hasKey, hasDrive, hasAgent].filter(Boolean).length}/3 completed
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              {
                num: "1",
                title: "Add Free LLM Key",
                done: hasKey,
                desc: "Connect Gemini, Groq, or OpenAI API key.",
                href: "/dashboard/create",
                cta: hasKey ? "Connected" : "Add Key",
                external: false,
              },
              {
                num: "2",
                title: "Connect Google Drive",
                done: hasDrive,
                desc: "Authorize read-only access for RAG memory.",
                href: "/api/google/auth?returnTo=/dashboard",
                cta: hasDrive ? "Connected" : "Connect Drive",
                external: true,
              },
              {
                num: "3",
                title: "Launch Agent",
                done: hasAgent,
                desc: "Pick a department template & test live.",
                href: "/dashboard/create",
                cta: hasAgent ? "Launched" : "Create Agent",
                external: false,
              },
            ].map((step) => (
              <div
                key={step.num}
                className="rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold ${
                          step.done
                            ? "bg-emerald-500 text-white"
                            : "bg-indigo-500/15 text-indigo-600 dark:text-indigo-300"
                        }`}
                      >
                        {step.done ? "✓" : step.num}
                      </span>
                      <span className="text-xs font-semibold">{step.title}</span>
                    </div>
                    <p className="mt-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                      {step.desc}
                    </p>
                  </div>
                </div>

                {!step.done &&
                  (step.external ? (
                    <a
                      href={step.href}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      {step.cta}
                      <ArrowRight className="h-3 w-3" />
                    </a>
                  ) : (
                    <Link
                      href={step.href}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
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

      {/* Metrics Strip */}
      {agents.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            { label: "Live Agents", value: agents.length, icon: Bot },
            { label: "Model Keys", value: models.length, icon: Cpu },
            { label: "Drive Sources", value: totalSources, icon: FolderGit2 },
            { label: "Vector Chunks", value: totalChunks, icon: Database },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-zinc-900/60 px-4 py-3.5 flex items-center justify-between"
              >
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-zinc-500">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-xl font-semibold">{stat.value}</p>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-100 dark:bg-white/[0.05] text-zinc-500 dark:text-zinc-400">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Agent Cards Grid or Focused Empty State */}
      {agents.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111113] p-10 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/15 border border-indigo-500/25 text-indigo-500">
            <Bot className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-semibold">No AI Agents yet</h2>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400 max-w-md mx-auto">
            Launch your first department specialist using our 3-step builder, connect your Google
            Drive folder, and test grounded replies in the playground.
          </p>
          <Link
            href="/dashboard/create"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white"
          >
            <Plus className="h-4 w-4" />
            Create Your First AI Agent
          </Link>
        </div>
      ) : (
        <DashboardAgentGrid initialAgents={agents} />
      )}
    </div>
  );
}
