"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  File,
  FileSpreadsheet,
  FileText,
  Folder,
  FolderGit2,
  HardDrive,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
  Unlink,
} from "lucide-react";
import type { DriveItem, MemorySource } from "@/lib/types";
import { cn, formatRelativeTime } from "@/lib/utils";
import { getDepartmentTemplate } from "@/lib/departments";
import { useToast } from "./ToastProvider";

interface DriveMemoryPanelProps {
  agentId: string;
  department: string;
  initialSources: MemorySource[];
  initialGoogleStatus: {
    configured: boolean;
    connected: boolean;
    googleEmail: string | null;
  };
  onSourcesChange: (sources: MemorySource[]) => void;
  driveErrorBanner?: string | null;
  driveConnectedBanner?: boolean;
}

export function DriveMemoryPanel({
  agentId,
  department,
  initialSources,
  initialGoogleStatus,
  onSourcesChange,
  driveErrorBanner,
  driveConnectedBanner,
}: DriveMemoryPanelProps) {
  const { toast } = useToast();
  const [sources, setSources] = useState<MemorySource[]>(initialSources);
  const [googleStatus, setGoogleStatus] = useState(initialGoogleStatus);
  const [browserOpen, setBrowserOpen] = useState(
    initialGoogleStatus.connected && initialSources.length === 0
  );

  const [folderStack, setFolderStack] = useState<Array<{ id: string; name: string }>>([
    { id: "root", name: "My Drive" },
  ]);
  const [searchQuery, setSearchQuery] = useState("");
  const [driveItems, setDriveItems] = useState<DriveItem[]>([]);
  const [loadingDrive, setLoadingDrive] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Record<string, DriveItem>>({});
  const [attaching, setAttaching] = useState(false);
  const [syncingIds, setSyncingIds] = useState<Record<string, boolean>>({});
  const [syncingAll, setSyncingAll] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "error"; text: string } | null>(
    driveErrorBanner
      ? { type: "error", text: driveErrorBanner }
      : driveConnectedBanner
      ? {
          type: "ok",
          text: "Google Drive connected! Select folders, Docs, or Sheets for this agent.",
        }
      : null
  );

  const deptTemplate = getDepartmentTemplate(department);
  const currentFolder = folderStack[folderStack.length - 1];

  useEffect(() => {
    if (!browserOpen || !googleStatus.connected) return;
    let cancelled = false;
    const controller = new AbortController();

    async function fetchDriveItems() {
      try {
        const params = new URLSearchParams();
        if (searchQuery.trim()) {
          params.set("q", searchQuery.trim());
        } else {
          params.set("folderId", currentFolder.id);
        }
        const res = await fetch(`/api/google/drive?${params.toString()}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          throw new Error(data.error || "Could not load Google Drive files.");
        }
        setDriveItems(data.items ?? []);
        setStatusMsg(null);
      } catch (err) {
        if (cancelled || (err instanceof DOMException && err.name === "AbortError")) return;
        setStatusMsg({
          type: "error",
          text: err instanceof Error ? err.message : "Failed to read Google Drive.",
        });
      } finally {
        if (!cancelled) setLoadingDrive(false);
      }
    }

    const timer = setTimeout(() => {
      setLoadingDrive(true);
      void fetchDriveItems();
    }, searchQuery ? 250 : 0);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      controller.abort();
    };
  }, [browserOpen, googleStatus.connected, currentFolder.id, searchQuery]);

  function toggleSelect(item: DriveItem) {
    setSelectedIds((prev) => {
      const next = { ...prev };
      if (next[item.id]) {
        delete next[item.id];
      } else {
        next[item.id] = item;
      }
      return next;
    });
  }

  async function handleAttachSelected() {
    const picked = Object.values(selectedIds);
    if (picked.length === 0) return;

    setAttaching(true);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/agents/${agentId}/memory`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: picked.map((item) => ({
            drive_item_id: item.id,
            drive_item_name: item.name,
            drive_item_type: item.itemType,
            mime_type: item.mimeType,
            web_view_link: item.webViewLink,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to attach Drive items.");

      const listRes = await fetch(`/api/agents/${agentId}/memory`);
      const listData = await listRes.json();
      const updated = (listData.sources ?? []) as MemorySource[];
      setSources(updated);
      onSourcesChange(updated);
      setSelectedIds({});
      setBrowserOpen(false);

      setStatusMsg({
        type: "ok",
        text: `Attached ${picked.length} Drive source(s). Reading and organizing files now...`,
      });

      await handleSync();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to attach selected files.";
      setStatusMsg({ type: "error", text: msg });
      toast({ type: "error", title: "Attach failed", description: msg });
    } finally {
      setAttaching(false);
    }
  }

  async function handleSync(sourceId?: string) {
    setStatusMsg(null);
    if (sourceId) {
      setSyncingIds((prev) => ({ ...prev, [sourceId]: true }));
    } else {
      setSyncingAll(true);
    }

    try {
      const res = await fetch(`/api/agents/${agentId}/memory/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sourceId ? { memory_source_id: sourceId } : {}),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Memory sync failed.");
      }

      if (data.sources) {
        setSources(data.sources);
        onSourcesChange(data.sources);
      }

      const failed = (data.results ?? []).filter(
        (r: { status: string }) => r.status === "error"
      );
      if (failed.length > 0) {
        const errMsg = `Sync error on "${failed[0].name}": ${failed[0].error}`;
        setStatusMsg({ type: "error", text: errMsg });
        toast({ type: "error", title: "Drive sync error", description: errMsg });
      } else {
        const totalChunks = (data.results ?? []).reduce(
          (sum: number, r: { chunkCount: number }) => sum + (r.chunkCount || 0),
          0
        );
        const okMsg = `Knowledge Base synced! Organized ${totalChunks} searchable sections.`;
        setStatusMsg({ type: "ok", text: okMsg });
        toast({ type: "success", title: "Drive synced", description: okMsg });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to sync Google Drive memory.";
      setStatusMsg({ type: "error", text: msg });
      toast({ type: "error", title: "Drive sync failed", description: msg });
    } finally {
      if (sourceId) {
        setSyncingIds((prev) => ({ ...prev, [sourceId]: false }));
      } else {
        setSyncingAll(false);
      }
    }
  }

  async function handleRemoveSource(sourceId: string) {
    setStatusMsg(null);
    try {
      const res = await fetch(
        `/api/agents/${agentId}/memory?sourceId=${encodeURIComponent(sourceId)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || "Could not remove source.");
      }
      const next = sources.filter((s) => s.id !== sourceId);
      setSources(next);
      onSourcesChange(next);
      toast({ type: "info", title: "Drive source removed" });
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to detach source.",
      });
    }
  }

  async function handleDisconnectGoogle() {
    const res = await fetch("/api/google/disconnect", { method: "DELETE" });
    if (res.ok) {
      setGoogleStatus({ ...googleStatus, connected: false, googleEmail: null });
      setBrowserOpen(false);
      setDriveItems([]);
      toast({ type: "info", title: "Google Drive disconnected" });
    }
  }

  function renderIcon(itemType: string) {
    if (itemType === "folder") return <Folder className="h-4 w-4 text-amber-500 shrink-0" />;
    if (itemType === "spreadsheet")
      return <FileSpreadsheet className="h-4 w-4 text-emerald-500 shrink-0" />;
    if (itemType === "document") return <FileText className="h-4 w-4 text-blue-500 shrink-0" />;
    return <File className="h-4 w-4 text-zinc-400 shrink-0" />;
  }

  const selectedCount = Object.keys(selectedIds).length;
  const connectUrl = `/api/google/auth?returnTo=${encodeURIComponent(
    `/dashboard/agent/${agentId}?tab=memory`
  )}`;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/[0.06] p-3">
        <div className="flex items-start gap-2">
          <FolderGit2 className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
          <div className="text-[11px] text-zinc-700 dark:text-zinc-300 leading-relaxed">
            <span className="font-semibold text-indigo-700 dark:text-indigo-200">
              {department} Blueprint:
            </span>{" "}
            {deptTemplate.recommendedMemorySetup}
          </div>
        </div>
      </div>

      {statusMsg && (
        <div
          className={cn(
            "flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs",
            statusMsg.type === "ok"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200"
              : "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-200"
          )}
        >
          {statusMsg.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 mt-0.5" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-500 mt-0.5" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {!googleStatus.connected ? (
        <div className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] p-5 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-500">
            <HardDrive className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-semibold">Connect Your Google Drive</h3>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Link Google Drive via OAuth 2.0 to select folders, Docs, and Sheets.
          </p>
          <a
            href={connectUrl}
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-2 text-xs font-semibold text-white transition"
          >
            <HardDrive className="h-3.5 w-3.5" />
            Connect Your Memory
          </a>
        </div>
      ) : (
        <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] p-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-medium truncate">Drive Connected</p>
              <p className="text-[11px] text-zinc-500 truncate">
                {googleStatus.googleEmail || "OAuth 2.0 Read-Only"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setBrowserOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-400 px-2.5 py-1.5 text-xs font-medium text-white transition cursor-pointer"
            >
              <FolderGit2 className="h-3.5 w-3.5" />
              {browserOpen ? "Hide Picker" : "Browse Drive"}
            </button>
            <button
              type="button"
              onClick={handleDisconnectGoogle}
              title="Disconnect Google Drive"
              className="rounded-lg border border-zinc-200 dark:border-white/10 p-1.5 text-zinc-500 hover:text-rose-500 transition cursor-pointer"
            >
              <Unlink className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {browserOpen && googleStatus.connected && (
        <div className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#09090B] overflow-hidden">
          <div className="border-b border-zinc-200 dark:border-white/10 p-3 space-y-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search folders, Docs, or Sheets..."
                className="w-full rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#111113] pl-8 pr-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>

            {!searchQuery && (
              <div className="flex items-center flex-wrap gap-1 text-[11px] text-zinc-500">
                {folderStack.map((crumb, idx) => (
                  <span key={crumb.id} className="inline-flex items-center gap-1">
                    {idx > 0 && <ChevronRight className="h-3 w-3" />}
                    <button
                      type="button"
                      onClick={() => setFolderStack((s) => s.slice(0, idx + 1))}
                      className={cn(
                        "hover:text-zinc-900 dark:hover:text-white cursor-pointer",
                        idx === folderStack.length - 1 ? "font-semibold text-zinc-900 dark:text-white" : ""
                      )}
                    >
                      {crumb.name}
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="max-h-56 overflow-y-auto divide-y divide-zinc-200 dark:divide-white/5">
            {loadingDrive ? (
              <div className="p-4 space-y-2">
                <div className="h-7 rounded-lg skeleton-shimmer" />
                <div className="h-7 rounded-lg skeleton-shimmer" />
                <div className="h-7 rounded-lg skeleton-shimmer" />
              </div>
            ) : driveItems.length === 0 ? (
              <div className="py-8 text-center text-xs text-zinc-500">
                No supported files found here.
              </div>
            ) : (
              driveItems.map((item) => {
                const isSelected = Boolean(selectedIds[item.id]);
                const alreadyLinked = sources.some((s) => s.drive_item_id === item.id);
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 hover:bg-zinc-50 dark:hover:bg-white/[0.03]"
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => toggleSelect(item)}
                        className={cn(
                          "flex h-4 w-4 shrink-0 items-center justify-center rounded border cursor-pointer",
                          isSelected
                            ? "border-indigo-500 bg-indigo-500 text-white"
                            : "border-zinc-300 dark:border-white/20"
                        )}
                      >
                        {isSelected && <Check className="h-3 w-3" />}
                      </button>
                      {renderIcon(item.itemType)}
                      {item.itemType === "folder" ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery("");
                            setFolderStack((s) => [...s, { id: item.id, name: item.name }]);
                          }}
                          className="text-left text-xs font-medium hover:text-indigo-500 truncate cursor-pointer"
                        >
                          {item.name}
                        </button>
                      ) : (
                        <span className="text-xs truncate">{item.name}</span>
                      )}
                    </div>
                    {alreadyLinked && (
                      <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-600 dark:text-emerald-300">
                        Linked
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <div className="border-t border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#111113] px-3 py-2 flex items-center justify-between">
            <span className="text-[11px] text-zinc-500">{selectedCount} selected</span>
            <button
              type="button"
              disabled={selectedCount === 0 || attaching}
              onClick={handleAttachSelected}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-400 disabled:opacity-40 px-3 py-1.5 text-xs font-medium text-white cursor-pointer"
            >
              {attaching && <Loader2 className="h-3 w-3 animate-spin" />}
              Attach &amp; Index
            </button>
          </div>
        </div>
      )}

      {/* Synced Sources + Manual Re-sync Drive Button */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Synced Drive Files ({sources.length})
          </h3>
          {sources.length > 0 && googleStatus.connected && (
            <button
              type="button"
              disabled={syncingAll}
              onClick={() => handleSync()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/20 px-2.5 py-1 text-xs font-medium text-indigo-600 dark:text-indigo-300 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={cn("h-3 w-3", syncingAll && "animate-spin")} />
              {syncingAll ? "Syncing..." : "Re-sync Drive"}
            </button>
          )}
        </div>

        {sources.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 dark:border-white/10 p-5 text-center text-xs text-zinc-500">
            No Google Drive files connected yet.
          </div>
        ) : (
          <div className="space-y-2">
            {sources.map((src) => {
              const isSyncing = syncingAll || syncingIds[src.id] || src.sync_status === "syncing";
              return (
                <div
                  key={src.id}
                  className="rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] p-3 space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2 min-w-0">
                      <div className="mt-0.5">{renderIcon(src.drive_item_type)}</div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-medium truncate">
                            {src.drive_item_name}
                          </span>
                          {src.web_view_link && (
                            <a
                              href={src.web_view_link}
                              target="_blank"
                              rel="noreferrer"
                              className="text-zinc-400 hover:text-indigo-500"
                            >
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                        <p className="text-[11px] text-zinc-500">
                          {src.file_count} file(s) · {src.chunk_count} chunks ·{" "}
                          {formatRelativeTime(src.last_synced_at)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={isSyncing || !googleStatus.connected}
                        onClick={() => handleSync(src.id)}
                        className="rounded-lg border border-zinc-200 dark:border-white/10 p-1.5 text-zinc-500 hover:text-indigo-500 cursor-pointer disabled:opacity-40"
                      >
                        <RefreshCw className={cn("h-3.5 w-3.5", isSyncing && "animate-spin")} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveSource(src.id)}
                        className="rounded-lg border border-zinc-200 dark:border-white/10 p-1.5 text-zinc-500 hover:text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
