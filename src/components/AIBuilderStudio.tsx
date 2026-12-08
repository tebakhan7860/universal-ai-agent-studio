"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Bot,
  Check,
  GitMerge,
  MessageSquare,
  Plus,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { Agent } from "@/lib/types";
import { cn } from "@/lib/utils";
import { DashboardAgentGrid } from "./DashboardAgentGrid";

interface AIBuilderStudioProps {
  initialAgents: Agent[];
}

const ROLE_BLOCKS = [
  { id: "Support", label: "Support Helper", desc: "Answers customer questions politely" },
  { id: "Sales", label: "Sales Guide", desc: "Explains pricing & captures leads" },
  { id: "HR", label: "HR Buddy", desc: "Helps teammates with policies & leave" },
  { id: "Operations", label: "Onboarding Coach", desc: "Guides new clients step-by-step" },
];

const CAPABILITY_PILLS = [
  "Document Q&A",
  "Lead Capture",
  "Polite Escalation",
  "Step-by-Step Guides",
  "Multilingual Replies",
];

const TONES = ["Friendly & Warm", "Clear & Professional", "Short & Direct", "Empathetic"];

export function AIBuilderStudio({ initialAgents }: AIBuilderStudioProps) {
  const [selectedRole, setSelectedRole] = useState("Support");
  const [selectedCaps, setSelectedCaps] = useState<string[]>(["Document Q&A", "Polite Escalation"]);
  const [selectedTone, setSelectedTone] = useState("Friendly & Warm");
  const [strictFiles, setStrictFiles] = useState(true);
  const [testQuestion, setTestQuestion] = useState("How can you help my clients today?");
  const [testReply, setTestReply] = useState<string | null>(null);

  function toggleCap(cap: string) {
    setSelectedCaps((prev) =>
      prev.includes(cap) ? prev.filter((c) => c !== cap) : [...prev, cap]
    );
  }

  function runPreviewTest() {
    setTestReply(
      `[${selectedRole} · ${selectedTone}] Hi! I'm ready to help using ${
        selectedCaps.length ? selectedCaps.join(", ") : "your workspace"
      }${strictFiles ? " (sticking strictly to your synced files)" : ""}. Ask me anything about "${testQuestion}"!`
    );
  }

  const mergeHref = `/dashboard/create?department=${encodeURIComponent(selectedRole)}`;

  return (
    <div className="space-y-6">
      {/* Interactive Merge & Capability Builder */}
      <div className="rounded-3xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#111113] p-6 shadow-[0_10px_32px_-14px_rgba(236,72,153,0.12)] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#1E1B2E] dark:text-white flex items-center gap-2">
              <GitMerge className="h-4 w-4 text-pink-600" />
              Capability Blocks &amp; Merge Studio
            </h2>
            <p className="text-xs text-slate-600 dark:text-zinc-400">
              Select a role, capabilities, and tone—then click Merge to create your AI helper.
            </p>
          </div>
          <Link
            href={mergeHref}
            prefetch={true}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-gradient hover:opacity-95 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-orange-500/15"
          >
            <GitMerge className="h-3.5 w-3.5" />
            Merge &amp; Create Helper
          </Link>
        </div>

        {/* Role Blocks */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {ROLE_BLOCKS.map((role) => {
            const active = selectedRole === role.id;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => setSelectedRole(role.id)}
                className={cn(
                  "rounded-2xl border p-3.5 text-left transition-all cursor-pointer",
                  active
                    ? "border-pink-400 bg-[#FDF2F8] shadow-2xs"
                    : "border-[#FFE4D6] bg-[#FFFBF9] hover:bg-pink-50/40"
                )}
              >
                <p className="text-xs font-bold text-[#1E1B2E]">{role.label}</p>
                <p className="text-[11px] text-slate-600 mt-0.5">{role.desc}</p>
              </button>
            );
          })}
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

        {/* Live Agent Test Sub-Panel */}
        <div className="rounded-2xl border border-[#FFE4D6] bg-[#FFFBF9] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-[#1E1B2E] flex items-center gap-1.5">
              <MessageSquare className="h-3.5 w-3.5 text-orange-500" />
              Live Helper Preview Test
            </p>
            <span className="text-[11px] text-slate-500">Try how your merged settings sound</span>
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
              onClick={runPreviewTest}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-gradient hover:opacity-95 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Test Reply
            </button>
          </div>
          {testReply && (
            <div className="rounded-xl border border-pink-200 bg-white p-3 text-xs text-[#1E1B2E]">
              {testReply}
            </div>
          )}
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
            Click Merge &amp; Create Helper above to launch your first AI helper.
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
