"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bot,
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

interface AgentBuilderFormProps {
  existingModels: ModelConnection[];
  existingDatabases: DatabaseConnection[];
}

export function AgentBuilderForm({
  existingModels,
  existingDatabases,
}: AgentBuilderFormProps) {
  const router = useRouter();
  const initialTpl = DEPARTMENT_TEMPLATES[0];

  // 1. Department & Identity
  const [department, setDepartment] = useState<DepartmentId>(initialTpl.id);
  const [customDepartment, setCustomDepartment] = useState("");
  const [name, setName] = useState(initialTpl.suggestedAgentName);
  const [roleSummary, setRoleSummary] = useState(initialTpl.roleSummary);
  const [systemInstructions, setSystemInstructions] = useState(initialTpl.systemInstructions);
  const [rules, setRules] = useState(initialTpl.rules);

  // 2. Conversational Style & Authenticity Engine
  const [toneWarmth, setToneWarmth] = useState(initialTpl.defaultTone.warmth);
  const [toneConciseness, setToneConciseness] = useState(initialTpl.defaultTone.conciseness);
  const [tonePoliteness, setTonePoliteness] = useState(initialTpl.defaultTone.politeness);
  const [showCitations, setShowCitations] = useState(true);

  // 3. BYOM (Model Connection)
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

  // 4. BYOD (Database Connection)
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

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeTemplate = getDepartmentTemplate(department);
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
      } else {
        setModelTestStatus({
          type: "ok",
          message: `Verified! Model replied: "${data.replyPreview}"`,
        });
      }
    } catch (err) {
      setModelTestStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Network error testing connection.",
      });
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
          message: `Connected & pgvector (${data.pgvectorVersion}) bootstrapped successfully!`,
        });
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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      let finalModelId: string | null = selectedModelId || null;

      if (modelMode === "new") {
        const effectiveModel = customModelName.trim() || modelName;
        if (!apiKey.trim()) {
          throw new Error("Please enter your AI model API key (e.g. free Google Gemini or Groq key).");
        }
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

      // Send user straight into the new agent's Memory tab so they can connect Google Drive immediately
      router.push(`/dashboard/agent/${agentData.agent.id}?tab=memory&created=1`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition mb-3"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Dashboard
          </Link>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            Create a Department AI Agent
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Configure your specialist&apos;s skills, human communication style, AI model, and vector
            memory store.
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* SECTION 1: Department Selection */}
        <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6">
          <div className="flex items-center gap-2.5 mb-1">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-semibold text-indigo-300">
              1
            </span>
            <h2 className="text-base font-semibold text-white">Select Department</h2>
          </div>
          <p className="text-xs text-zinc-400 mb-5 ml-8.5">
            Picking a department pre-fills a tailored prompt, guardrails, and recommended Google
            Drive memory structure that you can edit freely.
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
                      ? "border-indigo-500/60 bg-indigo-500/10 ring-1 ring-indigo-500/30"
                      : "border-white/[0.08] bg-[#0b0b0e] hover:border-white/20"
                  )}
                >
                  <span
                    className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${tpl.badgeClass}`}
                  >
                    {tpl.label}
                  </span>
                  <p className="mt-2 text-[11px] text-zinc-400 line-clamp-2 leading-relaxed">
                    {tpl.tagline}
                  </p>
                </button>
              );
            })}
          </div>

          {department === "Custom" && (
            <div className="mt-4">
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Custom Department / Team Name
              </label>
              <input
                type="text"
                value={customDepartment}
                onChange={(e) => setCustomDepartment(e.target.value)}
                placeholder="e.g. Engineering, Procurement, Real Estate, Personal Research"
                className="w-full rounded-xl border border-white/10 bg-[#0b0b0e] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-indigo-500/60 focus:outline-none"
              />
            </div>
          )}

          <div className="mt-4 rounded-xl border border-indigo-500/20 bg-indigo-500/[0.05] px-4 py-3 flex items-start gap-3">
            <FolderGit2 className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
            <div className="text-xs text-zinc-300 leading-relaxed">
              <span className="font-medium text-indigo-200">Recommended Drive Memory Setup:</span>{" "}
              {activeTemplate.recommendedMemorySetup}
            </div>
          </div>
        </section>

        {/* SECTION 2: Agent Identity & Custom Skills */}
        <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-semibold text-indigo-300">
              2
            </span>
            <h2 className="text-base font-semibold text-white">Agent Name, Skills & Rules</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Agent Name *
              </label>
              <div className="relative">
                <Bot className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ava — Enterprise Sales Specialist"
                  className="w-full rounded-xl border border-white/10 bg-[#0b0b0e] pl-9 pr-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-indigo-500/60 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Short Role Summary
              </label>
              <input
                type="text"
                value={roleSummary}
                onChange={(e) => setRoleSummary(e.target.value)}
                placeholder="What does this agent help your team or customers accomplish?"
                className="w-full rounded-xl border border-white/10 bg-[#0b0b0e] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-indigo-500/60 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Role Instructions & Skills *
            </label>
            <textarea
              required
              rows={4}
              value={systemInstructions}
              onChange={(e) => setSystemInstructions(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#0b0b0e] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-indigo-500/60 focus:outline-none leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Department Guardrails & Boundaries
            </label>
            <textarea
              rows={3}
              value={rules}
              onChange={(e) => setRules(e.target.value)}
              placeholder="Specific escalation paths, compliance boundaries, or formatting preferences..."
              className="w-full rounded-xl border border-white/10 bg-[#0b0b0e] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-indigo-500/60 focus:outline-none leading-relaxed"
            />
          </div>
        </section>

        {/* SECTION 3: Conversational Style & Authenticity Engine */}
        <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-xs font-semibold text-emerald-300">
                3
              </span>
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                Conversational Style & Authenticity Engine
                <HeartHandshake className="h-4 w-4 text-emerald-400" />
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-300">
              <Lock className="h-3 w-3" />
              Strict Data Grounding Always Active
            </span>
          </div>

          <p className="text-xs text-zinc-400 leading-relaxed">
            Every agent communicates with natural human warmth, empathy, and clarity—strictly
            grounded in your connected Google Drive memory with zero fabrication. Fine-tune the
            voice balance below:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-xl border border-white/[0.07] bg-[#0b0b0e] p-4">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-medium text-zinc-200">Warmth</span>
                <span className="font-mono text-indigo-300">{toneWarmth}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={toneWarmth}
                onChange={(e) => setToneWarmth(Number(e.target.value))}
                className="w-full cursor-pointer"
              />
              <div className="mt-1.5 flex justify-between text-[10px] text-zinc-500">
                <span>Composed</span>
                <span>Friendly & Warm</span>
              </div>
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-[#0b0b0e] p-4">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-medium text-zinc-200">Conciseness</span>
                <span className="font-mono text-indigo-300">{toneConciseness}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={toneConciseness}
                onChange={(e) => setToneConciseness(Number(e.target.value))}
                className="w-full cursor-pointer"
              />
              <div className="mt-1.5 flex justify-between text-[10px] text-zinc-500">
                <span>Detailed</span>
                <span>Crisp & Direct</span>
              </div>
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-[#0b0b0e] p-4">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-medium text-zinc-200">Politeness & Empathy</span>
                <span className="font-mono text-indigo-300">{tonePoliteness}%</span>
              </div>
              <input
                type="range"
                min={20}
                max={100}
                value={tonePoliteness}
                onChange={(e) => setTonePoliteness(Number(e.target.value))}
                className="w-full cursor-pointer"
              />
              <div className="mt-1.5 flex justify-between text-[10px] text-zinc-500">
                <span>Direct</span>
                <span>Highly Empathetic</span>
              </div>
            </div>
          </div>

          <label className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-[#0b0b0e] px-4 py-3 cursor-pointer">
            <div>
              <span className="text-xs font-medium text-white">
                Include unobtrusive source document citations
              </span>
              <p className="text-[11px] text-zinc-400">
                Displays verified document references like [Source: Employee Handbook] with
                clickable Drive links.
              </p>
            </div>
            <input
              type="checkbox"
              checked={showCitations}
              onChange={(e) => setShowCitations(e.target.checked)}
              className="h-4 w-4 rounded accent-indigo-500"
            />
          </label>
        </section>

        {/* SECTION 4: Bring Your Own AI Model (BYOM) */}
        <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-semibold text-indigo-300">
                4
              </span>
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                Bring Your Own AI Model (BYOM)
                <Cpu className="h-4 w-4 text-indigo-400" />
              </h2>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              AES-256-GCM Encrypted at Rest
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
                    ? "border-indigo-500/50 bg-indigo-500/15 text-indigo-200"
                    : "border-white/10 bg-[#0b0b0e] text-zinc-400 hover:text-white"
                )}
              >
                Use Saved Connection ({existingModels.length})
              </button>
              <button
                type="button"
                onClick={() => setModelMode("new")}
                className={cn(
                  "rounded-lg px-3.5 py-2 text-xs font-medium border transition cursor-pointer",
                  modelMode === "new"
                    ? "border-indigo-500/50 bg-indigo-500/15 text-indigo-200"
                    : "border-white/10 bg-[#0b0b0e] text-zinc-400 hover:text-white"
                )}
              >
                + Connect New AI Key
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
                      ? "border-indigo-500/60 bg-indigo-500/10"
                      : "border-white/[0.08] bg-[#0b0b0e] hover:border-white/20"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-white">{m.label}</span>
                    <span className="rounded bg-white/[0.06] px-2 py-0.5 text-[10px] font-mono uppercase text-zinc-300">
                      {m.provider}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-mono text-zinc-400">{m.model_name}</p>
                  <p className="mt-1.5 text-[11px] text-zinc-500">
                    Key ending in ••••{m.api_key_last4 || "****"} · Embeddings: {m.embedding_model}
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
                        ? "border-indigo-500/60 bg-indigo-500/10"
                        : "border-white/[0.08] bg-[#0b0b0e] hover:border-white/20"
                    )}
                  >
                    <div className="text-xs font-semibold text-white">{preset.label}</div>
                    <span className="mt-1 inline-block rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] text-emerald-300">
                      {preset.badge}
                    </span>
                  </button>
                ))}
              </div>

              <p className="text-xs text-zinc-400">{activeProviderPreset.freeTierNote}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Connection Label
                  </label>
                  <input
                    type="text"
                    value={modelLabel}
                    onChange={(e) => setModelLabel(e.target.value)}
                    placeholder="My Gemini Free Tier"
                    className="w-full rounded-xl border border-white/10 bg-[#0b0b0e] px-3.5 py-2.5 text-sm text-white focus:border-indigo-500/60 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Model Selection
                  </label>
                  <select
                    value={modelName}
                    onChange={(e) => setModelName(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#0b0b0e] px-3.5 py-2.5 text-sm text-white focus:border-indigo-500/60 focus:outline-none"
                  >
                    {activeProviderPreset.models.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label} — {m.note}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    API Key * (Encrypted before storage)
                  </label>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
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
                      className="w-full rounded-xl border border-white/10 bg-[#0b0b0e] pl-9 pr-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-indigo-500/60 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Custom Model ID (Optional override)
                  </label>
                  <input
                    type="text"
                    value={customModelName}
                    onChange={(e) => setCustomModelName(e.target.value)}
                    placeholder="Leave blank to use selected preset"
                    className="w-full rounded-xl border border-white/10 bg-[#0b0b0e] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-indigo-500/60 focus:outline-none"
                  />
                </div>
              </div>

              {(provider === "openai_compatible" || provider === "groq") && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                      API Base URL
                    </label>
                    <input
                      type="url"
                      value={baseUrl}
                      onChange={(e) => setBaseUrl(e.target.value)}
                      placeholder="https://api.groq.com/openai/v1"
                      className="w-full rounded-xl border border-white/10 bg-[#0b0b0e] px-3.5 py-2.5 text-sm text-white focus:border-indigo-500/60 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                      Gemini Embedding Key (Recommended for RAG with Groq/Custom LLM)
                    </label>
                    <input
                      type="password"
                      value={embeddingApiKey}
                      onChange={(e) => setEmbeddingApiKey(e.target.value)}
                      placeholder="AIzaSy... (optional if Gemini key already saved)"
                      className="w-full rounded-xl border border-white/10 bg-[#0b0b0e] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-indigo-500/60 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleTestModel}
                  disabled={testingModel}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] hover:bg-white/[0.08] px-3.5 py-2 text-xs font-medium text-zinc-200 transition cursor-pointer disabled:opacity-60"
                >
                  {testingModel ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                  )}
                  Test Live Model Connection
                </button>

                {modelTestStatus && (
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 text-xs",
                      modelTestStatus.type === "ok" ? "text-emerald-300" : "text-rose-300"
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

        {/* SECTION 5: Vector Database Connection (Default Free Tier Supabase OR BYOD) */}
        <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-semibold text-indigo-300">
              5
            </span>
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              Vector Memory Database (Default / BYOD)
              <Database className="h-4 w-4 text-emerald-400" />
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setDbMode("supabase_default")}
              className={cn(
                "text-left rounded-xl border p-4 transition cursor-pointer",
                dbMode === "supabase_default"
                  ? "border-emerald-500/50 bg-emerald-500/10"
                  : "border-white/[0.08] bg-[#0b0b0e] hover:border-white/20"
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-white">
                  Default Supabase pgvector
                </span>
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                  Free Tier · Ready
                </span>
              </div>
              <p className="mt-1.5 text-xs text-zinc-400">
                Zero setup required. Stores your Drive embeddings in RLS-isolated Supabase
                PostgreSQL with HNSW indexing.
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
                  ? "border-indigo-500/50 bg-indigo-500/10"
                  : "border-white/[0.08] bg-[#0b0b0e] hover:border-white/20"
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-white">
                  Bring Your Own Database (BYOD)
                </span>
                <span className="rounded-full bg-white/[0.07] px-2 py-0.5 text-[10px] text-zinc-300">
                  PostgreSQL + pgvector
                </span>
              </div>
              <p className="mt-1.5 text-xs text-zinc-400">
                Connect your own Neon, Supabase, RDS, or self-hosted PostgreSQL URI. Encrypted at
                rest.
              </p>
            </button>
          </div>

          {(dbMode === "existing" || dbMode === "custom_postgres") && (
            <div className="space-y-4 rounded-xl border border-white/[0.08] bg-[#0b0b0e] p-4">
              {existingDatabases.length > 0 && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setDbMode("existing")}
                    className={cn(
                      "rounded-lg px-3 py-1.5 text-xs font-medium border cursor-pointer",
                      dbMode === "existing"
                        ? "border-indigo-500/50 bg-indigo-500/15 text-indigo-200"
                        : "border-white/10 text-zinc-400"
                    )}
                  >
                    Saved Database ({existingDatabases.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setDbMode("custom_postgres")}
                    className={cn(
                      "rounded-lg px-3 py-1.5 text-xs font-medium border cursor-pointer",
                      dbMode === "custom_postgres"
                        ? "border-indigo-500/50 bg-indigo-500/15 text-indigo-200"
                        : "border-white/10 text-zinc-400"
                    )}
                  >
                    + New PostgreSQL URI
                  </button>
                </div>
              )}

              {dbMode === "existing" && existingDatabases.length > 0 ? (
                <select
                  value={selectedDbId}
                  onChange={(e) => setSelectedDbId(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#111114] px-3.5 py-2.5 text-sm text-white"
                >
                  {existingDatabases.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label} ({d.vector_table_name})
                    </option>
                  ))}
                </select>
              ) : (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1">
                        Connection Label
                      </label>
                      <input
                        type="text"
                        value={dbLabel}
                        onChange={(e) => setDbLabel(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-[#111114] px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1">
                        Vector Table Name
                      </label>
                      <input
                        type="text"
                        value={dbTableName}
                        onChange={(e) => setDbTableName(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-[#111114] px-3 py-2 text-sm text-white font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      PostgreSQL Connection URI (Encrypted with AES-256-GCM)
                    </label>
                    <input
                      type="password"
                      value={dbUri}
                      onChange={(e) => setDbUri(e.target.value)}
                      placeholder="postgresql://user:password@host:5432/dbname"
                      className="w-full rounded-xl border border-white/10 bg-[#111114] px-3 py-2 text-sm text-white font-mono"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 text-xs text-zinc-400">
                      <span>SSL Mode:</span>
                      <select
                        value={dbSslMode}
                        onChange={(e) => setDbSslMode(e.target.value as "require" | "disable")}
                        className="rounded-lg border border-white/10 bg-[#111114] px-2.5 py-1 text-xs text-white"
                      >
                        <option value="require">require (Recommended)</option>
                        <option value="disable">disable (Local DB)</option>
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={handleTestDatabase}
                      disabled={testingDb}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] hover:bg-white/[0.08] px-3.5 py-2 text-xs font-medium text-zinc-200 transition cursor-pointer disabled:opacity-60"
                    >
                      {testingDb ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Database className="h-3.5 w-3.5 text-emerald-400" />
                      )}
                      Verify & Bootstrap pgvector
                    </button>
                  </div>

                  {dbTestStatus && (
                    <p
                      className={cn(
                        "text-xs flex items-center gap-1.5",
                        dbTestStatus.type === "ok" ? "text-emerald-300" : "text-rose-300"
                      )}
                    >
                      {dbTestStatus.type === "ok" ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <AlertCircle className="h-3.5 w-3.5" />
                      )}
                      {dbTestStatus.message}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Submit */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-indigo-500/20 bg-indigo-500/[0.06] px-6 py-5">
          <div className="text-xs text-zinc-300">
            <span className="font-semibold text-white">Next step right after creation:</span> Click{" "}
            <span className="text-indigo-300 font-medium">&ldquo;Connect Your Memory&rdquo;</span>{" "}
            to select your Google Drive folders, Docs, or Sheets and test live in the Playground.
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 px-6 py-3 text-sm font-semibold text-white shadow-[0_0_28px_rgba(99,102,241,0.35)] transition cursor-pointer disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating Agent...
              </>
            ) : (
              <>
                Create Agent & Connect Memory
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
