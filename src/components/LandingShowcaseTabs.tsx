"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Bot,
  CheckCircle2,
  Cpu,
  FileText,
  FolderGit2,
  Layers,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  User,
  Users,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

type ShowcaseTab = "workspace" | "playground" | "builder" | "admin";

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

const BUILDER_TEMPLATES = [
  {
    id: "Sales",
    name: "Ava — Sales SDR",
    badge: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-300 dark:border-blue-500/20",
    prompt:
      "Guide prospects with clarity and genuine helpfulness. Quote pricing, SLA tiers, and ROI case studies strictly from your connected Sales Drive folder.",
    tone: "Warmth 82% · Conciseness 68% · Politeness 88%",
  },
  {
    id: "Support",
    name: "Maya — Customer Support",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20",
    prompt:
      "Acknowledge customer urgency sincerely before walking through clear, step-by-step troubleshooting from verified Support SOPs.",
    tone: "Warmth 88% · Conciseness 65% · Politeness 95%",
  },
  {
    id: "HR",
    name: "Elena — HR Policy Partner",
    badge: "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/10 dark:text-violet-300 dark:border-violet-500/20",
    prompt:
      "Help employees understand leave policies, benefits enrollment, and onboarding steps strictly from the official Employee Handbook.",
    tone: "Warmth 85% · Conciseness 62% · Politeness 92%",
  },
  {
    id: "Marketing",
    name: "Chloe — Brand Marketer",
    badge: "bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-500/10 dark:text-pink-300 dark:border-pink-500/20",
    prompt:
      "Draft messaging and verify approved product claims using connected Brand Guidelines and Campaign Briefs—zero generic clichés.",
    tone: "Warmth 84% · Conciseness 66% · Politeness 85%",
  },
];

export function LandingShowcaseTabs() {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>("workspace");
  const [activeSourceId, setActiveSourceId] = useState<string>("sop");
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("Sales");

  const activeSource =
    PREVIEW_SOURCES.find((s) => s.id === activeSourceId) ?? PREVIEW_SOURCES[0];
  const selectedTemplate =
    BUILDER_TEMPLATES.find((t) => t.id === selectedTemplateId) ?? BUILDER_TEMPLATES[0];

  const tabs: Array<{ id: ShowcaseTab; label: string; icon: typeof Bot }> = [
    { id: "workspace", label: "User Workspace & Agents", icon: Bot },
    { id: "playground", label: "AI Playground + Drive RAG", icon: MessageSquareText },
    { id: "builder", label: "3-Step Agent Builder", icon: Layers },
    { id: "admin", label: "Super Admin Command Center", icon: ShieldCheck },
  ];

  return (
    <div id="live-demo" className="mt-12 space-y-4">
      {/* Interactive Panel Switcher Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition cursor-pointer",
                isActive
                  ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                  : "border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113] text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-[#18181B]"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Showcase Frame */}
      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113] shadow-xl overflow-hidden">
        {/* Window Chrome */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#141417] px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <span className="ml-2 text-xs font-medium text-slate-600 dark:text-zinc-300">
              {tabs.find((t) => t.id === activeTab)?.label} — Interactive Live Preview
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 dark:border-indigo-500/25 bg-indigo-50 dark:bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
            <Zap className="h-3 w-3" />⚡ Gemini 2.5 Flash • 0.4s
          </span>
        </div>

        {/* TAB 1: User Workspace & Agents */}
        {activeTab === "workspace" && (
          <div className="p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Department AI Agents (Multi-Tenant Workspace)
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Each agent runs on your own BYOM key and isolated Google Drive folders.
                </p>
              </div>
              <Link
                href="/signup"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white transition"
              >
                Launch / Sign Up Free
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  name: "Ava — Sales SDR",
                  dept: "Sales",
                  model: "Gemini",
                  modelId: "gemini-4-hydrogen",
                  drive: "📁 Sales_Playbooks (14 docs)",
                },
                {
                  name: "Maya — CX Support",
                  dept: "CX Support",
                  model: "Groq",
                  modelId: "llama-3.3-70b",
                  drive: "📁 Support_SOPs (22 docs)",
                },
                {
                  name: "Elena — HR Partner",
                  dept: "HR",
                  model: "OpenAI",
                  modelId: "gpt-4o-mini",
                  drive: "📁 Employee_Handbook (9 docs)",
                },
              ].map((card) => (
                <div
                  key={card.name}
                  className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#18181B] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-full border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-700 dark:text-indigo-300">
                      {card.dept}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      Live
                    </span>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {card.name}
                    </h4>
                    <p className="mt-1 text-xs text-slate-600 dark:text-zinc-400">
                      {card.drive}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-white/10 text-[11px]">
                    <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-zinc-300">
                      <Cpu className="h-3 w-3 text-indigo-600" />
                      {card.model} · {card.modelId}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: AI Playground + Drive RAG */}
        {activeTab === "playground" && (
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-7 p-5 sm:p-6 space-y-5 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-white/10">
              <div className="flex items-start justify-end gap-2.5">
                <div className="rounded-2xl rounded-br-sm bg-indigo-600 px-4 py-2.5 text-sm text-white shadow-xs max-w-md">
                  What is our Q4 refund &amp; onboarding policy?
                </div>
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300">
                  <User className="h-4 w-4" />
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="space-y-3 flex-1">
                  <div className="rounded-2xl rounded-bl-sm border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#18181B] px-4 py-3 text-sm text-slate-800 dark:text-zinc-200 leading-relaxed">
                    <p>
                      Happy to help! Here is our verified Q4 policy straight from your connected
                      Support &amp; Pricing docs:
                    </p>
                    <ul className="mt-2 space-y-1.5 list-disc list-inside text-[13px] text-slate-700 dark:text-zinc-300">
                      <li>
                        <strong>30-Day Full Refund:</strong> Monthly and annual customers can
                        request a 100% refund within 30 calendar days of activation.
                      </li>
                      <li>
                        <strong>14-Day Guided Onboarding:</strong> Q4 annual plans include a
                        dedicated Solutions Specialist kickoff and Drive sync check.
                      </li>
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-medium text-slate-500">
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
                            ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-200"
                            : "border-slate-200 dark:border-white/10 bg-white dark:bg-[#18181B] text-slate-700 dark:text-zinc-300"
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

            <div className="lg:col-span-5 bg-slate-50 dark:bg-[#0d0d10] p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-3">
                  <span className="inline-flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5 text-indigo-600" />
                    Verified Drive Excerpt
                  </span>
                  <span className="text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Grounded
                  </span>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113] p-4 space-y-2 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 dark:text-white">
                      {activeSource.label}
                    </span>
                    <span className="rounded bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 text-[10px] font-mono text-emerald-700 dark:text-emerald-400">
                      {activeSource.match}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                    &ldquo;{activeSource.excerpt}&rdquo;
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-indigo-200 dark:border-indigo-500/20 bg-indigo-50 dark:bg-indigo-500/[0.06] px-3.5 py-2.5 flex items-center gap-2 text-[11px] text-indigo-700 dark:text-indigo-200">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
                Click either Drive source pill to inspect the retrieved vector chunk.
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: 3-Step Agent Builder */}
        {activeTab === "builder" && (
          <div className="p-5 sm:p-6 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {BUILDER_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedTemplateId(tpl.id)}
                  className={cn(
                    "text-left rounded-xl border p-3.5 transition cursor-pointer",
                    selectedTemplateId === tpl.id
                      ? "border-indigo-600 bg-indigo-50/70 dark:bg-indigo-500/10 ring-1 ring-indigo-500/30"
                      : "border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#18181B]"
                  )}
                >
                  <span className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${tpl.badge}`}>
                    {tpl.id}
                  </span>
                  <p className="mt-2 text-xs font-semibold text-slate-900 dark:text-white">
                    {tpl.name}
                  </p>
                </button>
              ))}
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#18181B] p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-900 dark:text-white">
                  Auto-Populated System Prompt ({selectedTemplate.name})
                </span>
                <span className="text-[11px] font-mono text-indigo-600 dark:text-indigo-300">
                  {selectedTemplate.tone}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
                {selectedTemplate.prompt}
              </p>
            </div>
          </div>
        )}

        {/* TAB 4: Super Admin Command Center */}
        {activeTab === "admin" && (
          <div className="p-5 sm:p-6 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: "Total Users", val: "128", icon: Users },
                { label: "Active Agents", val: "312", icon: Bot },
                { label: "Synced Docs", val: "1,480", icon: FolderGit2 },
                { label: "Audit Events", val: "Live", icon: Activity },
              ].map((k) => {
                const Icon = k.icon;
                return (
                  <div
                    key={k.label}
                    className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#18181B] p-3.5"
                  >
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>{k.label}</span>
                      <Icon className="h-3.5 w-3.5 text-indigo-600" />
                    </div>
                    <p className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">
                      {k.val}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-white/10 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-[#18181B] border-b border-slate-200 dark:border-white/10 text-[11px] text-slate-500">
                    <tr>
                      <th className="px-3 py-2">User</th>
                      <th className="px-3 py-2">Plan</th>
                      <th className="px-3 py-2">Agents / Docs</th>
                      <th className="px-3 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                    <tr>
                      <td className="px-3 py-2 font-medium">alex@acme.io</td>
                      <td className="px-3 py-2">Pro</td>
                      <td className="px-3 py-2 font-mono">4 / 38</td>
                      <td className="px-3 py-2 text-emerald-600 font-semibold">Active</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-medium">sara@northstar.co</td>
                      <td className="px-3 py-2">Free</td>
                      <td className="px-3 py-2 font-mono">2 / 12</td>
                      <td className="px-3 py-2 text-emerald-600 font-semibold">Active</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#18181B] p-3.5 space-y-2 text-xs">
                <p className="font-semibold text-slate-900 dark:text-white">Live Audit Feed</p>
                <div className="text-[11px] text-slate-600 dark:text-zinc-300 space-y-1.5">
                  <p>• <span className="font-mono text-indigo-600">drive_synced</span> — Sales_Playbooks (128 chunks)</p>
                  <p>• <span className="font-mono text-indigo-600">agent_created</span> — Maya (CX Support)</p>
                  <p>• <span className="font-mono text-indigo-600">model_key_added</span> — Gemini (••••8a2f)</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
