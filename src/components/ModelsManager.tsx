"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Cpu,
  Database,
  KeyRound,
  Loader2,
  Plus,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { PROVIDER_PRESETS } from "@/lib/llm";
import type {
  DatabaseConnection,
  ModelConnection,
  ModelProvider,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import { useToast } from "./ToastProvider";

interface ModelsManagerProps {
  initialModels: ModelConnection[];
  initialDatabases: DatabaseConnection[];
}

export function ModelsManager({
  initialModels,
  initialDatabases,
}: ModelsManagerProps) {
  const { toast } = useToast();
  const [models, setModels] = useState<ModelConnection[]>(initialModels);
  const [provider, setProvider] = useState<ModelProvider>("gemini");
  const [label, setLabel] = useState("My Gemini Free Tier");
  const [modelName, setModelName] = useState("gemini-4-hydrogen");
  const [baseUrl, setBaseUrl] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testResult, setTestResult] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  const preset = PROVIDER_PRESETS.find((p) => p.id === provider) ?? PROVIDER_PRESETS[0];

  function handleProviderSelect(next: ModelProvider) {
    setProvider(next);
    setTestResult(null);
    const p = PROVIDER_PRESETS.find((x) => x.id === next);
    if (p) {
      setLabel(`My ${p.label}`);
      setModelName(p.models[0]?.id ?? "");
      setBaseUrl(p.defaultBaseUrl ?? "");
    }
  }

  async function handleTest() {
    if (!apiKey.trim()) {
      setTestResult({ type: "error", text: "Paste an API key first." });
      return;
    }
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/models/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          model_name: modelName,
          api_key: apiKey.trim(),
          base_url: baseUrl.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Connection test failed");
      setTestResult({ type: "ok", text: `Verified! "${data.replyPreview}"` });
      toast({ type: "success", title: "Model connection verified" });
    } catch (err) {
      setTestResult({
        type: "error",
        text: err instanceof Error ? err.message : "Test failed",
      });
    } finally {
      setTesting(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!apiKey.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/models", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: label.trim() || preset.label,
          provider,
          model_name: modelName,
          base_url: baseUrl.trim() || null,
          api_key: apiKey.trim(),
          embedding_provider: provider === "openai" ? "openai" : "gemini",
          embedding_model:
            provider === "openai" ? "text-embedding-3-small" : "gemini-embedding-001",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save key");
      setModels((prev) => [data.model, ...prev]);
      setApiKey("");
      setTestResult(null);
      toast({
        type: "success",
        title: "Model key encrypted & saved",
        description: `Stored securely with AES-256-GCM (••••${data.model.api_key_last4 || ""}).`,
      });
    } catch (err) {
      toast({
        type: "error",
        title: "Could not save key",
        description: err instanceof Error ? err.message : "Error",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="border-b border-slate-200 dark:border-white/10 pb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300 mb-2">
          4. Connect Your LLM Model (BYOM)
        </span>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
          Bring Your Own AI Model &amp; Keys
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
          Connect Gemini, Groq, OpenAI, or OpenRouter/Anthropic-compatible keys. Encrypted with
          AES-256-GCM and masked in all UI responses.
        </p>
      </div>

      {/* Add New Model Key Form */}
      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113] p-6 shadow-[0_4px_20px_-4px_rgba(14,165,233,0.06)] space-y-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <Plus className="h-4 w-4 text-sky-600" />
            Add New Model Connection
          </h2>
          <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            AES-256-GCM Vault
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {PROVIDER_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => handleProviderSelect(p.id)}
              className={cn(
                "text-left rounded-xl border p-3 transition cursor-pointer",
                provider === p.id
                  ? "border-sky-500 bg-sky-50 dark:bg-sky-500/10 ring-1 ring-sky-400/30"
                  : "border-slate-200 dark:border-white/10 bg-[#FAFBFD] dark:bg-[#18181B]"
              )}
            >
              <div className="text-xs font-semibold">{p.label}</div>
              <span className="mt-1 inline-block rounded bg-sky-100 dark:bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-medium text-sky-700 dark:text-sky-300">
                {p.badge}
              </span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">Connection Label</label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-[#FAFBFD] dark:bg-[#18181B] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Model</label>
            <select
              value={modelName}
              onChange={(e) => setModelName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-[#FAFBFD] dark:bg-[#18181B] px-3 py-2 text-xs"
            >
              {preset.models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label} ({m.note})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">API Key *</label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="password"
                required
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Paste your API key..."
                className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-[#FAFBFD] dark:bg-[#18181B] pl-8 pr-3 py-2 text-xs"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleTest}
              disabled={testing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-[#FAFBFD] dark:bg-[#18181B] px-3.5 py-2 text-xs font-medium cursor-pointer"
            >
              {testing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-sky-600" />
              )}
              Test Key
            </button>
            {testResult && (
              <span
                className={cn(
                  "inline-flex items-center gap-1 text-xs",
                  testResult.type === "ok" ? "text-emerald-600" : "text-rose-600"
                )}
              >
                {testResult.type === "ok" ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <AlertCircle className="h-3.5 w-3.5" />
                )}
                {testResult.text}
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={saving || !apiKey.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FF6B4A] via-[#F97316] to-[#A855F7] hover:opacity-95 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-orange-500/15 transition-all cursor-pointer disabled:opacity-50"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Encrypt &amp; Save Key
          </button>
        </div>
      </form>

      {/* Saved Connections */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <Cpu className="h-4 w-4 text-sky-600" />
          Saved Model Connections ({models.length})
        </h2>

        {models.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-white/15 bg-white dark:bg-[#111113] p-8 text-center text-xs text-slate-500">
            No LLM keys saved yet. Add a free Google Gemini or Groq key above.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {models.map((m) => (
              <div
                key={m.id}
                className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113] p-4 space-y-2 shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">{m.label}</span>
                  <span className="rounded-md bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-500/30 px-2 py-0.5 text-[10px] font-mono uppercase text-sky-700 dark:text-sky-300">
                    {m.provider}
                  </span>
                </div>
                <p className="text-xs font-mono text-slate-500">{m.model_name}</p>
                <p className="text-xs font-mono text-slate-600 dark:text-zinc-400">
                  Key: ••••••••{m.api_key_last4 || "****"}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Vector DBs */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <Database className="h-4 w-4 text-emerald-600" />
          Vector Memory Databases ({initialDatabases.length + 1})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-sky-200 dark:border-sky-500/30 bg-sky-50/60 dark:bg-sky-500/10 p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">Supabase Free Tier (pgvector)</span>
              <span className="rounded-full bg-emerald-100 text-emerald-700 px-2 py-0.5 text-[10px] font-semibold">
                Default Active
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-zinc-400">
              768-dim HNSW cosine index with strict per-user Row-Level Security.
            </p>
          </div>
          {initialDatabases.map((db) => (
            <div
              key={db.id}
              className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113] p-4"
            >
              <span className="text-sm font-semibold">{db.label}</span>
              <p className="mt-1 text-xs font-mono text-slate-500">
                {db.db_type} · table: {db.vector_table_name}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
