"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  AlertCircle,
  ArrowLeft,
  Bot,
  CheckCircle2,
  Cpu,
  Database,
  ExternalLink,
  FileText,
  FolderGit2,
  HeartHandshake,
  Loader2,
  Lock,
  MessageSquareText,
  RefreshCw,
  Save,
  Send,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from "lucide-react";
import type {
  Agent,
  ChatMessage,
  Citation,
  DatabaseConnection,
  MemorySource,
  ModelConnection,
} from "@/lib/types";
import { getDepartmentTemplate } from "@/lib/departments";
import { DriveMemoryPanel } from "./DriveMemoryPanel";
import { cn } from "@/lib/utils";

interface AgentStudioWorkspaceProps {
  initialAgent: Agent;
  initialMessages: ChatMessage[];
  savedModels: ModelConnection[];
  savedDatabases: DatabaseConnection[];
  googleStatus: {
    configured: boolean;
    connected: boolean;
    googleEmail: string | null;
  };
  initialTab: "memory" | "settings";
  driveConnectedBanner?: boolean;
  driveErrorBanner?: string | null;
  justCreated?: boolean;
}

export function AgentStudioWorkspace({
  initialAgent,
  initialMessages,
  savedModels,
  savedDatabases,
  googleStatus,
  initialTab,
  driveConnectedBanner,
  driveErrorBanner,
  justCreated,
}: AgentStudioWorkspaceProps) {
  const router = useRouter();
  const [agent, setAgent] = useState<Agent>(initialAgent);
  const [sources, setSources] = useState<MemorySource[]>(initialAgent.memory_sources ?? []);
  const [rightTab, setRightTab] = useState<"memory" | "settings">(initialTab);

  // Live Playground state
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [expandedCitation, setExpandedCitation] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const msgSeqRef = useRef(0);

  // Inline Skills & Tone editor state
  const [editName, setEditName] = useState(initialAgent.name);
  const [editRoleSummary, setEditRoleSummary] = useState(initialAgent.role_summary ?? "");
  const [editInstructions, setEditInstructions] = useState(initialAgent.system_instructions);
  const [editRules, setEditRules] = useState(initialAgent.rules ?? "");
  const [editWarmth, setEditWarmth] = useState(initialAgent.tone_warmth);
  const [editConciseness, setEditConciseness] = useState(initialAgent.tone_conciseness);
  const [editPoliteness, setEditPoliteness] = useState(initialAgent.tone_politeness);
  const [editShowCitations, setEditShowCitations] = useState(initialAgent.show_citations);
  const [editModelId, setEditModelId] = useState(initialAgent.model_connection_id ?? "");
  const [editDbId, setEditDbId] = useState(initialAgent.database_connection_id ?? "");
  const [savingSettings, setSavingSettings] = useState(false);
  const [saveNotice, setSaveNotice] = useState<{ type: "ok" | "error"; text: string } | null>(
    null
  );
  const [deletingAgent, setDeletingAgent] = useState(false);

  const deptTpl = getDepartmentTemplate(agent.department);
  const totalChunks = sources.reduce((sum, s) => sum + (s.chunk_count || 0), 0);
  const syncedSourceCount = sources.filter((s) => s.sync_status === "synced").length;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streaming]);

  async function handleSendMessage(overrideText?: string) {
    const text = (overrideText ?? input).trim();
    if (!text || streaming) return;

    setChatError(null);
    setInput("");
    setStreaming(true);

    msgSeqRef.current += 1;
    const seq = msgSeqRef.current;
    const tempUserId = `user-${seq}`;
    const tempAssistantId = `assistant-${seq}`;

    const userMsg: ChatMessage = {
      id: tempUserId,
      user_id: agent.user_id,
      agent_id: agent.id,
      role: "user",
      content: text,
      citations: [],
      model_used: null,
      created_at: new Date().toISOString(),
    };

    const assistantPlaceholder: ChatMessage = {
      id: tempAssistantId,
      user_id: agent.user_id,
      agent_id: agent.id,
      role: "assistant",
      content: "",
      citations: [],
      model_used: agent.model_connection
        ? `${agent.model_connection.provider}:${agent.model_connection.model_name}`
        : null,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg, assistantPlaceholder]);

    try {
      const res = await fetch(`/api/agents/${agent.id}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Chat request failed (${res.status})`);
      }

      if (!res.body) {
        throw new Error("Streaming body unavailable.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let activeEvent = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const rawLine of lines) {
          const line = rawLine.trimEnd();
          if (line.startsWith("event:")) {
            activeEvent = line.slice(6).trim();
          } else if (line.startsWith("data:")) {
            const jsonStr = line.slice(5).trim();
            if (!jsonStr) continue;
            try {
              const payload = JSON.parse(jsonStr);
              if (activeEvent === "citations") {
                const incoming = (payload.citations ?? []) as Citation[];
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === tempAssistantId ? { ...m, citations: incoming } : m
                  )
                );
              } else if (activeEvent === "delta") {
                const delta = String(payload.text ?? "");
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === tempAssistantId ? { ...m, content: m.content + delta } : m
                  )
                );
              } else if (activeEvent === "done") {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === tempAssistantId
                      ? {
                          ...m,
                          id: payload.id || m.id,
                          citations: payload.citations ?? m.citations,
                          model_used: payload.model_used ?? m.model_used,
                        }
                      : m
                  )
                );
              } else if (activeEvent === "error") {
                throw new Error(payload.error || "Model streaming error.");
              }
            } catch (parseErr) {
              if (activeEvent === "error") throw parseErr;
            }
          }
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to get a response.";
      setChatError(msg);
      // Remove empty assistant bubble if nothing streamed
      setMessages((prev) =>
        prev.filter((m) => !(m.id === tempAssistantId && m.content.trim() === ""))
      );
    } finally {
      setStreaming(false);
    }
  }

  async function handleClearChat() {
    setChatError(null);
    const res = await fetch(`/api/agents/${agent.id}/chat`, { method: "DELETE" });
    if (res.ok) {
      setMessages([]);
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    setSaveNotice(null);

    try {
      const res = await fetch(`/api/agents/${agent.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName.trim(),
          role_summary: editRoleSummary.trim() || null,
          system_instructions: editInstructions.trim(),
          rules: editRules.trim() || null,
          tone_warmth: editWarmth,
          tone_conciseness: editConciseness,
          tone_politeness: editPoliteness,
          show_citations: editShowCitations,
          model_connection_id: editModelId || null,
          database_connection_id: editDbId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update agent.");

      setAgent(data.agent);
      setSaveNotice({
        type: "ok",
        text: "Agent skills, tone, and connections saved. Test immediately in the Playground!",
      });
    } catch (err) {
      setSaveNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Could not save changes.",
      });
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleDeleteAgent() {
    if (!window.confirm(`Delete "${agent.name}" and all its indexed memory & chat history?`)) {
      return;
    }
    setDeletingAgent(true);
    try {
      const res = await fetch(`/api/agents/${agent.id}`, { method: "DELETE" });
      if (res.ok) {
        router.push("/dashboard");
        router.refresh();
      }
    } finally {
      setDeletingAgent(false);
    }
  }

  const starterPrompts = [
    `Summarize the key policies and guidelines in our connected ${agent.department} Drive documents.`,
    `What details are covered in our connected files, and how can you assist me today?`,
    `If someone asks about a topic not covered in our Drive docs, how will you respond?`,
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-5 flex flex-col gap-5">
      {/* Top Agent Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#111114] px-5 py-4">
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <Link
            href="/dashboard"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] text-zinc-400 hover:text-white transition"
            title="Back to Dashboard"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-semibold text-white truncate">{agent.name}</h1>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${deptTpl.badgeClass}`}
              >
                {agent.department}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                <Lock className="h-2.5 w-2.5" />
                Grounded Human Tone
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <Cpu className="h-3.5 w-3.5 text-indigo-400" />
                {agent.model_connection
                  ? `${agent.model_connection.provider} / ${agent.model_connection.model_name}`
                  : "No model connected"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Database className="h-3.5 w-3.5 text-emerald-400" />
                {agent.database_connection
                  ? agent.database_connection.label
                  : "Supabase Free pgvector"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FolderGit2 className="h-3.5 w-3.5 text-amber-400" />
                {syncedSourceCount} synced source(s) · {totalChunks} chunks
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleClearChat}
            disabled={messages.length === 0 || streaming}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] px-3 py-2 text-xs font-medium text-zinc-300 transition cursor-pointer disabled:opacity-40"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            New Chat
          </button>
          <button
            type="button"
            onClick={handleDeleteAgent}
            disabled={deletingAgent}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/20 bg-rose-500/10 hover:bg-rose-500/20 px-3 py-2 text-xs font-medium text-rose-300 transition cursor-pointer disabled:opacity-50"
          >
            {deletingAgent ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" />
            )}
            Delete
          </button>
        </div>
      </div>

      {justCreated && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>
            <strong>{agent.name}</strong> is ready! Connect your Google Drive folder, Doc, or Sheet
            in the Memory panel on the right, then test live grounded replies here.
          </span>
        </div>
      )}

      {/* Main Split Workspace: Live Playground (Left) + Memory & Skills Drawer (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LIVE PLAYGROUND */}
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col rounded-2xl border border-white/[0.08] bg-[#111114] h-[calc(100vh-225px)] min-h-[540px] overflow-hidden">
          <div className="border-b border-white/[0.07] px-5 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-medium text-white">
              <MessageSquareText className="h-4 w-4 text-indigo-400" />
              Live Agent Playground
            </div>
            <span className="text-[11px] text-zinc-400">
              Warmth {agent.tone_warmth}% · Conciseness {agent.tone_conciseness}% · Politeness{" "}
              {agent.tone_politeness}%
            </span>
          </div>

          {/* Messages Viewport */}
          <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto py-8">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 mb-4">
                  <Bot className="h-6 w-6" />
                </div>
                <h2 className="text-base font-semibold text-white">
                  Test {agent.name} in real time
                </h2>
                <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">
                  {totalChunks > 0
                    ? `Connected to ${totalChunks} indexed Google Drive memory chunks. Ask a question to verify natural human tone and real document citations.`
                    : "Connect and sync a Google Drive folder, Doc, or Sheet on the right panel to test RAG grounding—or say hello now to test your agent's tone."}
                </p>

                <div className="mt-6 w-full space-y-2">
                  {starterPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handleSendMessage(prompt)}
                      className="w-full text-left rounded-xl border border-white/[0.08] bg-[#0b0b0e] hover:border-indigo-500/40 hover:bg-indigo-500/[0.05] px-4 py-2.5 text-xs text-zinc-300 transition cursor-pointer flex items-center justify-between gap-2"
                    >
                      <span>{prompt}</span>
                      <Sparkles className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={msg.id}
                    className={cn("flex flex-col gap-2", isUser ? "items-end" : "items-start")}
                  >
                    <div
                      className={cn(
                        "max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                        isUser
                          ? "bg-indigo-500 text-white rounded-br-sm"
                          : "bg-[#17171c] border border-white/[0.08] text-zinc-100 rounded-bl-sm"
                      )}
                    >
                      {isUser ? (
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      ) : msg.content ? (
                        <div className="prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-pre:bg-[#0b0b0e] prose-code:text-indigo-300">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-2 text-xs text-zinc-400">
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-400" />
                          Searching Drive memory & drafting a thoughtful reply...
                        </span>
                      )}
                    </div>

                    {/* Transparent Source Citations */}
                    {!isUser && msg.citations && msg.citations.length > 0 && (
                      <div className="max-w-[88%] space-y-1.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] uppercase tracking-wider text-zinc-500 mr-1">
                            Verified Sources:
                          </span>
                          {msg.citations.map((cit) => {
                            const key = `${msg.id}-${cit.index}`;
                            const isOpen = expandedCitation === key;
                            return (
                              <button
                                key={key}
                                type="button"
                                onClick={() => setExpandedCitation(isOpen ? null : key)}
                                className={cn(
                                  "inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] transition cursor-pointer",
                                  isOpen
                                    ? "border-indigo-500/50 bg-indigo-500/15 text-indigo-200"
                                    : "border-white/10 bg-[#0b0b0e] text-zinc-300 hover:border-white/25"
                                )}
                              >
                                <FileText className="h-3 w-3 text-indigo-400" />
                                <span className="max-w-[180px] truncate">{cit.sourceFileName}</span>
                                <span className="font-mono text-[10px] text-emerald-400">
                                  {Math.round(cit.similarity * 100)}%
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {msg.citations.map((cit) => {
                          const key = `${msg.id}-${cit.index}`;
                          if (expandedCitation !== key) return null;
                          return (
                            <div
                              key={`preview-${key}`}
                              className="rounded-xl border border-indigo-500/25 bg-[#0b0b0e] p-3 text-xs text-zinc-300 space-y-1.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-medium text-indigo-200">
                                  {cit.sourceFileName} · Section #{cit.chunkIndex + 1}
                                </span>
                                {cit.sourceFileUrl && (
                                  <a
                                    href={cit.sourceFileUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 text-[11px] text-indigo-400 hover:text-indigo-300"
                                  >
                                    Open in Drive
                                    <ExternalLink className="h-3 w-3" />
                                  </a>
                                )}
                              </div>
                              <p className="text-[11px] text-zinc-400 leading-relaxed whitespace-pre-wrap">
                                &ldquo;{cit.excerpt}&rdquo;
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}
            <div ref={chatEndRef} />
          </div>

          {chatError && (
            <div className="mx-5 mb-3 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
              <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{chatError}</span>
            </div>
          )}

          {/* Chat Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="border-t border-white/[0.07] bg-[#0d0d10] p-3.5"
          >
            <div className="flex items-end gap-2.5">
              <textarea
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder={`Ask ${agent.name} anything grounded in your connected Google Drive...`}
                className="flex-1 resize-none rounded-xl border border-white/10 bg-[#141418] px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-indigo-500/60 focus:outline-none max-h-36"
              />
              <button
                type="submit"
                disabled={streaming || !input.trim()}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500 hover:bg-indigo-400 disabled:opacity-40 text-white transition cursor-pointer"
                title="Send message"
              >
                {streaming ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </button>
            </div>
          </form>
        </div>

        {/* RIGHT STUDIO PANEL: Drive Memory & Skills/Tone Editor */}
        <div className="lg:col-span-5 xl:col-span-4 rounded-2xl border border-white/[0.08] bg-[#111114] overflow-hidden flex flex-col max-h-[calc(100vh-225px)] min-h-[540px]">
          {/* Tabs */}
          <div className="grid grid-cols-2 border-b border-white/[0.07] bg-[#0d0d10] p-1.5 gap-1">
            <button
              type="button"
              onClick={() => setRightTab("memory")}
              className={cn(
                "flex items-center justify-center gap-2 rounded-xl py-2 text-xs font-medium transition cursor-pointer",
                rightTab === "memory"
                  ? "bg-white/10 text-white"
                  : "text-zinc-400 hover:text-zinc-200"
              )}
            >
              <FolderGit2 className="h-3.5 w-3.5 text-emerald-400" />
              Drive Memory ({sources.length})
            </button>
            <button
              type="button"
              onClick={() => setRightTab("settings")}
              className={cn(
                "flex items-center justify-center gap-2 rounded-xl py-2 text-xs font-medium transition cursor-pointer",
                rightTab === "settings"
                  ? "bg-white/10 text-white"
                  : "text-zinc-400 hover:text-zinc-200"
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-400" />
              Skills & Tone
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {rightTab === "memory" ? (
              <DriveMemoryPanel
                agentId={agent.id}
                department={agent.department}
                initialSources={sources}
                initialGoogleStatus={googleStatus}
                onSourcesChange={setSources}
                driveConnectedBanner={driveConnectedBanner}
                driveErrorBanner={driveErrorBanner}
              />
            ) : (
              <form onSubmit={handleSaveSettings} className="space-y-4">
                {saveNotice && (
                  <div
                    className={cn(
                      "flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs",
                      saveNotice.type === "ok"
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
                        : "border-rose-500/30 bg-rose-500/10 text-rose-200"
                    )}
                  >
                    {saveNotice.type === "ok" ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                    )}
                    <span>{saveNotice.text}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Agent Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#0b0b0e] px-3 py-2 text-xs text-white focus:border-indigo-500/60 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Role Summary
                  </label>
                  <input
                    type="text"
                    value={editRoleSummary}
                    onChange={(e) => setEditRoleSummary(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#0b0b0e] px-3 py-2 text-xs text-white focus:border-indigo-500/60 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Role Instructions & Skills
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={editInstructions}
                    onChange={(e) => setEditInstructions(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#0b0b0e] px-3 py-2 text-xs text-white leading-relaxed focus:border-indigo-500/60 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Department Rules & Escalation Boundaries
                  </label>
                  <textarea
                    rows={3}
                    value={editRules}
                    onChange={(e) => setEditRules(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#0b0b0e] px-3 py-2 text-xs text-white leading-relaxed focus:border-indigo-500/60 focus:outline-none"
                  />
                </div>

                {/* Conversational Style Controls */}
                <div className="rounded-xl border border-white/[0.08] bg-[#0b0b0e] p-3.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                      <HeartHandshake className="h-3.5 w-3.5 text-emerald-400" />
                      Human Tone Controls
                    </span>
                    <span className="text-[10px] text-emerald-300">Grounding Locked</span>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-zinc-400">Warmth</span>
                      <span className="font-mono text-indigo-300">{editWarmth}%</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      value={editWarmth}
                      onChange={(e) => setEditWarmth(Number(e.target.value))}
                      className="w-full cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-zinc-400">Conciseness</span>
                      <span className="font-mono text-indigo-300">{editConciseness}%</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      value={editConciseness}
                      onChange={(e) => setEditConciseness(Number(e.target.value))}
                      className="w-full cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-zinc-400">Politeness & Empathy</span>
                      <span className="font-mono text-indigo-300">{editPoliteness}%</span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={100}
                      value={editPoliteness}
                      onChange={(e) => setEditPoliteness(Number(e.target.value))}
                      className="w-full cursor-pointer"
                    />
                  </div>

                  <label className="flex items-center justify-between pt-1 cursor-pointer">
                    <span className="text-[11px] text-zinc-300">Show inline source citations</span>
                    <input
                      type="checkbox"
                      checked={editShowCitations}
                      onChange={(e) => setEditShowCitations(e.target.checked)}
                      className="h-3.5 w-3.5 accent-indigo-500"
                    />
                  </label>
                </div>

                {/* Model & DB Selectors */}
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      AI Model Connection (BYOM)
                    </label>
                    <select
                      value={editModelId}
                      onChange={(e) => setEditModelId(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#0b0b0e] px-3 py-2 text-xs text-white"
                    >
                      <option value="">-- Select a saved model --</option>
                      {savedModels.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label} ({m.provider}: {m.model_name})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      Vector Database (BYOD / Default)
                    </label>
                    <select
                      value={editDbId}
                      onChange={(e) => setEditDbId(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#0b0b0e] px-3 py-2 text-xs text-white"
                    >
                      <option value="">Default Supabase Free Tier (pgvector)</option>
                      {savedDatabases.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.label} ({d.vector_table_name})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingSettings}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 px-4 py-2.5 text-xs font-semibold text-white transition cursor-pointer disabled:opacity-60"
                >
                  {savingSettings ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}
                  Save Changes
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
