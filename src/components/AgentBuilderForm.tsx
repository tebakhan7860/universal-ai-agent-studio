"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  Cpu,
  Database,
  FolderGit2,
  HeartHandshake,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { DEPARTMENT_TEMPLATES, getDepartmentTemplate } from "@/lib/departments";
import { PROVIDER_PRESETS } from "@/lib/llm";
import type {
  DatabaseConnection,
  DepartmentId,
  EmbeddingProvider,
  ModelConnection,
  ModelProvider,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import { useToast } from "./ToastProvider";

interface AgentBuilderFormProps {
  existingModels: ModelConnection[];
  existingDatabases: DatabaseConnection[];
}

export function AgentBuilderForm({
  existingModels,
  existingDatabases,
}: AgentBuilderFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const initialTpl = DEPARTMENT_TEMPLATES[0];

  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1: Department & Persona
  const [department, setDepartment] = useState<DepartmentId>(initialTpl.id);
  const [customDepartment, setCustomDepartment] = useState("");
  const [name, setName] = useState(initialTpl.suggestedAgentName);
  const [roleSummary, setRoleSummary] = useState(initialTpl.roleSummary);
  const [systemInstructions, setSystemInstructions] = useState(initialTpl.systemInstructions);
  const [rules, setRules] = useState(initialTpl.rules);
  const [toneWarmth, setToneWarmth] = useState(initialTpl.defaultTone.warmth);
  const [toneConciseness, setToneConciseness] = useState(initialTpl.defaultTone.conciseness);
  const [tonePoliteness, setTonePoliteness] = useState(initialTpl.defaultTone.politeness);
  const [showCitations, setShowCitations] = useState(true);

  // Step 2: BYOM & BYOD
  const [modelMode, setModelMode] = useState<"existing" | "new">(
    existingModels.length > 0 ? "existing" : "new"
  );
  const [selectedModelId, setSelectedModelId] = useState<string>(existingModels[0]?.id ?? "");
  const [provider, setProvider] = useState<ModelProvider>("gemini");
  const [modelLabel, setModelLabel] = useState("My Gemini Free Tier");
  const [modelName, setModelName] = useState("gemini-4-hydrogen");
  const [customModelName, setCustomModelName] = useState("");
  const [baseUrl, setBaseUrl] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [embeddingProvider, setEmbeddingProvider] = useState<EmbeddingProvider>("gemini");
  const [embeddingModel, setEmbeddingModel] = useState("gemini-embedding-001");
  const [embeddingApiKey, setEmbeddingApiKey] = useState("");
  const [testingModel, setTestingModel] = useState(false);
  const [modelTestStatus, setModelTestStatus] = useState<{
    type: "ok" | "error";
    message: string;
  } | null>(null);

  const [dbMode, setDbMode] = useState<"supabase_default" | "existing" | "custom_postgres">(
    "supabase_default"
  );
  const [selectedDbId, setSelectedDbId] = useState<string>(existingDatabases[0]?.id ?? "");
  const [dbLabel, setDbLabel] = useState("Custom PostgreSQL pgvector");
  const [dbUri, setDbUri] = useState("");
  const [dbSslMode, setDbSslMode] = useState<"require" | "disable">("require");
  const [dbTableName, setDbTableName] = useState("memory_chunks");
  const [testingDb, setTestingDb] = useState(false);
  const [dbTestStatus, setDbTestStatus] = useState<{
    type: "ok" | "error";
    message: string;
  } | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeProviderPreset =
    PROVIDER_PRESETS.find((p) => p.id === provider) ?? PROVIDER_PRESETS[0];

  function handleSelectDepartment(deptId: DepartmentId) {
    const tpl = getDepartmentTemplate(deptId);
    setDepartment(deptId);
    setName(tpl.suggestedAgentName);
    setRoleSummary(tpl.roleSummary);
    setSystemInstructions(tpl.systemInstructions);
    setRules(tpl.rules);
    setToneWarmth(tpl.defaultTone.warmth);
    setToneConciseness(tpl.defaultTone.conciseness);
    setTonePoliteness(tpl.defaultTone.politeness);
  }

  function handleProviderChange(nextProvider: ModelProvider) {
    setProvider(nextProvider);
    setModelTestStatus(null);
    const preset = PROVIDER_PRESETS.find((p) => p.id === nextProvider);
    if (preset) {
      setModelLabel(`My ${preset.label}`);
      setModelName(preset.models[0]?.id ?? "");
      setBaseUrl(preset.defaultBaseUrl ?? "");
      if (nextProvider === "openai") {
        setEmbeddingProvider("openai");
        setEmbeddingModel("text-embedding-3-small");
      } else {
        setEmbeddingProvider("gemini");
        setEmbeddingModel("gemini-embedding-001");
      }
    }
  }

  async function handleTestModel() {
    setModelTestStatus(null);
    const effectiveModel = customModelName.trim() || modelName;
    if (!apiKey.trim()) {
      setModelTestStatus({ type: "error", message: "Please paste your API key first." });
      return;
    }
    setTestingModel(true);
    try {
      const res = await fetch("/api/models/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          model_name: effectiveModel,
          api_key: apiKey.trim(),
          base_url: baseUrl.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setModelTestStatus({ type: "error", message: data.error || "Connection test failed." });
        toast({ type: "error", title: "Model test failed", description: data.error });
      } else {
        setModelTestStatus({
          type: "ok",
          message: `Verified! Model replied: "${data.replyPreview}"`,
        });
        toast({ type: "success", title: "Model connection verified" });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Network error testing connection.";
      setModelTestStatus({ type: "error", message: msg });
    } finally {
      setTestingModel(false);
    }
  }

  async function handleTestDatabase() {
    setDbTestStatus(null);
    if (!dbUri.trim()) {
      setDbTestStatus({ type: "error", message: "Please enter a PostgreSQL URI first." });
      return;
    }
    setTestingDb(true);
    try {
      const res = await fetch("/api/databases/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          connection_uri: dbUri.trim(),
          ssl_mode: dbSslMode,
          vector_table_name: dbTableName.trim() || "memory_chunks",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setDbTestStatus({ type: "error", message: data.error || "Database test failed." });
      } else {
        setDbTestStatus({
          type: "ok",
          message: `Connected & pgvector (${data.pgvectorVersion}) ready!`,
        });
        toast({ type: "success", title: "PostgreSQL pgvector verified" });
      }
    } catch (err) {
      setDbTestStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to verify database.",
      });
    } finally {
      setTestingDb(false);
    }
  }

  function validateStep(targetStep: 1 | 2 | 3) {
    setError(null);
    if (step === 1 && targetStep > 1) {
      if (name.trim().length < 2) {
        setError("Agent name must be at least 2 characters.");
        return;
      }
      if (systemInstructions.trim().length < 10) {
        setError("Please provide clear role instructions (at least 10 characters).");
        return;
      }
    }
    if (step === 2 && targetStep > 2) {
      if (modelMode === "new" && apiKey.trim().length < 8) {
        setError("Please enter a valid AI model API key (or choose an existing model).");
        return;
      }
      if (modelMode === "existing" && !selectedModelId) {
        setError("Please select a saved model connection.");
        return;
      }
    }
    setStep(targetStep);
  }

  async function handleLaunchAgent() {
    setError(null);
    setSubmitting(true);

    try {
      let finalModelId: string | null = selectedModelId || null;

      if (modelMode === "new") {
        const effectiveModel = customModelName.trim() || modelName;
        const modelRes = await fetch("/api/models", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            label: modelLabel.trim() || `${activeProviderPreset.label} (${effectiveModel})`,
            provider,
            model_name: effectiveModel,
            base_url: baseUrl.trim() || null,
            api_key: apiKey.trim(),
            embedding_provider: embeddingProvider,
            embedding_model: embeddingModel,
            embedding_api_key: embeddingApiKey.trim() || null,
          }),
        });
        const modelData = await modelRes.json();
        if (!modelRes.ok) {
          throw new Error(modelData.error || "Could not save AI model connection.");
        }
        finalModelId = modelData.model.id;
        toast({ type: "success", title: "API key encrypted & saved" });
      }

      let finalDbId: string | null = null;
      if (dbMode === "existing" && selectedDbId) {
        finalDbId = selectedDbId;
      } else if (dbMode === "custom_postgres") {
        if (!dbUri.trim()) {
          throw new Error("Please enter your custom PostgreSQL connection URI.");
        }
        const dbRes = await fetch("/api/databases", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            label: dbLabel.trim() || "Custom PostgreSQL",
            db_type: "custom_postgres",
            connection_uri: dbUri.trim(),
            ssl_mode: dbSslMode,
            vector_table_name: dbTableName.trim() || "memory_chunks",
          }),
        });
        const dbData = await dbRes.json();
        if (!dbRes.ok) {
          throw new Error(dbData.error || "Could not save custom database connection.");
        }
        finalDbId = dbData.database.id;
      }

      const finalDepartment =
        department === "Custom" && customDepartment.trim()
          ? customDepartment.trim()
          : department;

      const agentRes = await fetch("/api/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          department: finalDepartment,
          role_summary: roleSummary.trim() || null,
          system_instructions: systemInstructions.trim(),
          rules: rules.trim() || null,
          tone_warmth: toneWarmth,
          tone_conciseness: toneConciseness,
          tone_politeness: tonePoliteness,
          show_citations: showCitations,
          model_connection_id: finalModelId,
          database_connection_id: finalDbId,
        }),
      });

      const agentData = await agentRes.json();
      if (!agentRes.ok) {
        throw new Error(agentData.error || "Failed to create AI agent.");
      }

      toast({
        type: "success",
        title: "Agent created!",
        description: "Now connect a Google Drive folder or document in the Inspector.",
      });

      router.push(`/dashboard/agent/${agentData.agent.id}?tab=memory&created=1`);
      router.refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong.";
      setError(msg);
      toast({ type: "error", title: "Could not launch agent", description: msg });
    } finally {
      setSubmitting(false);
    }
  }

  const steps = [
    { num: 1 as const, title: "Department & Persona" },
    { num: 2 as const, title: "Model & Vector DB" },
    { num: 3 as const, title: "Review & Launch" },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-6">
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Command Center
        </Link>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
          Guided Agent Builder
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Launch a department-specific AI specialist in 3 guided steps.
        </p>
      </div>

      {/* 3-Step Stepper */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4 rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111113] p-3">
        {steps.map((s) => {
          const isCurrent = step === s.num;
          const isDone = step > s.num;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => validateStep(s.num)}
              className={cn(
                "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition cursor-pointer",
                isCurrent
                  ? "bg-indigo-500/12 border border-indigo-500/30 text-indigo-700 dark:text-indigo-200"
                  : isDone
                  ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                  : "border border-transparent text-zinc-500 hover:bg-zinc-100 dark:hover:bg-white/[0.04]"
              )}
            >
              <span
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                  isCurrent
                    ? "bg-indigo-500 text-white"
                    : isDone
                    ? "bg-emerald-500 text-white"
                    : "bg-zinc-200 dark:bg-white/10 text-zinc-600 dark:text-zinc-400"
                )}
              >
                {isDone ? <Check className="h-3.5 w-3.5" /> : s.num}
              </span>
              <span className="text-xs font-semibold truncate">{s.title}</span>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-500 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* STEP 1: Department Templates & Persona */}
      {step === 1 && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111113] p-6">
            <h2 className="text-sm font-semibold mb-1">Choose a Department Template</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-4">
              Click any card to auto-fill system instructions, guardrails, and tone presets.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {DEPARTMENT_TEMPLATES.map((tpl) => {
                const selected = department === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleSelectDepartment(tpl.id)}
                    className={cn(
                      "text-left rounded-xl border p-3.5 transition cursor-pointer",
                      selected
                        ? "border-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500/30"
                        : "border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] hover:border-indigo-500/40"
                    )}
                  >
                    <span
                      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${tpl.badgeClass}`}
                    >
                      {tpl.label}
                    </span>
                    <p className="mt-2 text-[11px] text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                      {tpl.tagline}
                    </p>
                  </button>
                );
              })}
            </div>

            {department === "Custom" && (
              <div className="mt-4">
                <label className="block text-xs font-medium mb-1.5">
                  Custom Department Name
                </label>
                <input
                  type="text"
                  value={customDepartment}
                  onChange={(e) => setCustomDepartment(e.target.value)}
                  placeholder="e.g. Engineering, Procurement, Personal Research"
                  className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090B] px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111113] p-6 space-y-4">
            <h2 className="text-sm font-semibold">Agent Name, Prompt &amp; Human Tone</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1.5">Agent Name *</label>
                <div className="relative">
                  <Bot className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090B] pl-9 pr-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1.5">Short Role Summary</label>
                <input
                  type="text"
                  value={roleSummary}
                  onChange={(e) => setRoleSummary(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090B] px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5">System Instructions *</label>
              <textarea
                rows={4}
                value={systemInstructions}
                onChange={(e) => setSystemInstructions(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090B] px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5">
                Department Rules &amp; Guardrails
              </label>
              <textarea
                rows={3}
                value={rules}
                onChange={(e) => setRules(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090B] px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none leading-relaxed"
              />
            </div>

            {/* Tone Sliders */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {[
                { label: "Warmth", value: toneWarmth, set: setToneWarmth, min: 10 },
                { label: "Conciseness", value: toneConciseness, set: setToneConciseness, min: 10 },
                { label: "Politeness", value: tonePoliteness, set: setTonePoliteness, min: 20 },
              ].map((slider) => (
                <div
                  key={slider.label}
                  className="rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] p-3.5"
                >
                  <div className="flex justify-between text-xs mb-2">
                    <span className="font-medium">{slider.label}</span>
                    <span className="font-mono text-indigo-500">{slider.value}%</span>
                  </div>
                  <input
                    type="range"
                    min={slider.min}
                    max={100}
                    value={slider.value}
                    onChange={(e) => slider.set(Number(e.target.value))}
                    className="w-full cursor-pointer"
                  />
                </div>
              ))}
            </div>

            <label className="flex items-center justify-between rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] px-4 py-3 cursor-pointer">
              <span className="text-xs font-medium">
                Include clickable Google Drive source citations in replies
              </span>
              <input
                type="checkbox"
                checked={showCitations}
                onChange={(e) => setShowCitations(e.target.checked)}
                className="h-4 w-4 rounded accent-indigo-500"
              />
            </label>
          </section>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => validateStep(2)}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-400 hover:to-violet-500 px-5 py-2.5 text-sm font-semibold text-white transition cursor-pointer"
            >
              Continue to Model &amp; DB
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: BYOM & Vector Database */}
      {step === 2 && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111113] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold flex items-center gap-2">
                <Cpu className="h-4 w-4 text-indigo-500" />
                Bring Your Own AI Model (BYOM)
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                AES-256-GCM Encrypted
              </span>
            </div>

            {existingModels.length > 0 && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setModelMode("existing")}
                  className={cn(
                    "rounded-lg px-3.5 py-2 text-xs font-medium border transition cursor-pointer",
                    modelMode === "existing"
                      ? "border-indigo-500 bg-indigo-500/12 text-indigo-600 dark:text-indigo-200"
                      : "border-zinc-200 dark:border-white/10 text-zinc-500"
                  )}
                >
                  Use Saved Key ({existingModels.length})
                </button>
                <button
                  type="button"
                  onClick={() => setModelMode("new")}
                  className={cn(
                    "rounded-lg px-3.5 py-2 text-xs font-medium border transition cursor-pointer",
                    modelMode === "new"
                      ? "border-indigo-500 bg-indigo-500/12 text-indigo-600 dark:text-indigo-200"
                      : "border-zinc-200 dark:border-white/10 text-zinc-500"
                  )}
                >
                  + Connect New Key
                </button>
              </div>
            )}

            {modelMode === "existing" && existingModels.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {existingModels.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedModelId(m.id)}
                    className={cn(
                      "text-left rounded-xl border p-4 transition cursor-pointer",
                      selectedModelId === m.id
                        ? "border-indigo-500 bg-indigo-500/10"
                        : "border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B]"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold">{m.label}</span>
                      <span className="rounded bg-indigo-500/10 px-2 py-0.5 text-[10px] font-mono uppercase text-indigo-500">
                        {m.provider}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-mono text-zinc-500">{m.model_name}</p>
                    <p className="mt-1 text-[11px] text-zinc-400">
                      Key ••••{m.api_key_last4 || "****"}
                    </p>
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {PROVIDER_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleProviderChange(preset.id)}
                      className={cn(
                        "text-left rounded-xl border p-3 transition cursor-pointer",
                        provider === preset.id
                          ? "border-indigo-500 bg-indigo-500/10"
                          : "border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B]"
                      )}
                    >
                      <div className="text-xs font-semibold">{preset.label}</div>
                      <span className="mt-1 inline-block rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-600 dark:text-emerald-300">
                        {preset.badge}
                      </span>
                    </button>
                  ))}
                </div>

                <p className="text-xs text-zinc-500">{activeProviderPreset.freeTierNote}</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1.5">Connection Label</label>
                    <input
                      type="text"
                      value={modelLabel}
                      onChange={(e) => setModelLabel(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090B] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5">Model Selection</label>
                    <select
                      value={modelName}
                      onChange={(e) => setModelName(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090B] px-3.5 py-2.5 text-sm"
                    >
                      {activeProviderPreset.models.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label} — {m.note}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5">API Key *</label>
                    <div className="relative">
                      <KeyRound className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                      <input
                        type="password"
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        placeholder={
                          provider === "gemini"
                            ? "AIzaSy..."
                            : provider === "groq"
                            ? "gsk_..."
                            : "sk-..."
                        }
                        className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090B] pl-9 pr-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5">
                      Custom Model ID (Optional)
                    </label>
                    <input
                      type="text"
                      value={customModelName}
                      onChange={(e) => setCustomModelName(e.target.value)}
                      placeholder="Leave blank to use preset"
                      className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090B] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                {(provider === "openai_compatible" || provider === "groq") && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium mb-1.5">API Base URL</label>
                      <input
                        type="url"
                        value={baseUrl}
                        onChange={(e) => setBaseUrl(e.target.value)}
                        className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090B] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1.5">
                        Gemini Embedding Key (for RAG)
                      </label>
                      <input
                        type="password"
                        value={embeddingApiKey}
                        onChange={(e) => setEmbeddingApiKey(e.target.value)}
                        placeholder="AIzaSy... (optional)"
                        className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090B] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleTestModel}
                    disabled={testingModel}
                    className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] px-3.5 py-2 text-xs font-medium transition cursor-pointer disabled:opacity-60"
                  >
                    {testingModel ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                    )}
                    Test Live Model Connection
                  </button>

                  {modelTestStatus && (
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 text-xs",
                        modelTestStatus.type === "ok" ? "text-emerald-500" : "text-rose-500"
                      )}
                    >
                      {modelTestStatus.type === "ok" ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <AlertCircle className="h-3.5 w-3.5" />
                      )}
                      {modelTestStatus.message}
                    </span>
                  )}
                </div>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111113] p-6 space-y-4">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <Database className="h-4 w-4 text-emerald-500" />
              Vector Memory Database (Default / BYOD)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDbMode("supabase_default")}
                className={cn(
                  "text-left rounded-xl border p-4 transition cursor-pointer",
                  dbMode === "supabase_default"
                    ? "border-emerald-500 bg-emerald-500/10"
                    : "border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B]"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">Default Supabase pgvector</span>
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-300">
                    Free Tier
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-500">
                  Zero setup. RLS-isolated PostgreSQL with HNSW indexing.
                </p>
              </button>

              <button
                type="button"
                onClick={() =>
                  setDbMode(existingDatabases.length > 0 ? "existing" : "custom_postgres")
                }
                className={cn(
                  "text-left rounded-xl border p-4 transition cursor-pointer",
                  dbMode === "custom_postgres" || dbMode === "existing"
                    ? "border-indigo-500 bg-indigo-500/10"
                    : "border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B]"
                )}
              >
                <span className="text-sm font-semibold">Bring Your Own PostgreSQL (BYOD)</span>
                <p className="mt-1 text-xs text-zinc-500">
                  Connect your own Neon, Supabase, or RDS URI.
                </p>
              </button>
            </div>

            {(dbMode === "existing" || dbMode === "custom_postgres") && (
              <div className="space-y-3 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] p-4">
                {dbMode === "existing" && existingDatabases.length > 0 ? (
                  <select
                    value={selectedDbId}
                    onChange={(e) => setSelectedDbId(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#09090B] px-3.5 py-2 text-sm"
                  >
                    {existingDatabases.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.label} ({d.vector_table_name})
                      </option>
                    ))}
                  </select>
                ) : (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={dbLabel}
                        onChange={(e) => setDbLabel(e.target.value)}
                        placeholder="Label"
                        className="rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#09090B] px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        value={dbTableName}
                        onChange={(e) => setDbTableName(e.target.value)}
                        placeholder="memory_chunks"
                        className="rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#09090B] px-3 py-2 text-sm font-mono"
                      />
                    </div>
                    <input
                      type="password"
                      value={dbUri}
                      onChange={(e) => setDbUri(e.target.value)}
                      placeholder="postgresql://user:password@host:5432/dbname"
                      className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#09090B] px-3 py-2 text-sm font-mono"
                    />
                    <div className="flex items-center justify-between">
                      <select
                        value={dbSslMode}
                        onChange={(e) => setDbSslMode(e.target.value as "require" | "disable")}
                        className="rounded-lg border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#09090B] px-2.5 py-1 text-xs"
                      >
                        <option value="require">SSL: require</option>
                        <option value="disable">SSL: disable</option>
                      </select>
                      <button
                        type="button"
                        onClick={handleTestDatabase}
                        disabled={testingDb}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#09090B] px-3 py-1.5 text-xs font-medium cursor-pointer"
                      >
                        {testingDb && <Loader2 className="h-3 w-3 animate-spin" />}
                        Verify pgvector
                      </button>
                    </div>
                    {dbTestStatus && (
                      <p
                        className={cn(
                          "text-xs",
                          dbTestStatus.type === "ok" ? "text-emerald-500" : "text-rose-500"
                        )}
                      >
                        {dbTestStatus.message}
                      </p>
                    )}
                  </>
                )}
              </div>
            )}
          </section>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-white/10 px-4 py-2.5 text-xs font-medium cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
            <button
              type="button"
              onClick={() => validateStep(3)}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              Review &amp; Launch
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Review & Launch */}
      {step === 3 && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111113] p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Ready to Launch</h2>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 px-3 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-300">
                <Lock className="h-3 w-3" />
                Grounding Guardrail Active
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] p-4 space-y-1">
                <span className="text-zinc-500">Agent &amp; Department</span>
                <p className="text-sm font-semibold">{name}</p>
                <p className="text-indigo-500 font-medium">
                  {department === "Custom" && customDepartment.trim()
                    ? customDepartment.trim()
                    : department}
                </p>
              </div>

              <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] p-4 space-y-1">
                <span className="text-zinc-500">AI Model &amp; Vector Store</span>
                <p className="text-sm font-semibold">
                  {modelMode === "existing"
                    ? existingModels.find((m) => m.id === selectedModelId)?.label || "Saved Model"
                    : `${activeProviderPreset.label} (${customModelName.trim() || modelName})`}
                </p>
                <p className="text-emerald-500 font-medium">
                  {dbMode === "supabase_default"
                    ? "Supabase Free Tier pgvector"
                    : "Custom PostgreSQL pgvector"}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-indigo-500/25 bg-indigo-500/[0.06] p-4 flex items-start gap-3 text-xs">
              <FolderGit2 className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">Next:</span> Right after launching, you&apos;ll
                land in the Split-Screen Playground where you can connect your Google Drive
                folder, Doc, or Sheet and start chatting live.
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <HeartHandshake className="h-4 w-4 text-emerald-500" />
              Warmth {toneWarmth}% · Conciseness {toneConciseness}% · Politeness {tonePoliteness}%
            </div>
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-white/10 px-4 py-2.5 text-xs font-medium cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleLaunchAgent}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-400 hover:to-violet-500 px-6 py-3 text-sm font-semibold text-white shadow-[0_0_28px_rgba(99,102,241,0.35)] transition cursor-pointer disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Launching Agent...
                </>
              ) : (
                <>
                  Launch Agent &amp; Connect Drive
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
