"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Cpu,
  Database,
  Folder,
  LayoutDashboard,
  Share2,
  UserCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  AnthropicIcon,
  GeminiSparkleIcon,
  GroqBoltIcon,
  OpenAIIcon,
} from "./BrandIcons";

type ModuleTab =
  | "profile"
  | "knowledge"
  | "agents"
  | "channels"
  | "analytics"
  | "models"
  | "overview";

export function LandingShowcaseTabs() {
  const [activeTab, setActiveTab] = useState<ModuleTab>("knowledge");

  const tabs: Array<{ num: string; id: ModuleTab; label: string; icon: typeof Bot }> = [
    { num: "★", id: "profile", label: "Profile / Portfolio", icon: UserCheck },
    { num: "1", id: "knowledge", label: "Knowledge Base", icon: Database },
    { num: "2", id: "agents", label: "AI Agent Builder", icon: Bot },
    { num: "3", id: "channels", label: "Communication Channel", icon: Share2 },
    { num: "4", id: "analytics", label: "Reports & Analytics", icon: BarChart3 },
    { num: "5", id: "models", label: "Connect Your LLM Model", icon: Cpu },
    { num: "6", id: "overview", label: "Overview", icon: LayoutDashboard },
  ];

  return (
    <div id="live-demo" className="mt-12 space-y-4">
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
                "inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-all duration-150 cursor-pointer",
                isActive
                  ? "border-transparent bg-brand-gradient text-white shadow-md shadow-orange-500/15"
                  : "border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#111113] text-slate-700 dark:text-zinc-300 hover:bg-orange-50/80 hover:border-orange-300 hover:text-orange-700"
              )}
            >
              <span
                className={cn(
                  "flex h-4.5 w-4.5 items-center justify-center rounded text-[10px] font-bold",
                  isActive
                    ? "bg-white/25 text-white"
                    : "bg-[#FFF7ED] dark:bg-white/10 text-orange-600 dark:text-orange-300"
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

      <div className="rounded-3xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#111113] shadow-[0_14px_40px_-14px_rgba(249,115,22,0.14)] overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#FFE4D6] dark:border-white/10 bg-[#FAF5F2] dark:bg-[#141417] px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF6B4A]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#EC4899]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#8B5CF6]" />
            <span className="ml-2 text-xs font-bold text-[#1E1B2E] dark:text-zinc-300">
              {tabs.find((t) => t.id === activeTab)?.num}.{" "}
              {tabs.find((t) => t.id === activeTab)?.label}
            </span>
          </div>
          <Link
            href="/dashboard/profile"
            prefetch={true}
            className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:text-pink-600 transition-colors"
          >
            Start Your Journey
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {activeTab === "profile" && (
          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 rounded-2xl border border-[#FFE4D6] bg-[#FFFBF9] p-5 flex items-center gap-4">
              <div className="h-14 w-14 rounded-2xl bg-brand-gradient flex items-center justify-center text-white font-bold text-lg shadow-sm">
                AR
              </div>
              <div>
                <span className="inline-block rounded-full bg-orange-50 border border-orange-200 px-2.5 py-0.5 text-[10px] font-bold text-orange-700">
                  Step 3 of Onboarding
                </span>
                <p className="mt-1 text-sm font-bold text-[#1E1B2E]">Alex Rivera · Studio Portfolio</p>
                <p className="text-xs text-slate-600">
                  Set your workspace name, brand identity, and portfolio summary right after Welcome.
                </p>
              </div>
            </div>
            <div className="rounded-2xl border border-[#F3E8FF] bg-[#F5F3FF]/60 p-5 flex flex-col justify-center">
              <p className="text-xs font-bold text-violet-700">Portfolio Ready</p>
              <p className="mt-1 text-xs text-slate-600">
                Your helpers inherit your brand voice automatically.
              </p>
            </div>
          </div>
        )}

        {activeTab === "knowledge" && (
          <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { folder: "Client Onboarding", files: "14 files · Docs & PDFs", badge: "Synced", color: "bg-orange-50 text-orange-700 border-orange-200" },
              { folder: "Product Catalog", files: "9 files · Google Sheets", badge: "Synced", color: "bg-pink-50 text-pink-700 border-pink-200" },
              { folder: "Support Playbooks", files: "21 files · Docs & Slides", badge: "Ready", color: "bg-violet-50 text-violet-700 border-violet-200" },
            ].map((item) => (
              <div
                key={item.folder}
                className="rounded-2xl border border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#18181B] p-4 flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-2.5">
                  <Folder className="h-4 w-4 text-orange-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-[#1E1B2E] dark:text-white">{item.folder}</p>
                    <p className="text-xs text-slate-600 dark:text-zinc-400">{item.files}</p>
                  </div>
                </div>
                <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${item.color}`}>
                  {item.badge}
                </span>
              </div>
            ))}
          </div>
        )}

        {activeTab === "agents" && (
          <div className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap gap-2">
                {["Support Helper", "Sales Guide", "HR Buddy", "Research Assistant"].map((role) => (
                  <span key={role} className="rounded-full bg-[#FFF7ED] border border-[#FFE4D6] px-2.5 py-0.5 text-[11px] font-semibold text-orange-700">
                    {role}
                  </span>
                ))}
              </div>
              <p className="text-sm font-bold text-[#1E1B2E] dark:text-white pt-1">
                Pick capabilities, set tone, and Merge into one smart AI helper
              </p>
              <p className="text-xs text-slate-600 dark:text-zinc-400">
                Test replies live before sharing with customers or your team.
              </p>
            </div>
            <Link
              href="/dashboard/agents"
              prefetch={true}
              className="shrink-0 rounded-xl bg-brand-gradient hover:opacity-95 px-4 py-2.5 text-xs font-semibold text-white shadow-sm"
            >
              Merge &amp; Build →
            </Link>
          </div>
        )}

        {activeTab === "channels" && (
          <div className="p-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { letter: "W", name: "WhatsApp", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
              { letter: "T", name: "Telegram / Teams", color: "bg-sky-50 text-sky-700 border-sky-200" },
              { letter: "L", name: "LinkedIn", color: "bg-indigo-50 text-indigo-700 border-indigo-200" },
              { letter: "T", name: "TikTok / Text", color: "bg-pink-50 text-pink-700 border-pink-200" },
              { letter: "X", name: "X / Twitter", color: "bg-slate-100 text-slate-800 border-slate-300" },
              { letter: "P", name: "Portal / Web Chat", color: "bg-orange-50 text-orange-700 border-orange-200" },
            ].map((ch, idx) => (
              <div
                key={`${ch.letter}-${idx}`}
                className="rounded-2xl border border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#18181B] p-3.5 text-center"
              >
                <div className={`mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-xl border text-sm font-bold ${ch.color}`}>
                  {ch.letter}
                </div>
                <p className="text-xs font-semibold text-[#1E1B2E] dark:text-white">{ch.name}</p>
                <p className="text-[10px] text-emerald-600 font-medium mt-0.5">Ready</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === "analytics" && (
          <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: "Conversations", value: "1,240", note: "+24% this week", color: "text-orange-600 bg-[#FFF7ED] border-[#FFE4D6]" },
              { label: "Helpful Answers", value: "98.4%", note: "From your files", color: "text-pink-600 bg-[#FDF2F8] border-pink-200" },
              { label: "Active Channels", value: "6 Ready", note: "W · T · L · T · X · P", color: "text-violet-600 bg-[#F5F3FF] border-[#F3E8FF]" },
            ].map((stat) => (
              <div
                key={stat.label}
                className={`rounded-2xl border p-4 ${stat.color}`}
              >
                <p className="text-[11px] font-semibold uppercase tracking-wider opacity-80">{stat.label}</p>
                <p className="mt-1 text-2xl font-bold text-[#1E1B2E]">{stat.value}</p>
                <p className="text-[11px] font-medium mt-0.5">{stat.note}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === "models" && (
          <div className="p-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { name: "Google Gemini", tag: "Free Tier Ready", Icon: GeminiSparkleIcon, bg: "bg-[#F0F9FF] border-sky-200" },
              { name: "Groq", tag: "Ultra Fast", Icon: GroqBoltIcon, bg: "bg-[#FFF7ED] border-[#FFE4D6]" },
              { name: "OpenAI", tag: "GPT Models", Icon: OpenAIIcon, bg: "bg-emerald-50/70 border-emerald-200" },
              { name: "Anthropic", tag: "Claude Models", Icon: AnthropicIcon, bg: "bg-[#F5F3FF] border-[#F3E8FF]" },
            ].map((m) => {
              const Icon = m.Icon;
              return (
                <div
                  key={m.name}
                  className={`rounded-2xl border p-4 flex items-center gap-3 ${m.bg}`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-2xs">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#1E1B2E]">{m.name}</p>
                    <p className="text-[11px] font-medium text-slate-600">{m.tag}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === "overview" && (
          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { step: "Checklist", title: "Workspace Progress", desc: "Track setup steps, active helpers, and synced folders", badge: "bg-orange-50 text-orange-700 border-orange-200" },
              { step: "Extensions", title: "Ready Integrations", desc: "Connect Drive, Web Chat, WhatsApp, and social channels", badge: "bg-pink-50 text-pink-700 border-pink-200" },
              { step: "Perks", title: "Claim Workspace Offer", desc: "Unlock bonus starter templates and priority setup", badge: "bg-violet-50 text-violet-700 border-violet-200" },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#18181B] p-4"
              >
                <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${item.badge}`}>
                  {item.step}
                </span>
                <p className="mt-2 text-sm font-bold text-[#1E1B2E] dark:text-white">
                  {item.title}
                </p>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-zinc-400">{item.desc}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
