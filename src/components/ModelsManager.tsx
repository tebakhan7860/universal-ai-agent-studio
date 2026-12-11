"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Cpu,
  Database,
  KeyRound,
  Loader2,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { PROVIDER_PRESETS } from "@/lib/llm";
import type {
  DatabaseConnection,
  ModelConnection,
  ModelProvider,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import { useToast } from "./ToastProvider";
import {
  AnthropicIcon,
  GeminiSparkleIcon,
  GroqBoltIcon,
  OpenAIIcon,
} from "./BrandIcons";

interface ModelsManagerProps {
  initialModels: ModelConnection[];
  initialDatabases: DatabaseConnection[];
}

export function ModelsManager({
  initialModels,
  initialDatabases,
}: ModelsManagerProps) {
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const sectionParam = searchParams.get("section") || "providers";
  const [models, setModels] = useState<ModelConnection[]>(initialModels);
  const [provider, setProvider] = useState<ModelProvider>("gemini");
  const [label, setLabel] = useState("My Gemini Free Tier");
  const [modelName, setModelName] = useState("gemini-4-hydrogen");
  const [baseUrl, setBaseUrl] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [fallbackEnabled, setFallbackEnabled] = useState(true);
  const [fallbackProvider, setFallbackProvider] = useState("groq");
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
        description: `Stored safely in your encrypted vault (••••${data.model.api_key_last4 || ""}).`,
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

  function renderProviderIcon(id: string) {
    if (id === "gemini") return <GeminiSparkleIcon className="h-5 w-5 shrink-0" />;
    if (id === "groq") return <GroqBoltIcon className="h-5 w-5 shrink-0" />;
    if (id === "openai") return <OpenAIIcon className="h-5 w-5 shrink-0" />;
    return <AnthropicIcon className="h-5 w-5 shrink-0" />;
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="border-b border-[#FFE4D6] dark:border-white/10 pb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF7ED] dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300 mb-2">
          Connect AI Models
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-[#1E1B2E] dark:text-white">
          Connect AI Models
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
          Pick Gemini, Groq, OpenAI, or Claude, verify your key, and set a backup model.
        </p>
      </div>

      {/* Sub-Section Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: "providers", label: "AI Providers" },
          { id: "backup", label: "Backup Model" },
          { id: "status", label: "Connection Status" },
        ].map((s) => (
          <Link
            key={s.id}
            href={`/dashboard/models?section=${s.id}`}
            prefetch={true}
            className={cn(
              "rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all",
              sectionParam === s.id
                ? "border-transparent bg-brand-gradient text-white shadow-sm"
                : "border-[#FFE4D6] bg-white text-slate-700 hover:bg-amber-50"
            )}
          >
            {s.label}
          </Link>
        ))}
      </div>

      {/* Backup / Fallback Model Toggle */}
      <div className="rounded-2xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#111113] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
        <div>
          <p className="text-xs font-bold text-[#1E1B2E] dark:text-white">
            Backup / Fallback Model
          </p>
          <p className="text-[11px] text-slate-500">
            Automatically switch to a backup model if your primary provider hits a limit.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <select
            value={fallbackProvider}
            onChange={(e) => setFallbackProvider(e.target.value)}
            disabled={!fallbackEnabled}
            className="rounded-xl border border-[#FFE4D6] bg-[#FFFBF9] px-3 py-1.5 text-xs font-semibold text-[#1E1B2E] disabled:opacity-50"
          >
            <option value="groq">Groq (Fast Backup)</option>
            <option value="gemini">Google Gemini</option>
            <option value="openai">OpenAI</option>
            <option value="anthropic">Claude</option>
          </select>
          <button
            type="button"
            onClick={() => setFallbackEnabled((v) => !v)}
            className={cn(
              "rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors",
              fallbackEnabled
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-slate-200 bg-slate-50 text-slate-600"
            )}
          >
            {fallbackEnabled ? "Backup ON" : "Backup OFF"}
          </button>
        </div>
      </div>

      {/* Add New Model Key Form */}
      <form
        onSubmit={handleSave}
        className="rounded-3xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#111113] p-6 shadow-[0_10px_32px_-14px_rgba(249,115,22,0.12)] space-y-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold flex items-center gap-2 text-[#1E1B2E] dark:text-white">
            <Plus className="h-4 w-4 text-orange-500" />
            Add New Model Connection
          </h2>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2.5 py-0.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            Encrypted Private Vault
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {PROVIDER_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => handleProviderSelect(p.id)}
              className={cn(
                "text-left rounded-2xl border p-3.5 transition cursor-pointer flex items-start gap-3",
                provider === p.id
                  ? "border-orange-400 bg-[#FFF7ED] dark:bg-orange-500/10 ring-1 ring-orange-400/30"
                  : "border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#18181B] hover:bg-orange-50/40"
              )}
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white border border-[#FFE4D6] shadow-2xs">
                {renderProviderIcon(p.id)}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#1E1B2E] dark:text-white truncate">
                  {p.label}
                </div>
                <span className="mt-1 inline-block rounded-full bg-white border border-[#FFE4D6] px-2 py-0.5 text-[10px] font-semibold text-orange-700">
                  {p.badge}
                </span>
              </div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1 text-slate-700 dark:text-zinc-300">
              Connection Label
            </label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="w-full rounded-xl border border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#18181B] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1 text-slate-700 dark:text-zinc-300">
              Model
            </label>
            <select
              value={modelName}
              onChange={(e) => setModelName(e.target.value)}
              className="w-full rounded-xl border border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#18181B] px-3 py-2 text-xs"
            >
              {preset.models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label} ({m.note})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1 text-slate-700 dark:text-zinc-300">
              API Key *
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="password"
                required
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Paste your API key..."
                className="w-full rounded-xl border border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#18181B] pl-8 pr-3 py-2 text-xs"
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#18181B] hover:bg-orange-50 px-3.5 py-2 text-xs font-semibold text-[#1E1B2E] cursor-pointer"
            >
              {testing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <GeminiSparkleIcon className="h-3.5 w-3.5" />
              )}
              Test Connection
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
            className="inline-flex items-center gap-2 rounded-xl bg-brand-gradient hover:opacity-95 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-orange-500/15 transition-all cursor-pointer disabled:opacity-50"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Save Model Key
          </button>
        </div>
      </form>

      {/* Saved Connections */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold flex items-center gap-2 text-[#1E1B2E] dark:text-white">
          <Cpu className="h-4 w-4 text-orange-500" />
          Connected Models ({models.length})
        </h2>

        {models.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#FFE4D6] dark:border-white/15 bg-white dark:bg-[#111113] p-8 text-center text-xs text-slate-500">
            No model keys saved yet. Add a free Google Gemini or Groq key above.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {models.map((m) => (
              <div
                key={m.id}
                className="rounded-2xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#111113] p-4 space-y-2 shadow-2xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {renderProviderIcon(m.provider)}
                    <span className="text-sm font-bold truncate">{m.label}</span>
                  </div>
                  <span className="rounded-full bg-[#FFF7ED] dark:bg-orange-500/15 border border-[#FFE4D6] dark:border-orange-500/30 px-2 py-0.5 text-[10px] font-bold uppercase text-orange-700 dark:text-orange-300">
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

      {/* Built-in Smart Memory */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold flex items-center gap-2 text-[#1E1B2E] dark:text-white">
          <Database className="h-4 w-4 text-emerald-600" />
          Workspace Memory Storage ({initialDatabases.length + 1})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-500/10 p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#1E1B2E] dark:text-white">
                Built-in Smart Memory
              </span>
              <span className="rounded-full bg-emerald-100 text-emerald-700 px-2.5 py-0.5 text-[10px] font-bold">
                Default Active
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-zinc-400">
              Automatically stores your synced Drive documents privately for your account.
            </p>
          </div>
          {initialDatabases.map((db) => (
            <div
              key={db.id}
              className="rounded-2xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#111113] p-4"
            >
              <span className="text-sm font-bold">{db.label}</span>
              <p className="mt-1 text-xs font-mono text-slate-500">
                {db.db_type} · Custom Private Storage
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
