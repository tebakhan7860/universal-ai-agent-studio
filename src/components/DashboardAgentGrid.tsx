"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bot,
  Cpu,
  FolderGit2,
  Loader2,
  MessageSquareText,
  Settings,
  Trash2,
} from "lucide-react";
import type { Agent } from "@/lib/types";
import { getDepartmentTemplate } from "@/lib/departments";
import { formatRelativeTime } from "@/lib/utils";
import { useToast } from "./ToastProvider";

interface DashboardAgentGridProps {
  initialAgents: Agent[];
}

export function DashboardAgentGrid({ initialAgents }: DashboardAgentGridProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [agents, setAgents] = useState<Agent[]>(initialAgents);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleDelete(agent: Agent) {
    if (!window.confirm(`Delete "${agent.name}" and all its indexed Drive chunks & chat history?`)) {
      return;
    }
    setDeletingId(agent.id);
    try {
      const res = await fetch(`/api/agents/${agent.id}`, { method: "DELETE" });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Could not delete agent.");
      }
      setAgents((prev) => prev.filter((a) => a.id !== agent.id));
      toast({
        type: "success",
        title: "Agent deleted",
        description: `"${agent.name}" has been removed from your workspace.`,
      });
      router.refresh();
    } catch (err) {
      toast({
        type: "error",
        title: "Delete failed",
        description: err instanceof Error ? err.message : "Could not delete agent.",
      });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {agents.map((agent) => {
        const tpl = getDepartmentTemplate(agent.department);
        const sourceCount = agent.memory_sources?.length ?? 0;
        const chunkCount =
          agent.memory_sources?.reduce((s, m) => s + (m.chunk_count || 0), 0) ?? 0;
        const providerLabel = agent.model_connection
          ? agent.model_connection.provider === "gemini"
            ? "Gemini"
            : agent.model_connection.provider === "groq"
            ? "Groq"
            : agent.model_connection.provider === "openai"
            ? "OpenAI"
            : "BYOM"
          : "No Model";

        return (
          <div
            key={agent.id}
            className="flex flex-col justify-between bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-white/10 hover:border-indigo-500/50 transition-all rounded-xl p-5 shadow-sm"
          >
            <div>
              {/* Top Row: Live dot + Department pill */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${tpl.badgeClass}`}
                >
                  {agent.department}
                </span>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-300">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                  Live
                </span>
              </div>

              {/* Agent Name & Description */}
              <div className="flex items-start gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500/15 to-violet-500/15 border border-indigo-500/25 text-indigo-600 dark:text-indigo-300">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-zinc-950 dark:text-white truncate">
                    {agent.name}
                  </h3>
                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                    {agent.role_summary || agent.system_instructions}
                  </p>
                </div>
              </div>

              {/* Model Chip & Synced Drive Count */}
              <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] px-2.5 py-1 font-medium text-zinc-700 dark:text-zinc-200">
                  <Cpu className="h-3 w-3 text-indigo-500" />
                  {providerLabel}
                  {agent.model_connection && (
                    <span className="text-zinc-400 font-mono">
                      · {agent.model_connection.model_name}
                    </span>
                  )}
                </span>

                <span className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] px-2.5 py-1 text-zinc-600 dark:text-zinc-300">
                  <FolderGit2 className="h-3 w-3 text-emerald-500" />
                  {sourceCount} {sourceCount === 1 ? "source" : "sources"} · {chunkCount} chunks
                </span>
              </div>
            </div>

            {/* Bottom Action Bar */}
            <div className="mt-5 pt-4 border-t border-zinc-200 dark:border-white/10 flex items-center justify-between gap-2">
              <Link
                href={`/dashboard/agent/${agent.id}`}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-400 hover:to-violet-500 px-3 py-2 text-xs font-semibold text-white transition"
              >
                <MessageSquareText className="h-3.5 w-3.5" />
                Open Playground
              </Link>

              <Link
                href={`/dashboard/agent/${agent.id}?tab=settings`}
                title="Agent Settings"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] hover:bg-zinc-100 dark:hover:bg-white/10 text-zinc-600 dark:text-zinc-300 transition"
              >
                <Settings className="h-3.5 w-3.5" />
              </Link>

              <button
                type="button"
                onClick={() => handleDelete(agent)}
                disabled={deletingId === agent.id}
                title="Delete Agent"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] hover:bg-rose-500/15 hover:text-rose-500 hover:border-rose-500/30 text-zinc-500 dark:text-zinc-400 transition cursor-pointer disabled:opacity-50"
              >
                {deletingId === agent.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            <div className="mt-2.5 text-[10px] text-zinc-400 text-right">
              Updated {formatRelativeTime(agent.updated_at)}
            </div>
          </div>
        );
      })}
    </div>
  );
}
