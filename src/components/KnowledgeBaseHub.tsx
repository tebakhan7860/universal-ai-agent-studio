"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Database,
  ExternalLink,
  File,
  FileSpreadsheet,
  FileText,
  Folder,
  FolderGit2,
  HardDrive,
  Plus,
  RefreshCw,
} from "lucide-react";
import type { Agent, MemorySource } from "@/lib/types";
import { formatRelativeTime, cn } from "@/lib/utils";
import { useToast } from "./ToastProvider";

interface KnowledgeBaseHubProps {
  googleConnected: boolean;
  googleEmail: string | null;
  initialAgents: Agent[];
}

export function KnowledgeBaseHub({
  googleConnected,
  googleEmail,
  initialAgents,
}: KnowledgeBaseHubProps) {
  const { toast } = useToast();
  const [agents, setAgents] = useState<Agent[]>(initialAgents);
  const [syncingAgentId, setSyncingAgentId] = useState<string | null>(null);

  const allSources: Array<MemorySource & { agentName: string; department: string }> =
    agents.flatMap((a) =>
      (a.memory_sources ?? []).map((src) => ({
        ...src,
        agentName: a.name,
        department: a.department,
      }))
    );

  const totalChunks = allSources.reduce((s, x) => s + (x.chunk_count || 0), 0);
  const totalFiles = allSources.reduce((s, x) => s + (x.file_count || 0), 0);

  async function handleSyncAgent(agentId: string) {
    setSyncingAgentId(agentId);
    try {
      const res = await fetch(`/api/agents/${agentId}/memory/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sync failed");

      setAgents((prev) =>
        prev.map((a) =>
          a.id === agentId ? { ...a, memory_sources: data.sources ?? a.memory_sources } : a
        )
      );
      toast({
        type: "success",
        title: "Knowledge Base synced",
        description: "Google Drive documents re-chunked and indexed into pgvector.",
      });
    } catch (err) {
      toast({
        type: "error",
        title: "Sync failed",
        description: err instanceof Error ? err.message : "Could not sync Drive memory.",
      });
    } finally {
      setSyncingAgentId(null);
    }
  }

  function renderIcon(type: string) {
    if (type === "folder") return <Folder className="h-4 w-4 text-amber-500 shrink-0" />;
    if (type === "spreadsheet")
      return <FileSpreadsheet className="h-4 w-4 text-emerald-500 shrink-0" />;
    if (type === "document") return <FileText className="h-4 w-4 text-sky-600 shrink-0" />;
    return <File className="h-4 w-4 text-slate-400 shrink-0" />;
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300 mb-2">
            2. Knowledge Base (RAG Memory Hub)
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Google Drive Knowledge Base
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
            View connected Google Drive folders, vector chunk counts, and trigger manual re-syncs.
          </p>
        </div>

        {!googleConnected ? (
          <a
            href="/api/google/auth?returnTo=/dashboard/knowledge-base"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FF6B4A] via-[#F97316] to-[#A855F7] hover:opacity-95 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-orange-500/15 transition-all"
          >
            <HardDrive className="h-4 w-4" />
            Connect Google Drive
          </a>
        ) : (
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            Connected: {googleEmail || "Google Drive OAuth"}
          </span>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Drive Sources", value: allSources.length, icon: FolderGit2 },
          { label: "Extracted Files", value: totalFiles, icon: FileText },
          { label: "pgvector Chunks", value: totalChunks, icon: Database },
          {
            label: "Supported Formats",
            value: "Docs, Sheets, PDF, TXT",
            icon: CheckCircle2,
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113] p-4 shadow-[0_4px_20px_-4px_rgba(14,165,233,0.06)]"
            >
              <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-slate-500">
                <span>{card.label}</span>
                <Icon className="h-4 w-4 text-sky-600" />
              </div>
              <p className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Synced Sources by Agent */}
      {agents.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-white/15 bg-white dark:bg-[#111113] p-10 text-center space-y-3">
          <p className="text-sm font-medium text-slate-700 dark:text-zinc-300">
            Create an AI Agent first to attach Google Drive folders, Docs, or Sheets.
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {agents.map((agent) => {
            const sources = agent.memory_sources ?? [];
            const isSyncing = syncingAgentId === agent.id;
            return (
              <div
                key={agent.id}
                className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113] p-5 shadow-[0_4px_20px_-4px_rgba(14,165,233,0.06)] space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {agent.name}
                    </h2>
                    <span className="inline-block mt-1 rounded-full bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/30 px-2 py-0.5 text-[10px] font-medium text-sky-700 dark:text-sky-300">
                      {agent.department}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {sources.length > 0 && googleConnected && (
                      <button
                        type="button"
                        disabled={isSyncing}
                        onClick={() => handleSyncAgent(agent.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 px-2.5 py-1.5 text-[11px] font-semibold text-sky-700 transition cursor-pointer disabled:opacity-50"
                      >
                        <RefreshCw className={cn("h-3 w-3", isSyncing && "animate-spin")} />
                        {isSyncing ? "Syncing..." : "Re-sync"}
                      </button>
                    )}
                    <Link
                      href={`/dashboard/agent/${agent.id}?tab=memory`}
                      className="rounded-lg bg-sky-600 hover:bg-sky-500 px-2.5 py-1.5 text-[11px] font-semibold text-white transition"
                    >
                      Attach Files
                    </Link>
                  </div>
                </div>

                {sources.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    No Google Drive folders or files attached to this agent yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {sources.map((src) => (
                      <div
                        key={src.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-white/10 bg-[#FAFBFD] dark:bg-[#18181B] px-3 py-2 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {renderIcon(src.drive_item_type)}
                          <span className="font-medium truncate text-slate-800 dark:text-zinc-200">
                            {src.drive_item_name}
                          </span>
                          {src.web_view_link && (
                            <a
                              href={src.web_view_link}
                              target="_blank"
                              rel="noreferrer"
                              className="text-slate-400 hover:text-sky-600"
                            >
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-500 shrink-0">
                          {src.chunk_count} chunks · {formatRelativeTime(src.last_synced_at)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
