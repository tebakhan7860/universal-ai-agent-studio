"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bot,
  CheckCircle2,
  Cpu,
  Database,
  FileText,
  FolderGit2,
  LayoutDashboard,
  MessageSquareText,
  Share2,
  Sparkles,
  User,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

type ModuleTab =
  | "overview"
  | "knowledge"
  | "agents"
  | "models"
  | "channels"
  | "analytics";

const PREVIEW_SOURCES = [
  {
    id: "sop",
    label: "📄 Onboarding_SOP_2026.pdf",
    match: "96% match",
    excerpt:
      "Section 4.2 (White-Glove Onboarding): Annual plans include a 14-day guided kickoff with a dedicated Solutions Specialist and Google Drive sync check.",
  },
  {
    id: "pricing",
    label: "📄 Pricing_Playbook.docx",
    match: "93% match",
    excerpt:
      "Q4 Refund Guarantee: Customers on monthly or annual tiers may request a 100% no-questions-asked refund within 30 calendar days of activation.",
  },
];

export function LandingShowcaseTabs() {
  const [activeTab, setActiveTab] = useState<ModuleTab>("overview");
  const [activeSourceId, setActiveSourceId] = useState<string>("sop");

  const activeSource =
    PREVIEW_SOURCES.find((s) => s.id === activeSourceId) ?? PREVIEW_SOURCES[0];

  const tabs: Array<{ num: string; id: ModuleTab; label: string; icon: typeof Bot }> = [
    { num: "1", id: "overview", label: "Overview", icon: LayoutDashboard },
    { num: "2", id: "knowledge", label: "Knowledge Base", icon: Database },
    { num: "3", id: "agents", label: "AI Agents", icon: Bot },
    { num: "4", id: "models", label: "Connect LLM Model", icon: Cpu },
    { num: "5", id: "channels", label: "Channels", icon: Share2 },
    { num: "6", id: "analytics", label: "Reports & Analytics", icon: BarChart3 },
  ];

  return (
    <div id="live-demo" className="mt-12 space-y-4">
      {/* 6-Module Interactive Tabs */}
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
                "inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer",
                isActive
                  ? "border-sky-600 bg-sky-600 text-white shadow-[0_4px_14px_rgba(2,132,199,0.25)]"
                  : "border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113] text-slate-700 dark:text-zinc-300 hover:bg-sky-50 hover:border-sky-200 hover:text-sky-700"
              )}
            >
              <span
                className={cn(
                  "flex h-4.5 w-4.5 items-center justify-center rounded text-[10px] font-bold",
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-sky-50 dark:bg-white/10 text-sky-700 dark:text-sky-300"
                )}
              >
                {tab.num}
              </span>
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Showcase Frame */}
      <div className="rounded-2xl border border-sky-200/80 dark:border-white/10 bg-white dark:bg-[#111113] shadow-[0_12px_40px_-12px_rgba(14,165,233,0.16)] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-white/10 bg-[#FAFBFD] dark:bg-[#141417] px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <span className="ml-2 text-xs font-semibold text-slate-700 dark:text-zinc-300">
              {tabs.find((t) => t.id === activeTab)?.num}.{" "}
              {tabs.find((t) => t.id === activeTab)?.label}
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 dark:border-sky-500/25 bg-sky-50 dark:bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-medium text-sky-700 dark:text-sky-300">
            <Zap className="h-3 w-3" />⚡ Gemini 2.5 Flash • 0.4s
          </span>
        </div>

        {/* 1. OVERVIEW */}
        {activeTab === "overview" && (
          <div className="p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  1. Workspace Overview &amp; Setup Flow
                </h3>
                <p className="text-xs text-slate-500">
                  Track your live agents, connected model keys, Drive folders, and indexed chunks.
                </p>
              </div>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 px-4 py-2 text-xs font-semibold text-white transition"
              >
                Open Overview
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  step: "Step 1",
                  title: "Connect Your LLM Model",
                  desc: "Bring Gemini Free Tier, Groq, or OpenAI API keys encrypted with AES-256-GCM.",
                },
                {
                  step: "Step 2",
                  title: "Sync Google Drive Memory",
                  desc: "Pick department folders, Docs & Sheets to index into Supabase pgvector.",
                },
                {
                  step: "Step 3",
                  title: "Deploy & Monitor Channels",
                  desc: "Test in the Live Playground and embed on Web, WhatsApp, Slack, or Telegram.",
                },
              ].map((s) => (
                <div
                  key={s.step}
                  className="rounded-xl border border-slate-200 dark:border-white/10 bg-[#FAFBFD] dark:bg-[#18181B] p-4 space-y-1.5"
                >
                  <span className="inline-block rounded bg-sky-100 text-sky-700 px-2 py-0.5 text-[10px] font-bold">
                    {s.step}
                  </span>
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {s.title}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. KNOWLEDGE BASE */}
        {activeTab === "knowledge" && (
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-7 p-5 sm:p-6 space-y-4 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-white/10">
              <div className="flex items-start justify-end gap-2.5">
                <div className="rounded-2xl rounded-br-sm bg-sky-600 px-4 py-2.5 text-sm text-white max-w-md">
                  What is our Q4 refund &amp; onboarding policy?
                </div>
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-700">
                  <User className="h-4 w-4" />
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-600 text-white">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="space-y-3 flex-1">
                  <div className="rounded-2xl rounded-bl-sm border border-slate-200 bg-[#FAFBFD] px-4 py-3 text-sm text-slate-800 leading-relaxed">
                    <p>
                      Happy to help! From your connected Support &amp; Pricing Drive files:
                    </p>
                    <ul className="mt-2 space-y-1 list-disc list-inside text-[13px] text-slate-700">
                      <li>
                        <strong>30-Day Full Refund:</strong> Full refund within 30 calendar days.
                      </li>
                      <li>
                        <strong>14-Day Guided Onboarding:</strong> Dedicated Solutions Specialist kickoff.
                      </li>
                    </ul>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {PREVIEW_SOURCES.map((src) => (
                      <button
                        key={src.id}
                        type="button"
                        onClick={() => setActiveSourceId(src.id)}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium cursor-pointer",
                          activeSourceId === src.id
                            ? "border-sky-500 bg-sky-50 text-sky-700"
                            : "border-slate-200 bg-white text-slate-700"
                        )}
                      >
                        <span>{src.label}</span>
                        <span className="font-mono text-[10px] text-emerald-600">
                          {src.match}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#FAFBFD] dark:bg-[#0d0d10] p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-3">
                  <span className="inline-flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5 text-sky-600" />
                    Verified Drive Excerpt
                  </span>
                  <span className="text-emerald-600 inline-flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    pgvector Match
                  </span>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2 shadow-2xs">
                  <span className="text-xs font-semibold text-slate-900">
                    {activeSource.label}
                  </span>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    &ldquo;{activeSource.excerpt}&rdquo;
                  </p>
                </div>
              </div>
              <div className="rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2.5 flex items-center gap-2 text-[11px] text-sky-700">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-sky-600" />
                Supports Google Docs, Sheets, Slides, PDF &amp; Markdown with 1-click re-sync.
              </div>
            </div>
          </div>
        )}

        {/* 3. AI AGENTS */}
        {activeTab === "agents" && (
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { name: "Ava — Sales SDR", dept: "Sales", tone: "Warmth 82% · Polite 88%" },
              { name: "Maya — CX Support", dept: "CX Support", tone: "Warmth 88% · Polite 95%" },
              { name: "Elena — HR Partner", dept: "HR", tone: "Warmth 85% · Polite 92%" },
              { name: "Chloe — Brand Lead", dept: "Marketing", tone: "Warmth 84% · Polite 85%" },
            ].map((a) => (
              <div
                key={a.name}
                className="rounded-xl border border-slate-200 dark:border-white/10 bg-[#FAFBFD] dark:bg-[#18181B] p-4 space-y-2"
              >
                <span className="inline-block rounded-full bg-sky-50 border border-sky-200 px-2.5 py-0.5 text-[10px] font-semibold text-sky-700">
                  {a.dept}
                </span>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{a.name}</h4>
                <p className="text-[11px] text-slate-500">{a.tone}</p>
              </div>
            ))}
          </div>
        )}

        {/* 4. CONNECT LLM MODEL */}
        {activeTab === "models" && (
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { name: "Google Gemini", badge: "Free Tier", model: "gemini-4-hydrogen" },
              { name: "Groq Cloud", badge: "Free Tier", model: "llama-3.3-70b" },
              { name: "OpenAI", badge: "BYOK", model: "gpt-4o-mini" },
              { name: "OpenRouter / Custom", badge: "Universal", model: "OpenAI-Compatible" },
            ].map((m) => (
              <div
                key={m.name}
                className="rounded-xl border border-slate-200 dark:border-white/10 bg-[#FAFBFD] dark:bg-[#18181B] p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-900 dark:text-white">
                    {m.name}
                  </span>
                  <span className="rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-semibold text-sky-700">
                    {m.badge}
                  </span>
                </div>
                <p className="text-xs font-mono text-slate-500">{m.model}</p>
                <p className="text-[11px] text-emerald-600 font-medium">
                  AES-256-GCM Encrypted ••••••••
                </p>
              </div>
            ))}
          </div>
        )}

        {/* 5. COMMUNICATION CHANNELS */}
        {activeTab === "channels" && (
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {[
              { name: "Website Chat Widget", status: "Embed Script" },
              { name: "WhatsApp Business", status: "Cloud Webhook" },
              { name: "Slack Team Bot", status: "Events API" },
              { name: "Telegram Bot", status: "BotFather Hook" },
              { name: "Direct Chat Link", status: "Shareable URL" },
            ].map((c) => (
              <div
                key={c.name}
                className="rounded-xl border border-slate-200 dark:border-white/10 bg-[#FAFBFD] dark:bg-[#18181B] p-4 space-y-1.5"
              >
                <Share2 className="h-4 w-4 text-sky-600" />
                <p className="text-xs font-semibold text-slate-900 dark:text-white">{c.name}</p>
                <p className="text-[11px] text-sky-700 font-medium">{c.status}</p>
              </div>
            ))}
          </div>
        )}

        {/* 6. REPORTS & ANALYTICS */}
        {activeTab === "analytics" && (
          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                title: "Conversation Volume",
                desc: "Track real-time messages and active agent sessions per workspace.",
                icon: MessageSquareText,
              },
              {
                title: "Most-Cited Drive Docs",
                desc: "See which Google Docs and Sheets answer the most customer & team queries.",
                icon: FolderGit2,
              },
              {
                title: "LLM Provider Breakdown",
                desc: "Audit which models power each department specialist at a glance.",
                icon: BarChart3,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-slate-200 dark:border-white/10 bg-[#FAFBFD] dark:bg-[#18181B] p-4 space-y-2"
                >
                  <Icon className="h-4 w-4 text-sky-600" />
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {item.title}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-zinc-400">{item.desc}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
