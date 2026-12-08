import Link from "next/link";
import { Bot, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { DashboardAgentGrid } from "@/components/DashboardAgentGrid";
import type { Agent } from "@/lib/types";

export const metadata = {
  title: "AI Agents — AgentStudio",
};

export default async function AgentsDirectoryPage() {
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

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300 mb-2">
            3. AI Agents
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Department AI Agents
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
            Create, edit system prompts, and test your specialists in the Split-Screen Playground.
          </p>
        </div>

        <Link
          href="/dashboard/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF6B4A] via-[#F97316] to-[#A855F7] hover:opacity-95 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-orange-500/15 transition-all"
        >
          <Plus className="h-4 w-4" />
          New Agent
        </Link>
      </div>

      {agents.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113] p-10 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 border border-sky-200 text-sky-600">
            <Bot className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-semibold">No AI Agents created yet</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-zinc-400 max-w-md mx-auto">
            Launch your first Sales, Support, HR, or Marketing specialist in 3 simple steps.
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
        <DashboardAgentGrid initialAgents={agents} />
      )}
    </div>
  );
}
