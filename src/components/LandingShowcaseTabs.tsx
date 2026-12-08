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
  | "models"
  | "knowledge"
  | "agents"
  | "channels"
  | "analytics";

export function LandingShowcaseTabs() {
  const [activeTab, setActiveTab] = useState<ModuleTab>("overview");

  const tabs: Array<{ num: string; id: ModuleTab; label: string; icon: typeof Bot }> = [
    { num: "1", id: "overview", label: "Overview", icon: LayoutDashboard },
    { num: "2", id: "models", label: "Connect LLM", icon: Cpu },
    { num: "3", id: "knowledge", label: "Knowledge Base", icon: Database },
    { num: "4", id: "agents", label: "AI Agent Builder", icon: Bot },
    { num: "5", id: "channels", label: "Channels", icon: Share2 },
    { num: "6", id: "analytics", label: "Analytics", icon: BarChart3 },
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
                "inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors duration-150 cursor-pointer",
                isActive
                  ? "border-sky-600 bg-sky-600 text-white shadow-xs"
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

      <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#111113] shadow-[0_8px_30px_-10px_rgba(2,132,199,0.1)] overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-white/10 bg-[#FAFBFD] dark:bg-[#141417] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-sky-600" />
            <span className="ml-2 text-xs font-semibold text-slate-700 dark:text-zinc-300">
              {tabs.find((t) => t.id === activeTab)?.num}.{" "}
              {tabs.find((t) => t.id === activeTab)?.label}
            </span>
          </div>
          <Link
            href="/dashboard"
            prefetch={true}
            className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:underline"
          >
            Start Your Journey
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {activeTab === "overview" && (
          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { step: "Step 1", title: "Connect Your LLM Model", desc: "Pick Gemini, Groq, or OpenAI in clicks" },
              { step: "Step 2", title: "Organize Knowledge Base", desc: "Sync client folders and docs cleanly" },
              { step: "Step 3", title: "Merge & Publish Helper", desc: "Launch on Web, WhatsApp & LinkedIn" },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-[#FAFBFD] dark:bg-[#18181B] p-4"
              >
                <span className="inline-block rounded bg-sky-50 border border-sky-200 text-sky-700 px-2 py-0.5 text-[10px] font-bold">
                  {item.step}
                </span>
                <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </p>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-zinc-400">{item.desc}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === "models" && (
          <div className="p-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { name: "Gemini", tag: "Free Ready" },
              { name: "Groq", tag: "Fast Free" },
              { name: "OpenAI", tag: "Own Key" },
              { name: "Custom", tag: "Any Model" },
            ].map((m) => (
              <div
                key={m.name}
                className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-[#FAFBFD] dark:bg-[#18181B] p-4 flex items-center justify-between"
              >
                <span className="text-xs font-semibold text-slate-900 dark:text-white">
                  {m.name}
                </span>
                <span className="rounded bg-sky-50 border border-sky-200 px-2 py-0.5 text-[10px] font-semibold text-sky-700">
                  {m.tag}
                </span>
              </div>
            ))}
          </div>
        )}

        {activeTab === "knowledge" && (
          <div className="p-6 space-y-4">
            <div className="flex items-start justify-end gap-2">
              <div className="rounded-2xl rounded-br-sm bg-sky-600 px-4 py-2 text-xs font-medium text-white">
                What is our Q4 onboarding &amp; refund policy?
              </div>
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-200 text-slate-700">
                <User className="h-3.5 w-3.5" />
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-600 text-white">
                <Bot className="h-3.5 w-3.5" />
              </div>
              <div className="rounded-2xl rounded-bl-sm border border-slate-200 bg-[#FAFBFD] px-4 py-3 text-xs text-slate-700 space-y-2 max-w-xl">
                <p>
                  Annual plans include 14-day guided onboarding and a 30-day full refund window.
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <span className="rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-700">
                    📄 Onboarding_SOP.pdf
                  </span>
                  <span className="rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-700">
                    📄 Pricing_Sheet
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "agents" && (
          <div className="p-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {["Sales Helper", "Customer Care", "HR Assistant", "Marketing"].map((dept) => (
              <div
                key={dept}
                className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-[#FAFBFD] dark:bg-[#18181B] p-4 space-y-1.5"
              >
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{dept}</p>
                <p className="text-[11px] text-slate-500">Merged &amp; Ready</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === "channels" && (
          <div className="p-6 grid grid-cols-2 sm:grid-cols-5 gap-3">
            {["Web Chat", "WhatsApp", "Telegram", "LinkedIn", "Share Link"].map((ch) => (
              <div
                key={ch}
                className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-[#FAFBFD] dark:bg-[#18181B] p-3.5 text-center"
              >
                <Share2 className="h-4 w-4 text-sky-600 mx-auto mb-1.5" />
                <p className="text-xs font-semibold text-slate-900 dark:text-white">{ch}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === "analytics" && (
          <div className="p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Helpful Conversation Insights
              </p>
              <p className="text-xs text-slate-500">
                Track active helpers, messages, and most-used files.
              </p>
            </div>
            <div className="flex items-end gap-2 h-16">
              {[35, 60, 48, 82, 68, 95].map((h, i) => (
                <div
                  key={i}
                  className="w-5 rounded-t-md bg-sky-500/85"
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
