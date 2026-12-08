"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Cpu,
  Database,
  LayoutDashboard,
  Share2,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";

type ModuleTab =
  | "overview"
  | "knowledge"
  | "agents"
  | "models"
  | "channels"
  | "analytics";

export function LandingShowcaseTabs() {
  const [activeTab, setActiveTab] = useState<ModuleTab>("overview");

  const tabs: Array<{ num: string; id: ModuleTab; label: string; icon: typeof Bot }> = [
    { num: "1", id: "overview", label: "Overview", icon: LayoutDashboard },
    { num: "2", id: "knowledge", label: "Knowledge Base", icon: Database },
    { num: "3", id: "agents", label: "AI Agents", icon: Bot },
    { num: "4", id: "models", label: "Connect Your LLM Model", icon: Cpu },
    { num: "5", id: "channels", label: "Communication Channels", icon: Share2 },
    { num: "6", id: "analytics", label: "Reports & Analytics", icon: BarChart3 },
  ];

  return (
    <div id="live-demo" className="mt-10 space-y-4">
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
                "inline-flex items-center gap-2 rounded-2xl border px-3 py-2 text-xs font-semibold transition-all duration-150 cursor-pointer",
                isActive
                  ? "border-transparent bg-gradient-to-r from-[#FF6B4A] via-[#F97316] to-[#A855F7] text-white shadow-md shadow-orange-500/15"
                  : "border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#111113] text-[#1E1B4B] dark:text-zinc-300 hover:bg-orange-50/70"
              )}
            >
              <span
                className={cn(
                  "flex h-4.5 w-4.5 items-center justify-center rounded text-[10px] font-bold",
                  isActive
                    ? "bg-white/25 text-white"
                    : "bg-orange-50 dark:bg-white/10 text-orange-600 dark:text-orange-300"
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

      <div className="rounded-3xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#111113] shadow-[0_12px_40px_-10px_rgba(249,115,22,0.08)] overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#FFE4D6] dark:border-white/10 bg-[#FAF5F2] dark:bg-[#141417] px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF6B4A]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#EC4899]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#8B5CF6]" />
            <span className="ml-2 text-xs font-semibold text-[#1E1B4B] dark:text-zinc-300">
              {tabs.find((t) => t.id === activeTab)?.num}.{" "}
              {tabs.find((t) => t.id === activeTab)?.label}
            </span>
          </div>
          <Link
            href="/dashboard"
            prefetch={true}
            className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:text-pink-600 transition-colors"
          >
            Open Workspace
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {activeTab === "overview" && (
          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { step: "Step 1: Connect AI", title: "Connect LLM", desc: "Gemini, Groq, or OpenAI", pill: "bg-orange-50 text-orange-600 border-orange-100" },
              { step: "Step 2: Add Files", title: "Sync Google Drive", desc: "Docs, Sheets & folders", pill: "bg-pink-50 text-pink-600 border-pink-100" },
              { step: "Step 3: Launch", title: "Deploy Everywhere", desc: "Web, Slack, WhatsApp", pill: "bg-purple-50 text-purple-600 border-purple-100" },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#18181B] p-4"
              >
                <span className={cn("inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold", item.pill)}>
                  {item.step}
                </span>
                <p className="mt-2.5 text-sm font-semibold text-[#1E1B4B] dark:text-white">
                  {item.title}
                </p>
                <p className="mt-0.5 text-xs text-[#4B5563] dark:text-zinc-400">{item.desc}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === "knowledge" && (
          <div className="p-6 space-y-4">
            <div className="flex items-start justify-end gap-2">
              <div className="rounded-2xl rounded-br-sm bg-gradient-to-r from-[#FF6B4A] via-[#F97316] to-[#EC4899] px-4 py-2 text-xs font-medium text-white">
                What is our Q4 onboarding &amp; refund policy?
              </div>
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-100 text-orange-700">
                <User className="h-3.5 w-3.5" />
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-sunset-gradient text-white">
                <Bot className="h-3.5 w-3.5" />
              </div>
              <div className="rounded-2xl rounded-bl-sm border border-[#FFE4D6] bg-[#FFFBF9] px-4 py-3 text-xs text-[#1E1B4B] space-y-2 max-w-xl">
                <p>
                  Annual plans include 14-day guided onboarding and a 30-day full refund window.
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <span className="rounded-md border border-orange-100 bg-orange-50 px-2 py-0.5 text-[11px] font-medium text-orange-700">
                    📄 Onboarding_SOP.pdf
                  </span>
                  <span className="rounded-md border border-purple-100 bg-purple-50 px-2 py-0.5 text-[11px] font-medium text-purple-700">
                    📄 Pricing_Sheet
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "agents" && (
          <div className="p-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {["Sales SDR", "CX Support", "HR Partner", "Marketing"].map((dept) => (
              <div
                key={dept}
                className="rounded-2xl border border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#18181B] p-4 space-y-1.5"
              >
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
                <p className="text-sm font-semibold text-[#1E1B4B] dark:text-white">{dept}</p>
                <p className="text-[11px] text-[#4B5563]">Grounded &amp; Live</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === "models" && (
          <div className="p-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { name: "Gemini", tag: "Free Tier" },
              { name: "Groq", tag: "Free Tier" },
              { name: "OpenAI", tag: "BYOK" },
              { name: "Custom", tag: "OpenRouter" },
            ].map((m) => (
              <div
                key={m.name}
                className="rounded-2xl border border-[#F3E8FF] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#18181B] p-4 flex items-center justify-between"
              >
                <span className="text-xs font-semibold text-[#1E1B4B] dark:text-white">
                  {m.name}
                </span>
                <span className="rounded-full bg-purple-50 border border-purple-100 px-2 py-0.5 text-[10px] font-semibold text-purple-600">
                  {m.tag}
                </span>
              </div>
            ))}
          </div>
        )}

        {activeTab === "channels" && (
          <div className="p-6 grid grid-cols-2 sm:grid-cols-5 gap-3">
            {["Web Widget", "WhatsApp", "Slack", "Telegram", "Direct Link"].map((ch) => (
              <div
                key={ch}
                className="rounded-2xl border border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#18181B] p-3.5 text-center"
              >
                <Share2 className="h-4 w-4 text-orange-500 mx-auto mb-1.5" />
                <p className="text-xs font-semibold text-[#1E1B4B] dark:text-white">{ch}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === "analytics" && (
          <div className="p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[#1E1B4B] dark:text-white">
                Real-Time Workspace Metrics
              </p>
              <p className="text-xs text-[#4B5563]">
                Track messages, top agents, and cited Drive files.
              </p>
            </div>
            <div className="flex items-end gap-2 h-16">
              {[35, 60, 48, 82, 68, 95].map((h, i) => (
                <div
                  key={i}
                  className="w-5 rounded-t-md bg-gradient-to-t from-[#FF6B4A] via-[#EC4899] to-[#8B5CF6]"
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
