"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Database,
  ExternalLink,
  Eye,
  File,
  FileSpreadsheet,
  FileText,
  Folder,
  FolderGit2,
  Lightbulb,
  Plus,
  RefreshCw,
  Search,
} from "lucide-react";
import type { Agent, MemorySource } from "@/lib/types";
import { formatRelativeTime, cn } from "@/lib/utils";
import { useToast } from "./ToastProvider";
import { GoogleDriveIcon } from "./BrandIcons";

interface KnowledgeBaseHubProps {
  googleConnected: boolean;
  googleEmail: string | null;
  initialAgents: Agent[];
}

type KBTab = "folders" | "sync" | "preview";

export function KnowledgeBaseHub({
  googleConnected,
  googleEmail,
  initialAgents,
}: KnowledgeBaseHubProps) {
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const sectionParam = searchParams.get("section");
  const [agents, setAgents] = useState<Agent[]>(initialAgents);
  const [syncingAgentId, setSyncingAgentId] = useState<string | null>(null);
  const [localTab, setLocalTab] = useState<KBTab>("folders");
  const activeTab: KBTab =
    sectionParam === "search"
      ? "preview"
      : sectionParam === "sync"
      ? "sync"
      : sectionParam === "folders" || sectionParam === "idea"
      ? "folders"
      : localTab;
  const setActiveTab = setLocalTab;
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSourceId, setSelectedSourceId] = useState<string | null>(null);
  const [clientIdea, setClientIdea] = useState("");

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = window.localStorage.getItem("ai_builder_client_idea");
        if (saved) setClientIdea(saved);
      } catch {
        // ignore storage errors
      }
    });
  }, []);

  function updateClientIdea(val: string) {
    setClientIdea(val);
    try {
      window.localStorage.setItem("ai_builder_client_idea", val);
    } catch {
      // ignore
    }
  }

  const allSources: Array<MemorySource & { agentName: string; department: string }> =
    agents.flatMap((a) =>
      (a.memory_sources ?? []).map((src) => ({
        ...src,
        agentName: a.name,
        department: a.department,
      }))
    );

  const filteredSources = allSources.filter((src) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      src.drive_item_name.toLowerCase().includes(q) ||
      src.agentName.toLowerCase().includes(q) ||
      src.department.toLowerCase().includes(q)
    );
  });

  const selectedSource =
    filteredSources.find((s) => s.id === selectedSourceId) ?? filteredSources[0] ?? null;

  const totalFiles = allSources.reduce((s, x) => s + (x.file_count || 0), 0);
  const totalSections = allSources.reduce((s, x) => s + (x.chunk_count || 0), 0);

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
        description: "Your Google Drive files are updated and ready.",
      });
    } catch (err) {
      toast({
        type: "error",
        title: "Sync failed",
        description: err instanceof Error ? err.message : "Could not sync Drive files.",
      });
    } finally {
      setSyncingAgentId(null);
    }
  }

  function renderIcon(type: string) {
    if (type === "folder") return <Folder className="h-4 w-4 text-orange-500 shrink-0" />;
    if (type === "spreadsheet")
      return <FileSpreadsheet className="h-4 w-4 text-emerald-500 shrink-0" />;
    if (type === "document") return <FileText className="h-4 w-4 text-pink-500 shrink-0" />;
    return <File className="h-4 w-4 text-violet-500 shrink-0" />;
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#FFE4D6] dark:border-white/10 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF7ED] dark:bg-orange-500/10 border border-[#FFE4D6] dark:border-orange-500/30 px-2.5 py-0.5 text-[11px] font-bold text-orange-700 dark:text-orange-300 mb-2">
            Knowledge Base
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-[#1E1B2E] dark:text-white">
            Client Idea &amp; Knowledge Base
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
            Describe your goal first, then organize client folders, Docs, PDFs, and Sheets.
          </p>
        </div>

        {!googleConnected ? (
          <a
            href="/api/google/auth?returnTo=/dashboard/knowledge-base"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-gradient hover:opacity-95 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-orange-500/15 transition-all"
          >
            <GoogleDriveIcon className="h-4 w-4" />
            Connect Google Drive
          </a>
        ) : (
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            Connected: {googleEmail || "Google Drive"}
          </span>
        )}
      </div>

      {/* Window 5: Client Idea & Requirement Box */}
      <div className="rounded-3xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#111113] p-6 shadow-[0_10px_32px_-14px_rgba(249,115,22,0.12)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF7ED] border border-[#FFE4D6] text-orange-600">
              <Lightbulb className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#1E1B2E] dark:text-white">
                Client Idea &amp; Requirement
              </h2>
              <p className="text-xs text-slate-500">
                Tell us what you want your AI helper to handle—we&apos;ll auto-suggest the best setup next.
              </p>
            </div>
          </div>
          <Link
            href={`/dashboard/agents${clientIdea.trim() ? `?idea=${encodeURIComponent(clientIdea.trim())}` : ""}`}
            prefetch={true}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-gradient hover:opacity-95 px-4 py-2 text-xs font-semibold text-white shadow-sm shrink-0"
          >
            Next: AI Agent Builder
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <textarea
          rows={2}
          value={clientIdea}
          onChange={(e) => updateClientIdea(e.target.value)}
          placeholder="Example: Answer customer support questions from our onboarding PDFs and capture leads for demos..."
          className="w-full rounded-2xl border border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#0c0c0f] px-4 py-3 text-xs text-[#1E1B2E] dark:text-white focus:border-orange-400 focus:outline-none"
        />

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-slate-500">Quick ideas:</span>
          {[
            "Answer customer support questions from our Docs & PDFs",
            "Help sales leads with pricing & product comparisons",
            "Guide new employees through HR & onboarding policies",
          ].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => updateClientIdea(preset)}
              className="rounded-full border border-[#FFE4D6] bg-[#FFFBF9] hover:bg-orange-50 px-3 py-1 text-[11px] font-medium text-slate-700 transition-colors cursor-pointer"
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      {/* Supported Formats & Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#111113] p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-orange-600">
            Linked Folders
          </p>
          <p className="mt-1.5 text-2xl font-bold text-[#1E1B2E] dark:text-white">
            {allSources.length}
          </p>
        </div>
        <div className="rounded-2xl border border-pink-200 dark:border-white/10 bg-white dark:bg-[#111113] p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-pink-600">
            Synced Files
          </p>
          <p className="mt-1.5 text-2xl font-bold text-[#1E1B2E] dark:text-white">{totalFiles}</p>
        </div>
        <div className="rounded-2xl border border-[#F3E8FF] dark:border-white/10 bg-white dark:bg-[#111113] p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-violet-600">
            Readable Sections
          </p>
          <p className="mt-1.5 text-2xl font-bold text-[#1E1B2E] dark:text-white">
            {totalSections}
          </p>
        </div>
        <div className="rounded-2xl border border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#111113] p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
            Supported Formats
          </p>
          <div className="flex flex-wrap gap-1.5">
            {["Docs", "PDFs", "Sheets", "Slides"].map((fmt) => (
              <span
                key={fmt}
                className="rounded-full bg-white border border-[#FFE4D6] px-2 py-0.5 text-[10px] font-semibold text-[#1E1B2E]"
              >
                {fmt}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Sub-Views Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "folders" as const, label: "Folders & Files", icon: Folder },
            { id: "sync" as const, label: "Sync Status", icon: RefreshCw },
            { id: "preview" as const, label: "Search & Preview", icon: Eye },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer",
                  active
                    ? "border-transparent bg-brand-gradient text-white shadow-sm"
                    : "border-[#FFE4D6] bg-white text-slate-700 hover:bg-orange-50"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search folders or helpers..."
            className="w-full rounded-xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#111113] pl-8 pr-3 py-2 text-xs text-[#1E1B2E] dark:text-white focus:border-orange-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Sub-view Content */}
      {allSources.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#FFE4D6] dark:border-white/15 bg-white dark:bg-[#111113] p-10 text-center space-y-3">
          <Database className="h-8 w-8 text-orange-500 mx-auto" />
          <p className="text-sm font-bold text-[#1E1B2E] dark:text-white">
            No folders linked yet
          </p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Create an AI helper or open an existing one to attach your Google Drive folders and
            documents.
          </p>
          <Link
            href="/dashboard/create"
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-gradient hover:opacity-95 px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Attach Files to a Helper
          </Link>
        </div>
      ) : activeTab === "preview" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 rounded-3xl border border-[#FFE4D6] bg-white p-4 space-y-2">
            <p className="text-xs font-bold text-slate-500 px-2 pb-1">
              Matching Sources ({filteredSources.length})
            </p>
            {filteredSources.map((src) => (
              <button
                key={src.id}
                type="button"
                onClick={() => setSelectedSourceId(src.id)}
                className={cn(
                  "w-full flex items-center justify-between gap-2 rounded-2xl border p-3 text-left transition-colors cursor-pointer",
                  selectedSource?.id === src.id
                    ? "border-orange-300 bg-[#FFF7ED]"
                    : "border-[#FFE4D6]/60 bg-[#FFFBF9] hover:bg-orange-50/40"
                )}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {renderIcon(src.drive_item_type)}
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#1E1B2E] truncate">{src.drive_item_name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{src.agentName}</p>
                  </div>
                </div>
                <span className="text-[10px] font-semibold text-orange-600 shrink-0">Preview</span>
              </button>
            ))}
          </div>

          <div className="lg:col-span-7 rounded-3xl border border-[#F3E8FF] bg-white p-6 space-y-4">
            {selectedSource ? (
              <>
                <div className="flex items-center justify-between gap-3 border-b border-[#FFE4D6] pb-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-[#FFF7ED] border border-[#FFE4D6] flex items-center justify-center">
                      {renderIcon(selectedSource.drive_item_type)}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#1E1B2E]">
                        {selectedSource.drive_item_name}
                      </h3>
                      <p className="text-xs text-slate-500">
                        Used by {selectedSource.agentName} · {selectedSource.department}
                      </p>
                    </div>
                  </div>
                  <Link
                    href={`/dashboard/agent/${selectedSource.agent_id}`}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#FFE4D6] bg-[#FFFBF9] px-3 py-1.5 text-xs font-semibold text-orange-700 hover:bg-orange-50"
                  >
                    Open Helper
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-2xl bg-[#FFFBF9] border border-[#FFE4D6] p-3">
                    <p className="text-[10px] font-bold uppercase text-slate-500">Files</p>
                    <p className="text-base font-bold text-[#1E1B2E] mt-0.5">
                      {selectedSource.file_count}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#FFFBF9] border border-[#FFE4D6] p-3">
                    <p className="text-[10px] font-bold uppercase text-slate-500">Sections</p>
                    <p className="text-base font-bold text-[#1E1B2E] mt-0.5">
                      {selectedSource.chunk_count}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#FFFBF9] border border-[#FFE4D6] p-3">
                    <p className="text-[10px] font-bold uppercase text-slate-500">Status</p>
                    <p className="text-xs font-bold text-emerald-600 mt-1 capitalize">
                      {selectedSource.sync_status}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  Last synced{" "}
                  {selectedSource.last_synced_at
                    ? formatRelativeTime(selectedSource.last_synced_at)
                    : "recently"}
                  . Your AI helper automatically reads updates from this source whenever you click
                  Re-sync.
                </p>
              </>
            ) : (
              <p className="text-xs text-slate-500">Select a folder or file to preview.</p>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {agents
            .filter((a) => (a.memory_sources?.length ?? 0) > 0)
            .map((agent) => {
              const sources = (agent.memory_sources ?? []).filter((s) =>
                searchQuery.trim()
                  ? s.drive_item_name.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
                    agent.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
                  : true
              );
              if (sources.length === 0) return null;

              return (
                <div
                  key={agent.id}
                  className="rounded-3xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#111113] p-5 shadow-xs space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF7ED] border border-[#FFE4D6] text-orange-600">
                        <FolderGit2 className="h-4 w-4" />
                      </div>
                      <div>
                        <h2 className="text-sm font-bold text-[#1E1B2E] dark:text-white">
                          {agent.name}
                        </h2>
                        <p className="text-xs text-slate-500">
                          {agent.department} · {sources.length} folder/file source(s)
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSyncAgent(agent.id)}
                        disabled={syncingAgentId === agent.id || !googleConnected}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#FFE4D6] bg-[#FFFBF9] hover:bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700 disabled:opacity-50 cursor-pointer"
                      >
                        <RefreshCw
                          className={cn(
                            "h-3.5 w-3.5",
                            syncingAgentId === agent.id && "animate-spin"
                          )}
                        />
                        {syncingAgentId === agent.id ? "Syncing..." : "Re-sync Now"}
                      </button>

                      <Link
                        href={`/dashboard/agent/${agent.id}`}
                        className="inline-flex items-center gap-1 rounded-xl bg-brand-gradient hover:opacity-95 px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Open Helper
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {sources.map((src) => (
                      <div
                        key={src.id}
                        className="rounded-2xl border border-[#FFE4D6]/80 dark:border-white/10 bg-[#FFFBF9] dark:bg-[#18181B] p-3.5 flex items-start justify-between gap-2"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          {renderIcon(src.drive_item_type)}
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#1E1B2E] dark:text-white truncate">
                              {src.drive_item_name}
                            </p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {src.file_count} files · {src.chunk_count} sections
                            </p>
                            {src.last_synced_at && (
                              <p className="text-[10px] text-slate-400 mt-0.5">
                                Synced {formatRelativeTime(src.last_synced_at)}
                              </p>
                            )}
                          </div>
                        </div>
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[10px] font-bold capitalize shrink-0",
                            src.sync_status === "synced"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : src.sync_status === "error"
                              ? "bg-rose-50 text-rose-700 border border-rose-200"
                              : "bg-amber-50 text-amber-700 border border-amber-200"
                          )}
                        >
                          {src.sync_status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
}
