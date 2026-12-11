"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Bot,
  Check,
  Compass,
  GitMerge,
  Headset,
  Lightbulb,
  MessageSquare,
  Plus,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import type { Agent } from "@/lib/types";
import { cn } from "@/lib/utils";
import { DashboardAgentGrid } from "./DashboardAgentGrid";
import {
  AnthropicIcon,
  GeminiSparkleIcon,
  GroqBoltIcon,
  OpenAIIcon,
} from "./BrandIcons";

interface AIBuilderStudioProps {
  initialAgents: Agent[];
}

const ROLE_CARDS = [
  {
    id: "Support",
    label: "Customer Support",
    desc: "Answers customer questions politely using your help docs.",
    outcomes: ["24/7 Answers", "Polite Escalation"],
    Icon: Headset,
    iconStyle: "bg-[#FDF2F8] border-pink-200 text-pink-600",
  },
  {
    id: "Sales",
    label: "Sales & Lead Assistant",
    desc: "Explains plans, answers pricing questions, and captures leads.",
    outcomes: ["Lead Capture", "Pricing Guide"],
    Icon: TrendingUp,
    iconStyle: "bg-[#FFF7ED] border-[#FFE4D6] text-orange-600",
  },
  {
    id: "HR",
    label: "Team & HR Assistant",
    desc: "Helps teammates find policies, leave rules, and SOPs fast.",
    outcomes: ["Policy Q&A", "Team SOPs"],
    Icon: Users,
    iconStyle: "bg-emerald-50 border-emerald-200 text-emerald-600",
  },
  {
    id: "Operations",
    label: "Client Onboarding Guide",
    desc: "Walks new clients through setup checklists step-by-step.",
    outcomes: ["Step-by-Step", "Fast Onboarding"],
    Icon: Compass,
    iconStyle: "bg-sky-50 border-sky-200 text-sky-600",
  },
  {
    id: "Custom",
    label: "Use My Custom Idea",
    desc: "Shape a tailored AI helper around your own client brief.",
    outcomes: ["Custom Goal", "Tailored Flow"],
    Icon: Lightbulb,
    iconStyle: "bg-[#F5F3FF] border-[#F3E8FF] text-violet-600",
  },
];

const CAPABILITY_PILLS = [
  "Document Q&A",
  "Lead Capture",
  "Polite Escalation",
  "Step-by-Step Guides",
  "Multilingual Replies",
];

const TONES = ["Friendly & Warm", "Clear & Professional", "Short & Direct", "Empathetic"];

const MODEL_CHOICES = [
  { id: "gemini", name: "Google Gemini", tag: "Recommended", Icon: GeminiSparkleIcon },
  { id: "anthropic", name: "Claude", tag: "Detailed", Icon: AnthropicIcon },
  { id: "openai", name: "OpenAI", tag: "Balanced", Icon: OpenAIIcon },
  { id: "groq", name: "Groq", tag: "Ultra Fast", Icon: GroqBoltIcon },
];

function suggestFromIdea(idea: string) {
  const lower = idea.toLowerCase();
  if (lower.includes("sales") || lower.includes("pricing") || lower.includes("lead")) {
    return {
      role: "Sales",
      caps: ["Document Q&A", "Lead Capture"],
      tone: "Clear & Professional",
      model: "openai",
    };
  }
  if (lower.includes("hr") || lower.includes("employee") || lower.includes("policy")) {
    return {
      role: "HR",
      caps: ["Document Q&A", "Step-by-Step Guides"],
      tone: "Empathetic",
      model: "anthropic",
    };
  }
  if (lower.includes("onboard") || lower.includes("setup") || lower.includes("guide")) {
    return {
      role: "Operations",
      caps: ["Step-by-Step Guides", "Document Q&A"],
      tone: "Friendly & Warm",
      model: "gemini",
    };
  }
  if (lower.includes("support") || lower.includes("ticket") || lower.includes("help")) {
    return {
      role: "Support",
      caps: ["Document Q&A", "Polite Escalation"],
      tone: "Friendly & Warm",
      model: "gemini",
    };
  }
  return {
    role: "Custom",
    caps: ["Document Q&A", "Step-by-Step Guides"],
    tone: "Friendly & Warm",
    model: "gemini",
  };
}

export function AIBuilderStudio({ initialAgents }: AIBuilderStudioProps) {
  const searchParams = useSearchParams();
  const sectionParam = searchParams.get("section") || "merge";
  const ideaInputRef = useRef<HTMLInputElement | null>(null);

  const [clientIdea, setClientIdea] = useState("");
  const [autoSuggested, setAutoSuggested] = useState(false);
  const [selectedRole, setSelectedRole] = useState("Support");
  const [selectedCaps, setSelectedCaps] = useState<string[]>(["Document Q&A", "Polite Escalation"]);
  const [selectedTone, setSelectedTone] = useState("Friendly & Warm");
  const [selectedModel, setSelectedModel] = useState("gemini");
  const [strictFiles, setStrictFiles] = useState(true);
  const [mergedPreviewReady, setMergedPreviewReady] = useState(false);
  const [testQuestion, setTestQuestion] = useState("How can you help my clients today?");
  const [testReply, setTestReply] = useState<string | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const params = new URLSearchParams(window.location.search);
        const fromUrl = params.get("idea") || "";
        const fromStorage = window.localStorage.getItem("ai_builder_client_idea") || "";
        const idea = (fromUrl || fromStorage).trim();
        if (idea) {
          setClientIdea(idea);
          const s = suggestFromIdea(idea);
          setSelectedRole(s.role);
          setSelectedCaps(s.caps);
          setSelectedTone(s.tone);
          setSelectedModel(s.model);
          setAutoSuggested(true);
        }
      } catch {
        // ignore
      }
    });
  }, []);

  function applySuggestion(idea: string) {
    setClientIdea(idea);
    try {
      window.localStorage.setItem("ai_builder_client_idea", idea);
    } catch {
      // ignore
    }
    if (idea.trim()) {
      const s = suggestFromIdea(idea);
      setSelectedRole(s.role);
      setSelectedCaps(s.caps);
      setSelectedTone(s.tone);
      setSelectedModel(s.model);
      setAutoSuggested(true);
    } else {
      setAutoSuggested(false);
    }
  }

  function toggleCap(cap: string) {
    setSelectedCaps((prev) =>
      prev.includes(cap) ? prev.filter((c) => c !== cap) : [...prev, cap]
    );
  }

  function handleSelectRole(roleId: string) {
    setSelectedRole(roleId);
    if (roleId === "Custom") {
      ideaInputRef.current?.focus();
    }
  }

  function runMergePreview() {
    setMergedPreviewReady(true);
    const roleLabel = ROLE_CARDS.find((r) => r.id === selectedRole)?.label || selectedRole;
    const modelLabel = MODEL_CHOICES.find((m) => m.id === selectedModel)?.name || "Google Gemini";
    setTestReply(
      `Merged "${roleLabel}" with ${modelLabel} in a ${selectedTone.toLowerCase()} tone (${
        selectedCaps.length ? selectedCaps.join(", ") : "general assistance"
      })${strictFiles ? ", grounded strictly in your synced Knowledge Base files" : ""}. Ready to answer: "${testQuestion}"`
    );
  }

  const selectedRoleCard = ROLE_CARDS.find((r) => r.id === selectedRole) ?? ROLE_CARDS[0];
  const mergeHref = `/dashboard/create?department=${encodeURIComponent(selectedRole)}`;

  return (
    <div className="space-y-6">
      {/* Sub-Section Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: "merge", label: "Build & Merge" },
          { id: "behavior", label: "Role & Behavior" },
          { id: "preview", label: "Live Test Preview" },
        ].map((s) => (
          <Link
            key={s.id}
            href={`/dashboard/agents?section=${s.id}`}
            prefetch={true}
            className={cn(
              "rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all",
              sectionParam === s.id
                ? "border-transparent bg-brand-gradient text-white shadow-sm"
                : "border-[#FFE4D6] bg-white text-slate-700 hover:bg-pink-50"
            )}
          >
            {s.label}
          </Link>
        ))}
      </div>

      {/* Interactive Merge & Capability Builder */}
      <div className="rounded-3xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#111113] p-6 shadow-[0_10px_32px_-14px_rgba(236,72,153,0.12)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#1E1B2E] dark:text-white flex items-center gap-2">
              <GitMerge className="h-4 w-4 text-pink-600" />
              AI Agent Merge Studio
            </h2>
            <p className="text-xs text-slate-600 dark:text-zinc-400">
              Pick a role, choose an AI model, and merge your Knowledge Base into a live helper.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={runMergePreview}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-gradient hover:opacity-95 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-orange-500/15 cursor-pointer"
            >
              <GitMerge className="h-3.5 w-3.5" />
              Merge
            </button>
            <Link
              href={mergeHref}
              prefetch={true}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#FFE4D6] bg-[#FFFBF9] hover:bg-orange-50 px-4 py-2.5 text-xs font-semibold text-[#1E1B2E]"
            >
              <Plus className="h-3.5 w-3.5 text-orange-600" />
              Save &amp; Launch
            </Link>
          </div>
        </div>

        {mergedPreviewReady && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-800">
            <span>
              <strong>Merged Preview Active:</strong> {selectedRoleCard.label} +{" "}
              {MODEL_CHOICES.find((m) => m.id === selectedModel)?.name} ({selectedTone})
            </span>
            <Link href={mergeHref} className="font-bold text-emerald-700 underline">
              Save to Workspace →
            </Link>
          </div>
        )}

        {/* Client Idea Auto-Suggest Banner */}
        <div className="rounded-2xl border border-[#FFE4D6] bg-[#FFFBF9] p-3.5 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex items-center gap-2 shrink-0 text-xs font-bold text-orange-700">
            <Lightbulb className="h-4 w-4 text-orange-500" />
            Client Idea:
          </div>
          <input
            ref={ideaInputRef}
            type="text"
            value={clientIdea}
            onChange={(e) => applySuggestion(e.target.value)}
            placeholder="Describe your goal (e.g., Support helper for onboarding PDFs, Sales guide for pricing)..."
            className="flex-1 rounded-xl border border-[#FFE4D6] bg-white px-3 py-1.5 text-xs text-[#1E1B2E] focus:border-orange-400 focus:outline-none"
          />
          {autoSuggested && (
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 shrink-0">
              Auto-Suggested ✓
            </span>
          )}
        </div>

        {/* Step 1: Choose Your Agent's Role (5 Icon Cards with Selected State & Outcome Tags) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-[#1E1B2E] dark:text-white">
              Step 1: Choose Your Agent&apos;s Role
            </p>
            <span className="text-[11px] text-slate-500">
              Selected: <strong className="text-pink-600">{selectedRoleCard.label}</strong>
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {ROLE_CARDS.map((role) => {
              const Icon = role.Icon;
              const active = selectedRole === role.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => handleSelectRole(role.id)}
                  className={cn(
                    "rounded-2xl border p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-3",
                    active
                      ? "border-pink-400 bg-[#FDF2F8]/80 shadow-sm"
                      : "border-[#FFE4D6] bg-[#FFFBF9] hover:bg-pink-50/40"
                  )}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "flex h-9 w-9 items-center justify-center rounded-xl border",
                          role.iconStyle
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      {active && (
                        <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                          ✓ Selected
                        </span>
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#1E1B2E]">{role.label}</p>
                      <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                        {role.desc}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {role.outcomes.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-white border border-[#FFE4D6] px-2 py-0.5 text-[10px] font-semibold text-slate-600"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Select AI Model to Merge */}
        <div className="space-y-2.5">
          <p className="text-xs font-bold text-[#1E1B2E] dark:text-white">
            Step 2: Select AI Model to Merge
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {MODEL_CHOICES.map((m) => {
              const Icon = m.Icon;
              const active = selectedModel === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedModel(m.id)}
                  className={cn(
                    "rounded-2xl border p-3 flex items-center justify-between gap-2 text-left transition-all cursor-pointer",
                    active
                      ? "border-orange-400 bg-[#FFF7ED] shadow-2xs"
                      : "border-[#FFE4D6] bg-white hover:bg-[#FFFBF9]"
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white border border-[#FFE4D6]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#1E1B2E] truncate">{m.name}</p>
                      <p className="text-[10px] text-slate-500">{m.tag}</p>
                    </div>
                  </div>
                  {active && <Check className="h-3.5 w-3.5 text-orange-600 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Capabilities & Tone Sub-Settings */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-1">
          <div className="lg:col-span-6 rounded-2xl border border-[#FFE4D6] bg-[#FFFBF9] p-4 space-y-2.5">
            <p className="text-xs font-bold text-[#1E1B2E]">Capabilities</p>
            <div className="flex flex-wrap gap-2">
              {CAPABILITY_PILLS.map((cap) => {
                const active = selectedCaps.includes(cap);
                return (
                  <button
                    key={cap}
                    type="button"
                    onClick={() => toggleCap(cap)}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer",
                      active
                        ? "border-orange-300 bg-[#FFF7ED] text-orange-700"
                        : "border-[#FFE4D6] bg-white text-slate-600"
                    )}
                  >
                    {active && <Check className="h-3 w-3" />}
                    {cap}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-[#F3E8FF] bg-[#F5F3FF]/50 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-[#1E1B2E]">Tone &amp; Guardrails</p>
              <button
                type="button"
                onClick={() => setStrictFiles((v) => !v)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold cursor-pointer",
                  strictFiles
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-slate-200 bg-white text-slate-600"
                )}
              >
                <ShieldCheck className="h-3 w-3" />
                {strictFiles ? "Stick to Synced Files: ON" : "General + Files"}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {TONES.map((tone) => (
                <button
                  key={tone}
                  type="button"
                  onClick={() => setSelectedTone(tone)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-[11px] font-semibold cursor-pointer",
                    selectedTone === tone
                      ? "border-violet-400 bg-white text-violet-700 shadow-2xs"
                      : "border-[#F3E8FF] bg-white/70 text-slate-600"
                  )}
                >
                  {tone}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Realistic Live Test Preview */}
        <div className="rounded-2xl border border-[#FFE4D6] bg-[#FFFBF9] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-[#1E1B2E] flex items-center gap-1.5">
              <MessageSquare className="h-3.5 w-3.5 text-orange-500" />
              Live Test Preview
            </p>
            <span className="text-[11px] text-slate-500">Preview replies before publishing</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={testQuestion}
              onChange={(e) => setTestQuestion(e.target.value)}
              className="flex-1 rounded-xl border border-[#FFE4D6] bg-white px-3.5 py-2 text-xs text-[#1E1B2E] focus:border-orange-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={runMergePreview}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-gradient hover:opacity-95 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Test Reply
            </button>
          </div>

          <div className="rounded-2xl border border-[#FFE4D6] bg-white p-4 space-y-2.5">
            <div className="flex justify-end">
              <div className="rounded-2xl rounded-tr-sm bg-[#FFF7ED] border border-[#FFE4D6] px-3.5 py-2 text-xs text-[#1E1B2E] max-w-[80%]">
                {testQuestion}
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-gradient text-white">
                <Bot className="h-3.5 w-3.5" />
              </div>
              <div className="rounded-2xl rounded-tl-sm bg-[#FAF5F2] border border-[#FFE4D6] px-3.5 py-2 text-xs text-[#1E1B2E] max-w-[85%]">
                {testReply ||
                  `Ready! Click "Merge" or "Test Reply" to preview how ${selectedRoleCard.label} responds using ${
                    MODEL_CHOICES.find((m) => m.id === selectedModel)?.name || "Google Gemini"
                  }.`}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Existing Helpers Grid */}
      {initialAgents.length === 0 ? (
        <div className="rounded-3xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#111113] p-10 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FDF2F8] border border-pink-200 text-pink-600">
            <Bot className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-[#1E1B2E] dark:text-white">
            No AI Helpers created yet
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-zinc-400 max-w-md mx-auto">
            Click Save &amp; Launch above to publish your first AI helper.
          </p>
          <Link
            href={mergeHref}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-gradient hover:opacity-95 px-5 py-2.5 text-sm font-semibold text-white"
          >
            <Plus className="h-4 w-4" />
            Create Your First AI Helper
          </Link>
        </div>
      ) : (
        <DashboardAgentGrid initialAgents={initialAgents} />
      )}
    </div>
  );
}
