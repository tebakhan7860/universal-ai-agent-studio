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
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  ExternalLink,
  FileText,
  FolderGit2,
  HeartHandshake,
  Loader2,
  Lock,
  MessageSquareText,
  PanelRightClose,
  PanelRightOpen,
  RefreshCw,
  Save,
  Send,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  User,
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
import { useToast } from "./ToastProvider";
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
  const { toast } = useToast();
  const [agent, setAgent] = useState<Agent>(initialAgent);
  const [sources, setSources] = useState<MemorySource[]>(initialAgent.memory_sources ?? []);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [rightTab, setRightTab] = useState<"memory" | "settings">(initialTab);

  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedSourcesMsg, setExpandedSourcesMsg] = useState<Record<string, boolean>>({});
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const msgSeqRef = useRef(0);

  // Inspector controls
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
  const [deletingAgent, setDeletingAgent] = useState(false);

  const deptTpl = getDepartmentTemplate(agent.department);
  const totalChunks = sources.reduce((sum, s) => sum + (s.chunk_count || 0), 0);
  const syncedSourceCount = sources.filter((s) => s.sync_status === "synced").length;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streaming]);

  async function handleCopyMessage(id: string, content: string) {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      toast({ type: "info", title: "Copied to clipboard" });
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      toast({ type: "error", title: "Could not copy message" });
    }
  }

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

      if (!res.body) throw new Error("Streaming body unavailable.");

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
      toast({ type: "info", title: "Conversation cleared" });
    }
  }

  async function handleSaveSettings(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setSavingSettings(true);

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
      toast({
        type: "success",
        title: "Agent settings saved",
        description: "Updated model, tone, and instructions are live in the chat.",
      });
    } catch (err) {
      toast({
        type: "error",
        title: "Save failed",
        description: err instanceof Error ? err.message : "Could not save changes.",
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
        toast({ type: "success", title: "Agent deleted" });
        router.push("/dashboard");
        router.refresh();
      }
    } finally {
      setDeletingAgent(false);
    }
  }

  const starterPrompts = [
    `Summarize the key policies in our connected ${agent.department} Drive documents.`,
    `What topics are covered in our connected files, and how can you help today?`,
    `If a detail isn't in our Google Drive docs, how will you respond?`,
  ];

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col gap-4">
      {/* Top Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111113] px-4 py-3.5">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/dashboard"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-zinc-200 dark:border-white/10 hover:bg-zinc-100 dark:hover:bg-white/10 transition"
            title="Back to Dashboard"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base sm:text-lg font-semibold truncate">{agent.name}</h1>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${deptTpl.badgeClass}`}
              >
                {agent.department}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-300">
                <Lock className="h-2.5 w-2.5" />
                Grounded
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500">
              <span className="inline-flex items-center gap-1">
                <Cpu className="h-3.5 w-3.5 text-indigo-500" />
                {agent.model_connection
                  ? `${agent.model_connection.provider} / ${agent.model_connection.model_name}`
                  : "No model"}
              </span>
              <span className="inline-flex items-center gap-1">
                <FolderGit2 className="h-3.5 w-3.5 text-emerald-500" />
                {syncedSourceCount} synced · {totalChunks} chunks
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleClearChat}
            disabled={messages.length === 0 || streaming}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-white/10 transition cursor-pointer disabled:opacity-40"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            New Chat
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen((d) => !d)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-white/10 transition cursor-pointer"
          >
            {drawerOpen ? (
              <>
                <PanelRightClose className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Hide Inspector</span>
              </>
            ) : (
              <>
                <PanelRightOpen className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Open Inspector</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDeleteAgent}
            disabled={deletingAgent}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-500/10 hover:bg-rose-500/20 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-300 transition cursor-pointer disabled:opacity-50"
          >
            {deletingAgent ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {justCreated && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-700 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
          <span>
            <strong>{agent.name}</strong> is live! Connect a Google Drive folder, Doc, or Sheet in
            the Inspector drawer on the right, then test grounded replies here.
          </span>
        </div>
      )}

      {/* Split-Screen Playground */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Main Chat Area */}
        <div
          className={cn(
            "flex flex-col rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111113] h-[540px] lg:h-[calc(100vh-205px)] overflow-hidden transition-all",
            drawerOpen ? "lg:col-span-7 xl:col-span-8" : "lg:col-span-12"
          )}
        >
          <div className="border-b border-zinc-200 dark:border-white/10 px-5 py-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-semibold">
              <MessageSquareText className="h-4 w-4 text-indigo-500" />
              Live Chat Playground
            </span>
            <span className="text-[11px] text-zinc-500">
              Warmth {agent.tone_warmth}% · Conciseness {agent.tone_conciseness}% · Politeness{" "}
              {agent.tone_politeness}%
            </span>
          </div>

          <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto py-8">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg mb-4">
                  <Bot className="h-6 w-6" />
                </div>
                <h2 className="text-base font-semibold">Test {agent.name} in real time</h2>
                <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  {totalChunks > 0
                    ? `Grounded in ${totalChunks} indexed Google Drive chunks. Ask any question to inspect retrieved sources.`
                    : "Connect & sync a Google Drive folder in the Inspector drawer, or say hello to test tone."}
                </p>

                <div className="mt-6 w-full space-y-2">
                  {starterPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handleSendMessage(prompt)}
                      className="w-full text-left rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] hover:border-indigo-500/50 px-4 py-2.5 text-xs transition cursor-pointer flex items-center justify-between gap-2"
                    >
                      <span>{prompt}</span>
                      <Sparkles className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => {
                const isUser = msg.role === "user";
                const showAllSources = Boolean(expandedSourcesMsg[msg.id]);

                return (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex items-start gap-3",
                      isUser ? "flex-row-reverse" : "flex-row"
                    )}
                  >
                    {/* Avatar */}
                    <div
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                        isUser
                          ? "bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                          : "bg-gradient-to-br from-indigo-500 to-violet-600 text-white"
                      )}
                    >
                      {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                    </div>

                    {/* Message Bubble + Copy + Sources Retrieved */}
                    <div
                      className={cn(
                        "flex flex-col gap-2 max-w-[84%]",
                        isUser ? "items-end" : "items-start"
                      )}
                    >
                      <div
                        className={cn(
                          "group relative rounded-2xl px-4 py-3 text-sm leading-relaxed",
                          isUser
                            ? "bg-gradient-to-r from-indigo-500 to-violet-600 text-white rounded-tr-sm"
                            : "bg-zinc-50 dark:bg-[#18181B] border border-zinc-200 dark:border-white/10 rounded-tl-sm"
                        )}
                      >
                        {isUser ? (
                          <p className="whitespace-pre-wrap">{msg.content}</p>
                        ) : msg.content ? (
                          <div className="prose prose-sm dark:prose-invert max-w-none prose-p:leading-relaxed prose-pre:bg-zinc-900 prose-pre:text-zinc-100 prose-code:text-indigo-500 dark:prose-code:text-indigo-300">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                              {msg.content}
                            </ReactMarkdown>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-2 text-xs text-zinc-500">
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-500" />
                            Searching Google Drive memory...
                          </span>
                        )}

                        {!isUser && msg.content && (
                          <button
                            type="button"
                            onClick={() => handleCopyMessage(msg.id, msg.content)}
                            title="Copy response"
                            className="mt-2 inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-indigo-500 transition cursor-pointer"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="h-3 w-3 text-emerald-500" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                Copy
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      {/* Expandable "Sources Retrieved" pills */}
                      {!isUser && msg.citations && msg.citations.length > 0 && (
                        <div className="w-full space-y-2">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedSourcesMsg((prev) => ({
                                ...prev,
                                [msg.id]: !prev[msg.id],
                              }))
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-medium text-indigo-700 dark:text-indigo-200 hover:bg-indigo-500/15 transition cursor-pointer"
                          >
                            <FileText className="h-3 w-3" />
                            Sources Retrieved ({msg.citations.length})
                          </button>

                          {showAllSources && (
                            <div className="space-y-2">
                              {msg.citations.map((cit) => (
                                <div
                                  key={`${msg.id}-${cit.index}`}
                                  className="rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090B] p-3 text-xs space-y-1"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-semibold text-indigo-600 dark:text-indigo-300">
                                      📄 {cit.sourceFileName} · Section #{cit.chunkIndex + 1}
                                    </span>
                                    <div className="flex items-center gap-2">
                                      <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400">
                                        {Math.round(cit.similarity * 100)}% match
                                      </span>
                                      {cit.sourceFileUrl && (
                                        <a
                                          href={cit.sourceFileUrl}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="inline-flex items-center gap-1 text-[11px] text-indigo-500 hover:underline"
                                        >
                                          Drive
                                          <ExternalLink className="h-3 w-3" />
                                        </a>
                                      )}
                                    </div>
                                  </div>
                                  <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                                    &ldquo;{cit.excerpt}&rdquo;
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={chatEndRef} />
          </div>

          {chatError && (
            <div className="mx-5 mb-3 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-200">
              <AlertCircle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
              <span>{chatError}</span>
            </div>
          )}

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="border-t border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#0d0d10] p-3.5"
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
                placeholder={`Ask ${agent.name} anything grounded in Google Drive...`}
                className="flex-1 resize-none rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#18181B] px-4 py-2.5 text-sm placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none max-h-36"
              />
              <button
                type="submit"
                disabled={streaming || !input.trim()}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-400 hover:to-violet-500 disabled:opacity-40 text-white transition cursor-pointer"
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

        {/* Collapsible Right Inspector Drawer */}
        {drawerOpen && (
          <div className="lg:col-span-5 xl:col-span-4 rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111113] overflow-hidden flex flex-col lg:max-h-[calc(100vh-205px)] min-h-[420px]">
            <div className="grid grid-cols-2 border-b border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#0d0d10] p-1.5 gap-1">
              <button
                type="button"
                onClick={() => setRightTab("memory")}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-xl py-2 text-xs font-medium transition cursor-pointer",
                  rightTab === "memory"
                    ? "bg-white dark:bg-[#18181B] shadow-sm text-zinc-950 dark:text-white"
                    : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
                )}
              >
                <FolderGit2 className="h-3.5 w-3.5 text-emerald-500" />
                Drive Memory ({sources.length})
              </button>
              <button
                type="button"
                onClick={() => setRightTab("settings")}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-xl py-2 text-xs font-medium transition cursor-pointer",
                  rightTab === "settings"
                    ? "bg-white dark:bg-[#18181B] shadow-sm text-zinc-950 dark:text-white"
                    : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
                )}
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-500" />
                Model &amp; Tone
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
                  <div>
                    <label className="block text-xs font-medium mb-1">Switch LLM Model</label>
                    <select
                      value={editModelId}
                      onChange={(e) => setEditModelId(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] px-3 py-2 text-xs"
                    >
                      <option value="">-- Select saved model --</option>
                      {savedModels.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label} ({m.provider}: {m.model_name})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">Vector Database</label>
                    <select
                      value={editDbId}
                      onChange={(e) => setEditDbId(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] px-3 py-2 text-xs"
                    >
                      <option value="">Default Supabase pgvector</option>
                      {savedDatabases.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.label} ({d.vector_table_name})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] p-3.5 space-y-3">
                    <span className="text-xs font-semibold flex items-center gap-1.5">
                      <HeartHandshake className="h-3.5 w-3.5 text-emerald-500" />
                      Human Tone &amp; Temperature Controls
                    </span>

                    {[
                      { label: "Warmth", val: editWarmth, set: setEditWarmth, min: 10 },
                      { label: "Conciseness", val: editConciseness, set: setEditConciseness, min: 10 },
                      { label: "Politeness", val: editPoliteness, set: setEditPoliteness, min: 20 },
                    ].map((s) => (
                      <div key={s.label}>
                        <div className="flex justify-between text-[11px] mb-1">
                          <span className="text-zinc-500">{s.label}</span>
                          <span className="font-mono text-indigo-500">{s.val}%</span>
                        </div>
                        <input
                          type="range"
                          min={s.min}
                          max={100}
                          value={s.val}
                          onChange={(e) => s.set(Number(e.target.value))}
                          className="w-full cursor-pointer"
                        />
                      </div>
                    ))}

                    <label className="flex items-center justify-between pt-1 cursor-pointer">
                      <span className="text-[11px]">Show source citations</span>
                      <input
                        type="checkbox"
                        checked={editShowCitations}
                        onChange={(e) => setEditShowCitations(e.target.checked)}
                        className="h-3.5 w-3.5 accent-indigo-500"
                      />
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">Agent Name</label>
                    <input
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] px-3 py-2 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">Role Summary</label>
                    <input
                      type="text"
                      value={editRoleSummary}
                      onChange={(e) => setEditRoleSummary(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] px-3 py-2 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">System Instructions</label>
                    <textarea
                      rows={4}
                      required
                      value={editInstructions}
                      onChange={(e) => setEditInstructions(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] px-3 py-2 text-xs leading-relaxed"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">Guardrails</label>
                    <textarea
                      rows={3}
                      value={editRules}
                      onChange={(e) => setEditRules(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] px-3 py-2 text-xs leading-relaxed"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white transition cursor-pointer disabled:opacity-60"
                  >
                    {savingSettings ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Save className="h-3.5 w-3.5" />
                    )}
                    Save Inspector Changes
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
