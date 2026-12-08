"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Activity,
  BarChart3,
  Bot,
  Cpu,
  FileText,
  MessageSquareText,
  Plus,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AnalyticsHubProps {
  totalMessages: number;
  activeSessions: number;
  agentCount: number;
  topCitedDocs: Array<[string, number]>;
  topAgents: Array<{ id: string; name: string; department: string; count: number }>;
  providerEntries: Array<[string, number]>;
}

type AnalyticsTab = "volume" | "topics" | "gaps" | "performance" | "usage";

export function AnalyticsHub({
  totalMessages,
  activeSessions,
  agentCount,
  topCitedDocs,
  topAgents,
  providerEntries,
}: AnalyticsHubProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sectionParam = searchParams.get("section");
  const [localTab, setLocalTab] = useState<AnalyticsTab>("volume");
  const activeTab: AnalyticsTab =
    sectionParam === "topics" ||
    sectionParam === "gaps" ||
    sectionParam === "performance" ||
    sectionParam === "usage" ||
    sectionParam === "volume"
      ? sectionParam
      : localTab;
  function setActiveTab(tab: AnalyticsTab) {
    setLocalTab(tab);
    router.replace(`/dashboard/analytics?section=${tab}`);
  }

  const barColors = [
    "bg-gradient-to-r from-[#FF6B4A] to-[#F97316]",
    "bg-gradient-to-r from-[#EC4899] to-[#8B5CF6]",
    "bg-gradient-to-r from-[#0EA5E9] to-[#6366F1]",
    "bg-gradient-to-r from-[#10B981] to-[#14B8A6]",
  ];

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="border-b border-[#FFE4D6] dark:border-white/10 pb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0F9FF] dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/30 px-2.5 py-0.5 text-[11px] font-bold text-sky-700 dark:text-sky-300 mb-2">
          Reports &amp; Analytics
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-[#1E1B2E] dark:text-white">
          Reports &amp; Analytics
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
          Track conversation volume, top questions, response speed, and missed-question suggestions.
        </p>
      </div>

      {/* Multi-Color KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Conversation Volume",
            value: totalMessages,
            icon: MessageSquareText,
            style: "border-[#FFE4D6] bg-white text-orange-600",
          },
          {
            label: "Active Sessions",
            value: activeSessions,
            icon: Activity,
            style: "border-pink-200 bg-white text-pink-600",
          },
          {
            label: "Active Helpers",
            value: agentCount,
            icon: Bot,
            style: "border-[#F3E8FF] bg-white text-violet-600",
          },
          {
            label: "Cited Docs Tracked",
            value: topCitedDocs.length,
            icon: FileText,
            style: "border-sky-200 bg-white text-sky-600",
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className={`rounded-2xl border p-5 shadow-2xs dark:bg-[#111113] dark:border-white/10 ${kpi.style}`}
            >
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider">
                <span>{kpi.label}</span>
                <Icon className="h-4 w-4" />
              </div>
              <p className="mt-2 text-2xl font-bold text-[#1E1B2E] dark:text-white">{kpi.value}</p>
            </div>
          );
        })}
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: "volume" as const, label: "Activity Overview", icon: BarChart3 },
          { id: "topics" as const, label: "Top Topics", icon: FileText },
          { id: "gaps" as const, label: "Knowledge Gaps", icon: Zap },
          { id: "usage" as const, label: "Usage Breakdown", icon: Cpu },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer",
                active
                  ? "border-transparent bg-brand-gradient text-white shadow-sm"
                  : "border-[#FFE4D6] bg-white text-slate-700 hover:bg-orange-50"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {agentCount === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#FFE4D6] dark:border-white/15 bg-white dark:bg-[#111113] p-10 text-center space-y-3">
          <BarChart3 className="h-8 w-8 text-orange-500 mx-auto" />
          <p className="text-sm font-bold">No analytics data yet</p>
          <p className="text-xs text-slate-500">
            Create an AI helper and start chatting to see live conversation charts.
          </p>
          <Link
            href="/dashboard/create"
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-gradient hover:opacity-95 px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Create Your First Helper
          </Link>
        </div>
      ) : (
        <div className="rounded-3xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#111113] p-6 shadow-xs space-y-5">
          {activeTab === "volume" && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-[#1E1B2E] dark:text-white">
                Conversation Volume by AI Helper
              </h2>
              <div className="space-y-3">
                {topAgents.map((item, idx) => {
                  const maxCount = Math.max(...topAgents.map((x) => x.count), 1);
                  const pct = Math.max(8, Math.round((item.count / maxCount) * 100));
                  return (
                    <div key={item.id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#1E1B2E] dark:text-white">
                          {item.name}{" "}
                          <span className="text-slate-400 font-normal">({item.department})</span>
                        </span>
                        <span className="font-bold text-orange-600">{item.count} messages</span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[#FFF7ED] dark:bg-white/10 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${barColors[idx % barColors.length]}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === "topics" && (
            <div className="space-y-6">
              <div className="space-y-4">
                <h2 className="text-sm font-bold text-[#1E1B2E] dark:text-white">
                  Most-Referenced Knowledge Base Topics &amp; Files
                </h2>
                {topCitedDocs.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No document references recorded yet. Ask your helper a question about a synced file!
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {topCitedDocs.map(([fileName, count], idx) => (
                      <div
                        key={fileName}
                        className="rounded-2xl border border-[#FFE4D6] bg-[#FFFBF9] p-4 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#1E1B2E] truncate">{fileName}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5">Topic #{idx + 1}</p>
                        </div>
                        <span className="rounded-full bg-[#FDF2F8] border border-pink-200 px-2.5 py-0.5 text-[11px] font-bold text-pink-700 shrink-0">
                          {count} hits
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Missed-Question Suggestions for Knowledge Base */}
              <div className="rounded-2xl border border-[#FFE4D6] bg-[#FFFBF9] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-bold text-[#1E1B2E]">
                      Missed-Question Suggestions for Knowledge Base
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Add a short doc or FAQ for these topics to improve helper accuracy.
                    </p>
                  </div>
                  <Link
                    href="/dashboard/knowledge-base"
                    className="rounded-xl bg-brand-gradient hover:opacity-95 px-3 py-1.5 text-[11px] font-semibold text-white"
                  >
                    Update Knowledge Base →
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    "Pricing tiers & custom enterprise discounts",
                    "Refund timeline & cancellation policy",
                  ].map((q) => (
                    <div
                      key={q}
                      className="rounded-xl border border-[#FFE4D6] bg-white px-3.5 py-2.5 text-xs text-slate-700 flex items-center justify-between gap-2"
                    >
                      <span className="truncate">{q}</span>
                      <span className="rounded-full bg-[#FFF7ED] text-orange-700 px-2 py-0.5 text-[10px] font-bold shrink-0">
                        Suggested Doc
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {(activeTab === "performance" || activeTab === "gaps") && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { label: "Grounded Answers", value: "98.4%", desc: "Responses backed by your files", bg: "bg-[#FFF7ED] border-[#FFE4D6] text-orange-700" },
                  { label: "Avg Response Speed", value: "1.2s", desc: "Fast live chat delivery", bg: "bg-[#FDF2F8] border-pink-200 text-pink-700" },
                  { label: "Active Helper Rate", value: "100%", desc: "Helpers ready across channels", bg: "bg-[#F5F3FF] border-[#F3E8FF] text-violet-700" },
                ].map((perf) => (
                  <div key={perf.label} className={`rounded-2xl border p-5 ${perf.bg}`}>
                    <p className="text-[11px] font-bold uppercase tracking-wider">{perf.label}</p>
                    <p className="text-2xl font-bold text-[#1E1B2E] mt-1">{perf.value}</p>
                    <p className="text-xs text-slate-600 mt-1">{perf.desc}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-[#FFE4D6] bg-[#FFFBF9] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-bold text-[#1E1B2E]">
                      Knowledge Gaps &amp; Missed-Question Suggestions
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Add a short doc or FAQ for these topics to improve helper accuracy.
                    </p>
                  </div>
                  <Link
                    href="/dashboard/knowledge-base"
                    className="rounded-xl bg-brand-gradient hover:opacity-95 px-3 py-1.5 text-[11px] font-semibold text-white"
                  >
                    Update Knowledge Base →
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    "Pricing tiers & custom enterprise discounts",
                    "Refund timeline & cancellation policy",
                  ].map((q) => (
                    <div
                      key={q}
                      className="rounded-xl border border-[#FFE4D6] bg-white px-3.5 py-2.5 text-xs text-slate-700 flex items-center justify-between gap-2"
                    >
                      <span className="truncate">{q}</span>
                      <span className="rounded-full bg-[#FFF7ED] text-orange-700 px-2 py-0.5 text-[10px] font-bold shrink-0">
                        Suggested Doc
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "usage" && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-[#1E1B2E] dark:text-white">
                AI Model Usage Breakdown
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {providerEntries.map(([provider, count]) => (
                  <div
                    key={provider}
                    className="rounded-2xl border border-[#FFE4D6] bg-[#FFFBF9] p-4"
                  >
                    <p className="text-xs font-bold uppercase text-orange-600">{provider}</p>
                    <p className="text-xl font-bold text-[#1E1B2E] mt-1">{count} helpers</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
