import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { AIBuilderStudio } from "@/components/AIBuilderStudio";
import type { Agent } from "@/lib/types";

export const metadata = {
  title: "AI Agent Builder — AI Agent Builder",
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#FFE4D6] dark:border-white/10 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF2F8] dark:bg-pink-500/10 border border-pink-200 dark:border-pink-500/30 px-2.5 py-0.5 text-[11px] font-bold text-pink-700 dark:text-pink-300 mb-2">
            2. AI Agent Builder
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-[#1E1B2E] dark:text-white">
            AI Agent Builder
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
            Select capability blocks, set tone &amp; guardrails, and Merge into a smart AI helper.
          </p>
        </div>

        <Link
          href="/dashboard/create"
          prefetch={true}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-gradient hover:opacity-95 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-orange-500/15 transition-all"
        >
          <Plus className="h-4 w-4" />
          Merge &amp; Create Helper
        </Link>
      </div>

      <AIBuilderStudio initialAgents={agents} />
    </div>
  );
}
