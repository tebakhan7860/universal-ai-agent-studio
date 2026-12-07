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
  const [sources, setSources] = useState<MemorySource[]>(initialSources);
  const [googleStatus, setGoogleStatus] = useState(initialGoogleStatus);
  const [browserOpen, setBrowserOpen] = useState(
    initialGoogleStatus.connected && initialSources.length === 0
  );

  // Google Drive Explorer state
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
          text: "Google Drive connected! Select the folders, Docs, or Sheets for this agent below.",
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

      // Refresh full list then immediately kick off RAG sync for newly added items
      const listRes = await fetch(`/api/agents/${agentId}/memory`);
      const listData = await listRes.json();
      const updated = (listData.sources ?? []) as MemorySource[];
      setSources(updated);
      onSourcesChange(updated);
      setSelectedIds({});
      setBrowserOpen(false);

      setStatusMsg({
        type: "ok",
        text: `Attached ${picked.length} Drive source(s). Indexing vectors now...`,
      });

      await handleSync();
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to attach selected files.",
      });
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
        setStatusMsg({
          type: "error",
          text: `Sync finished with an error on "${failed[0].name}": ${failed[0].error}`,
        });
      } else {
        const totalChunks = (data.results ?? []).reduce(
          (sum: number, r: { chunkCount: number }) => sum + (r.chunkCount || 0),
          0
        );
        setStatusMsg({
          type: "ok",
          text: `RAG memory synced! Indexed ${totalChunks} searchable vector chunks.`,
        });
      }
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to sync Google Drive memory.",
      });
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
      setStatusMsg({ type: "ok", text: "Google Drive account disconnected." });
    }
  }

  function renderIcon(itemType: string) {
    if (itemType === "folder") return <Folder className="h-4 w-4 text-amber-400 shrink-0" />;
    if (itemType === "spreadsheet")
      return <FileSpreadsheet className="h-4 w-4 text-emerald-400 shrink-0" />;
    if (itemType === "document") return <FileText className="h-4 w-4 text-blue-400 shrink-0" />;
    return <File className="h-4 w-4 text-zinc-400 shrink-0" />;
  }

  const selectedCount = Object.keys(selectedIds).length;
  const connectUrl = `/api/google/auth?returnTo=${encodeURIComponent(
    `/dashboard/agent/${agentId}?tab=memory`
  )}`;

  return (
    <div className="space-y-4">
      {/* Recommended Memory Setup Callout */}
      <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/[0.06] p-3.5">
        <div className="flex items-start gap-2.5">
          <FolderGit2 className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
          <div className="text-xs text-zinc-300 leading-relaxed">
            <span className="font-semibold text-indigo-200">{department} Memory Blueprint:</span>{" "}
            {deptTemplate.recommendedMemorySetup}
          </div>
        </div>
      </div>

      {statusMsg && (
        <div
          className={cn(
            "flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs",
            statusMsg.type === "ok"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
              : "border-rose-500/30 bg-rose-500/10 text-rose-200"
          )}
        >
          {statusMsg.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Google Drive OAuth Connection Card */}
      {!googleStatus.connected ? (
        <div className="rounded-2xl border border-white/10 bg-[#0b0b0e] p-5 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-300">
            <HardDrive className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-semibold text-white">Connect Your Google Drive Memory</h3>
          <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed max-w-sm mx-auto">
            Authorize read-only Google Drive access via OAuth 2.0 so you can pick exact folders,
            Google Docs, and Google Sheets for this {department} specialist.
          </p>

          <a
            href={connectUrl}
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_0_24px_rgba(99,102,241,0.35)] transition"
          >
            <HardDrive className="h-3.5 w-3.5" />
            Connect Your Memory
          </a>

          {!googleStatus.configured && (
            <p className="mt-3 text-[11px] text-amber-300/90">
              Note: Add <code>GOOGLE_CLIENT_ID</code> and <code>GOOGLE_CLIENT_SECRET</code> in{" "}
              <code>.env.local</code> to activate live OAuth.
            </p>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-white/[0.08] bg-[#0b0b0e] p-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 shrink-0">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-white truncate">
                Google Drive Connected
              </p>
              <p className="text-[11px] text-zinc-400 truncate">
                {googleStatus.googleEmail || "OAuth 2.0 Read-Only"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setBrowserOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-400 px-3 py-1.5 text-xs font-medium text-white transition cursor-pointer"
            >
              <FolderGit2 className="h-3.5 w-3.5" />
              {browserOpen ? "Hide Picker" : "Browse Drive"}
            </button>
            <button
              type="button"
              onClick={handleDisconnectGoogle}
              title="Disconnect Google Drive"
              className="rounded-lg border border-white/10 bg-white/[0.03] hover:bg-rose-500/15 hover:text-rose-300 p-1.5 text-zinc-400 transition cursor-pointer"
            >
              <Unlink className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Interactive Google Drive Folder & File Picker */}
      {browserOpen && googleStatus.connected && (
        <div className="rounded-2xl border border-white/10 bg-[#0b0b0e] overflow-hidden">
          <div className="border-b border-white/[0.07] p-3 space-y-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search folders, Google Docs, or Sheets..."
                className="w-full rounded-lg border border-white/10 bg-[#111114] pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-indigo-500/50 focus:outline-none"
              />
            </div>

            {!searchQuery && (
              <div className="flex items-center flex-wrap gap-1 text-[11px] text-zinc-400">
                {folderStack.map((crumb, idx) => (
                  <span key={crumb.id} className="inline-flex items-center gap-1">
                    {idx > 0 && <ChevronRight className="h-3 w-3 text-zinc-600" />}
                    <button
                      type="button"
                      onClick={() => setFolderStack((s) => s.slice(0, idx + 1))}
                      className={cn(
                        "hover:text-white transition cursor-pointer",
                        idx === folderStack.length - 1 ? "text-zinc-200 font-medium" : ""
                      )}
                    >
                      {crumb.name}
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="max-h-64 overflow-y-auto divide-y divide-white/[0.05]">
            {loadingDrive ? (
              <div className="flex items-center justify-center gap-2 py-8 text-xs text-zinc-400">
                <Loader2 className="h-4 w-4 animate-spin text-indigo-400" />
                Loading Google Drive...
              </div>
            ) : driveItems.length === 0 ? (
              <div className="py-8 text-center text-xs text-zinc-500">
                No supported folders, Docs, Sheets, PDFs, or text files found here.
              </div>
            ) : (
              driveItems.map((item) => {
                const isSelected = Boolean(selectedIds[item.id]);
                const alreadyLinked = sources.some((s) => s.drive_item_id === item.id);
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 px-3 py-2.5 hover:bg-white/[0.03] transition"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => toggleSelect(item)}
                        className={cn(
                          "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition cursor-pointer",
                          isSelected
                            ? "border-indigo-500 bg-indigo-500 text-white"
                            : "border-white/20 bg-transparent hover:border-white/40"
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
                          className="text-left text-xs font-medium text-zinc-200 hover:text-indigo-300 truncate cursor-pointer"
                          title="Double-click or click name to open folder; use checkbox to attach whole folder"
                        >
                          {item.name}
                        </button>
                      ) : (
                        <span className="text-xs text-zinc-200 truncate">{item.name}</span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {alreadyLinked && (
                        <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-300">
                          Linked
                        </span>
                      )}
                      <span className="text-[10px] uppercase text-zinc-500">{item.itemType}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="border-t border-white/[0.07] bg-[#111114] px-3 py-2.5 flex items-center justify-between gap-2">
            <span className="text-[11px] text-zinc-400">
              {selectedCount === 0
                ? "Check folders, Docs, or Sheets to attach"
                : `${selectedCount} item(s) selected`}
            </span>
            <button
              type="button"
              disabled={selectedCount === 0 || attaching}
              onClick={handleAttachSelected}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-400 disabled:opacity-40 px-3 py-1.5 text-xs font-medium text-white transition cursor-pointer"
            >
              {attaching && <Loader2 className="h-3 w-3 animate-spin" />}
              Attach & Index Memory
            </button>
          </div>
        </div>
      )}

      {/* Connected Sources List */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Connected Sources ({sources.length})
          </h3>
          {sources.length > 0 && googleStatus.connected && (
            <button
              type="button"
              disabled={syncingAll}
              onClick={() => handleSync()}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-400 hover:text-indigo-300 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={cn("h-3 w-3", syncingAll && "animate-spin")} />
              {syncingAll ? "Syncing All..." : "Re-sync All"}
            </button>
          )}
        </div>

        {sources.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 bg-[#0b0b0e]/50 px-4 py-6 text-center text-xs text-zinc-500">
            No Google Drive folders or files connected yet. Attach sources above to ground this
            agent in verified data.
          </div>
        ) : (
          <div className="space-y-2">
            {sources.map((src) => {
              const isSyncing = syncingAll || syncingIds[src.id] || src.sync_status === "syncing";
              return (
                <div
                  key={src.id}
                  className="rounded-xl border border-white/[0.08] bg-[#0b0b0e] p-3.5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className="mt-0.5">{renderIcon(src.drive_item_type)}</div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-medium text-white truncate">
                            {src.drive_item_name}
                          </span>
                          {src.web_view_link && (
                            <a
                              href={src.web_view_link}
                              target="_blank"
                              rel="noreferrer"
                              className="text-zinc-500 hover:text-zinc-300"
                              title="Open in Google Drive"
                            >
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                        <p className="mt-0.5 text-[11px] text-zinc-500">
                          {src.file_count} file(s) · {src.chunk_count} vector chunks · Synced{" "}
                          {formatRelativeTime(src.last_synced_at)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={isSyncing || !googleStatus.connected}
                        onClick={() => handleSync(src.id)}
                        title="Re-sync & re-embed changed files"
                        className="rounded-lg border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] p-1.5 text-zinc-300 transition cursor-pointer disabled:opacity-40"
                      >
                        <RefreshCw className={cn("h-3.5 w-3.5", isSyncing && "animate-spin")} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveSource(src.id)}
                        title="Remove source and delete embeddings"
                        className="rounded-lg border border-white/10 bg-white/[0.03] hover:bg-rose-500/15 hover:text-rose-300 p-1.5 text-zinc-400 transition cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px]">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium",
                        src.sync_status === "synced"
                          ? "bg-emerald-500/10 text-emerald-300"
                          : src.sync_status === "error"
                          ? "bg-rose-500/10 text-rose-300"
                          : "bg-amber-500/10 text-amber-300"
                      )}
                    >
                      {isSyncing
                        ? "Indexing..."
                        : src.sync_status === "synced"
                        ? "Indexed & Ready"
                        : src.sync_status === "error"
                        ? "Sync Error"
                        : "Pending Sync"}
                    </span>
                  </div>

                  {src.sync_error && (
                    <p className="text-[11px] text-rose-300 bg-rose-500/10 rounded-lg px-2.5 py-1.5">
                      {src.sync_error}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
