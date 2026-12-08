"use client";

import { useState } from "react";
import { Bot, CheckCircle2, FileText, Sparkles, User, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

const PREVIEW_SOURCES = [
  {
    id: "sop",
    label: "📄 Onboarding_SOP_2026.pdf",
    match: "96% match",
    excerpt:
      "Section 4.2 (White-Glove Onboarding): All Q4 annual plans include a 14-day guided kickoff with a dedicated Solutions Specialist and Drive folder sync verification.",
  },
  {
    id: "pricing",
    label: "📄 Pricing_Playbook.docx",
    match: "93% match",
    excerpt:
      "Q4 Refund Guarantee: Customers on monthly or annual tiers may request a 100% no-questions-asked refund within 30 calendar days of initial activation.",
  },
];

export function LandingInteractivePreview() {
  const [activeSourceId, setActiveSourceId] = useState<string>("sop");
  const activeSource =
    PREVIEW_SOURCES.find((s) => s.id === activeSourceId) ?? PREVIEW_SOURCES[0];

  return (
    <div
      id="live-demo"
      className="mt-14 rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111113] shadow-2xl overflow-hidden"
    >
      {/* Window Chrome */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#141417] px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
          <span className="ml-2 text-xs font-medium text-zinc-600 dark:text-zinc-300">
            Maya — CX Support Specialist · Live RAG Preview
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-600 dark:text-indigo-300">
          <Zap className="h-3 w-3" />⚡ Gemini 2.5 Flash • 0.4s
        </span>
      </div>

      {/* Split Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Chat Conversation */}
        <div className="lg:col-span-7 p-5 sm:p-6 space-y-5 border-b lg:border-b-0 lg:border-r border-zinc-200 dark:border-white/10">
          <div className="flex items-start justify-end gap-2.5">
            <div className="rounded-2xl rounded-br-sm bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-2.5 text-sm text-white shadow-sm max-w-md">
              What is our Q4 refund &amp; onboarding policy?
            </div>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
              <User className="h-4 w-4" />
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-sm">
              <Bot className="h-4 w-4" />
            </div>
            <div className="space-y-3 flex-1">
              <div className="rounded-2xl rounded-bl-sm border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] px-4 py-3 text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed">
                <p>
                  Happy to help! Here is our verified Q4 policy straight from your connected
                  Support &amp; Pricing docs:
                </p>
                <ul className="mt-2.5 space-y-1.5 list-disc list-inside text-[13px] text-zinc-700 dark:text-zinc-300">
                  <li>
                    <strong>30-Day Full Refund:</strong> Monthly and annual customers can request
                    a 100% refund within 30 calendar days of activation.
                  </li>
                  <li>
                    <strong>14-Day Guided Onboarding:</strong> Q4 annual plans include a dedicated
                    Solutions Specialist kickoff and Drive memory sync check.
                  </li>
                </ul>
              </div>

              {/* Clickable Google Drive Source Pills */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  Sources Retrieved:
                </span>
                {PREVIEW_SOURCES.map((src) => (
                  <button
                    key={src.id}
                    type="button"
                    onClick={() => setActiveSourceId(src.id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition cursor-pointer",
                      activeSourceId === src.id
                        ? "border-indigo-500/50 bg-indigo-500/12 text-indigo-700 dark:text-indigo-200"
                        : "border-zinc-200 dark:border-white/10 bg-white dark:bg-[#18181B] text-zinc-600 dark:text-zinc-300 hover:border-indigo-400/40"
                    )}
                  >
                    <span>{src.label}</span>
                    <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400">
                      {src.match}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Grounded Source Inspector */}
        <div className="lg:col-span-5 bg-zinc-50/70 dark:bg-[#0d0d10] p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-3">
              <span className="inline-flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 text-indigo-500" />
                Verified Drive Excerpt
              </span>
              <span className="text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Grounded
              </span>
            </div>

            <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111113] p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-zinc-900 dark:text-white">
                  {activeSource.label}
                </span>
                <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-mono text-emerald-600 dark:text-emerald-400">
                  {activeSource.match}
                </span>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                &ldquo;{activeSource.excerpt}&rdquo;
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/[0.06] px-3.5 py-2.5 flex items-center gap-2 text-[11px] text-indigo-700 dark:text-indigo-200">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
            Click either Drive source pill on the left to inspect its retrieved vector chunk.
          </div>
        </div>
      </div>
    </div>
  );
}
