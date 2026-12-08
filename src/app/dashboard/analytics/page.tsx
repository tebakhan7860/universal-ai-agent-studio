import Link from "next/link";
import {
  Activity,
  BarChart3,
  Bot,
  Cpu,
  FileText,
  MessageSquareText,
  Plus,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Agent, Citation } from "@/lib/types";

export const metadata = {
  title: "Reports & Analytics — AgentStudio",
};

export default async function AnalyticsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: rawAgents }, { data: rawMessages }] = await Promise.all([
    supabase
      .from("agents")
      .select(
        `
        id, name, department, status,
        model_connection:model_connections(provider, model_name),
        memory_sources(id, drive_item_name, chunk_count, sync_status)
      `
      )
      .eq("user_id", user!.id),
    supabase
      .from("chat_messages")
      .select("id, agent_id, role, citations, model_used, created_at")
      .eq("user_id", user!.id)
      .order("created_at", { ascending: false })
      .limit(500),
  ]);

  const agents = (rawAgents ?? []) as unknown as Agent[];
  const messages = (rawMessages ?? []) as Array<{
    id: string;
    agent_id: string;
    role: string;
    citations: Citation[] | null;
    model_used: string | null;
    created_at: string;
  }>;

  const totalMessages = messages.length;
  const activeSessions = new Set(messages.map((m) => m.agent_id)).size;

  // Agent usage breakdown
  const agentCounts = new Map<string, number>();
  for (const m of messages) {
    agentCounts.set(m.agent_id, (agentCounts.get(m.agent_id) ?? 0) + 1);
  }
  const topAgents = agents
    .map((a) => ({
      id: a.id,
      name: a.name,
      department: a.department,
      count: agentCounts.get(a.id) ?? 0,
    }))
    .sort((a, b) => b.count - a.count);

  // Most-cited Knowledge Base documents
  const docCitations = new Map<string, number>();
  for (const m of messages) {
    if (Array.isArray(m.citations)) {
      for (const c of m.citations) {
        if (c.sourceFileName) {
          docCitations.set(c.sourceFileName, (docCitations.get(c.sourceFileName) ?? 0) + 1);
        }
      }
    }
  }
  const topCitedDocs = Array.from(docCitations.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  // LLM Provider breakdown
  const providerCounts = new Map<string, number>();
  for (const a of agents) {
    const provider = a.model_connection?.provider || "unassigned";
    providerCounts.set(provider, (providerCounts.get(provider) ?? 0) + 1);
  }
  const providerEntries = Array.from(providerCounts.entries());

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="border-b border-slate-200 dark:border-white/10 pb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300 mb-2">
          6. Reports &amp; Analytics
        </span>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
          Workspace Reports &amp; RAG Analytics
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
          Real-time usage metrics across your AI agents, cited Drive documents, and connected LLMs.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Messages", value: totalMessages, icon: MessageSquareText },
          { label: "Active Agent Sessions", value: activeSessions, icon: Activity },
          { label: "Deployed Agents", value: agents.length, icon: Bot },
          { label: "Cited Docs Tracked", value: topCitedDocs.length, icon: FileText },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113] p-5 shadow-[0_4px_20px_-4px_rgba(14,165,233,0.06)]"
            >
              <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-slate-500">
                <span>{kpi.label}</span>
                <Icon className="h-4 w-4 text-sky-600" />
              </div>
              <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
                {kpi.value}
              </p>
            </div>
          );
        })}
      </div>

      {agents.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-white/15 bg-white dark:bg-[#111113] p-10 text-center space-y-3">
          <BarChart3 className="h-8 w-8 text-sky-600 mx-auto" />
          <p className="text-sm font-medium">No analytics data yet</p>
          <p className="text-xs text-slate-500">
            Create an agent and start chatting in the Playground to see live RAG analytics.
          </p>
          <Link
            href="/dashboard/create"
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Create Your First Agent
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Most-Used AI Agents */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113] p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <Bot className="h-4 w-4 text-sky-600" />
              Most-Used AI Agents
            </h2>
            <div className="space-y-3">
              {topAgents.map((item) => {
                const maxCount = Math.max(...topAgents.map((x) => x.count), 1);
                const pct = Math.round((item.count / maxCount) * 100);
                return (
                  <div key={item.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <Link
                        href={`/dashboard/agent/${item.id}`}
                        className="font-medium hover:text-sky-600 truncate"
                      >
                        {item.name}
                      </Link>
                      <span className="font-mono text-slate-500">{item.count} msgs</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-sky-500"
                        style={{ width: `${Math.max(pct, item.count > 0 ? 8 : 0)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Most-Cited Knowledge Base Docs */}
          <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113] p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <FileText className="h-4 w-4 text-sky-600" />
              Most-Cited Knowledge Docs
            </h2>
            {topCitedDocs.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                No RAG citations recorded yet. Chat with a Drive-connected agent to track document
                hits.
              </p>
            ) : (
              <div className="space-y-2.5">
                {topCitedDocs.map(([docName, count]) => (
                  <div
                    key={docName}
                    className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-white/10 bg-[#FAFBFD] dark:bg-[#18181B] px-3 py-2 text-xs"
                  >
                    <span className="truncate font-medium">📄 {docName}</span>
                    <span className="rounded-full bg-sky-50 dark:bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-700 dark:text-sky-300 shrink-0">
                      {count} hits
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* LLM Provider Breakdown */}
          <div className="lg:col-span-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113] p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <Cpu className="h-4 w-4 text-sky-600" />
              LLM Providers
            </h2>
            <div className="space-y-2.5">
              {providerEntries.map(([prov, count]) => (
                <div
                  key={prov}
                  className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-white/10 bg-[#FAFBFD] dark:bg-[#18181B] px-3 py-2.5 text-xs"
                >
                  <span className="font-mono uppercase font-semibold">{prov}</span>
                  <span className="text-slate-500">{count} agent(s)</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
