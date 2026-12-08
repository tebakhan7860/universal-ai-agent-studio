"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Code2,
  Copy,
  ExternalLink,
  Plus,
  Share2,
} from "lucide-react";
import type { Agent } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useToast } from "./ToastProvider";

interface ChannelsDeploymentHubProps {
  agents: Agent[];
  appUrl: string;
}

export function ChannelsDeploymentHub({ agents, appUrl }: ChannelsDeploymentHubProps) {
  const { toast } = useToast();
  const [selectedAgentId, setSelectedAgentId] = useState<string>(agents[0]?.id ?? "");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeChannelId, setActiveChannelId] = useState<string>("whatsapp");
  const [connectedMap, setConnectedMap] = useState<Record<string, boolean>>({
    whatsapp: true,
    telegram: true,
    linkedin: false,
    tiktok: false,
    x: false,
    portal: true,
  });

  const selectedAgent = agents.find((a) => a.id === selectedAgentId) ?? agents[0];
  const directChatUrl = selectedAgent
    ? `${appUrl}/dashboard/agent/${selectedAgent.id}`
    : `${appUrl}/dashboard`;
  const webhookEndpoint = selectedAgent
    ? `${appUrl}/api/agents/${selectedAgent.id}/chat`
    : `${appUrl}/api/agents/<agent-id>/chat`;

  const widgetSnippet = `<script>
  window.AIAgentBuilderConfig = {
    agentId: "${selectedAgent?.id || "YOUR_AGENT_ID"}",
    endpoint: "${webhookEndpoint}",
    theme: "sunset-ivory"
  };
</script>
<div id="ai-agent-widget" data-agent="${selectedAgent?.name || "AI Helper"}"></div>`;

  async function copyText(key: string, text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast({ type: "success", title: `${label} copied` });
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      toast({ type: "error", title: "Could not copy to clipboard" });
    }
  }

  const channels = [
    {
      id: "whatsapp",
      letter: "W",
      title: "WhatsApp",
      badge: "Messaging",
      letterStyle: "bg-emerald-50 text-emerald-700 border-emerald-200",
      desc: "Connect your WhatsApp Business replies so customers get instant answers.",
      value: `POST ${webhookEndpoint}\nContent-Type: application/json\nBody: { "message": "{{whatsapp_text}}" }`,
      copyLabel: "WhatsApp setup",
    },
    {
      id: "telegram",
      letter: "T",
      title: "Telegram / Teams",
      badge: "Bot & Team Chat",
      letterStyle: "bg-sky-50 text-sky-700 border-sky-200",
      desc: "Forward Telegram Bot or Microsoft Teams messages directly to your helper.",
      value: `POST ${webhookEndpoint}\nBody: { "message": "{{telegram_message_text}}" }`,
      copyLabel: "Telegram / Teams setup",
    },
    {
      id: "linkedin",
      letter: "L",
      title: "LinkedIn",
      badge: "Outreach & Bio",
      letterStyle: "bg-indigo-50 text-indigo-700 border-indigo-200",
      desc: "Share your direct helper link on your LinkedIn profile or outreach messages.",
      value: `LinkedIn Direct Helper Link:\n${directChatUrl}`,
      copyLabel: "LinkedIn link",
    },
    {
      id: "tiktok",
      letter: "T",
      title: "TikTok / Text",
      badge: "SMS & Social",
      letterStyle: "bg-pink-50 text-pink-700 border-pink-200",
      desc: "Connect SMS text responders or TikTok link-in-bio chat workflows.",
      value: `POST ${webhookEndpoint}\nBody: { "message": "{{sms_or_dm_text}}" }`,
      copyLabel: "TikTok / Text setup",
    },
    {
      id: "x",
      letter: "X",
      title: "X / Twitter",
      badge: "Social DM",
      letterStyle: "bg-slate-100 text-slate-800 border-slate-300",
      desc: "Route X direct messages or link your helper right in your X profile bio.",
      value: `X / Twitter Profile Link:\n${directChatUrl}`,
      copyLabel: "X link",
    },
    {
      id: "portal",
      letter: "P",
      title: "Portal / Web Chat",
      badge: "Website Embed",
      letterStyle: "bg-[#FFF7ED] text-orange-700 border-[#FFE4D6]",
      desc: "Embed this floating chat widget on your website or client portal in seconds.",
      value: widgetSnippet,
      copyLabel: "Portal embed code",
    },
  ];

  const activeChannel = channels.find((c) => c.id === activeChannelId) ?? channels[0];

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#FFE4D6] dark:border-white/10 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F3FF] dark:bg-violet-500/10 border border-[#F3E8FF] dark:border-violet-500/30 px-2.5 py-0.5 text-[11px] font-bold text-violet-700 dark:text-violet-300 mb-2">
            3. Communication Channel
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-[#1E1B2E] dark:text-white">
            Communication Channels
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
            Publish your AI helper across W (WhatsApp), T (Telegram/Teams), L (LinkedIn), T
            (TikTok/Text), X, and P (Portal/Web Chat).
          </p>
        </div>

        <Link
          href="/dashboard/create"
          prefetch={true}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-gradient hover:opacity-95 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-orange-500/15 transition-all"
        >
          <Plus className="h-4 w-4" />
          New AI Helper
        </Link>
      </div>

      {agents.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#FFE4D6] dark:border-white/15 bg-white dark:bg-[#111113] p-10 text-center space-y-3">
          <Share2 className="h-8 w-8 text-violet-600 mx-auto" />
          <p className="text-sm font-bold">Create an AI helper first</p>
          <p className="text-xs text-slate-500">
            Once you create a helper, you can connect it to any channel below.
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
        <>
          {/* Target Agent Selector */}
          <div className="rounded-2xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#111113] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-[#1E1B2E] dark:text-white">
                Selected AI Helper
              </p>
              <p className="text-[11px] text-slate-500">
                Channel setup and embed links update automatically for this helper.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={selectedAgent?.id ?? ""}
                onChange={(e) => setSelectedAgentId(e.target.value)}
                className="rounded-xl border border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#18181B] px-3.5 py-2 text-xs font-semibold text-[#1E1B2E] dark:text-white focus:border-orange-400 focus:outline-none"
              >
                {agents.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.department})
                  </option>
                ))}
              </select>
              {selectedAgent && (
                <Link
                  href={`/dashboard/agent/${selectedAgent.id}`}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#FFE4D6] bg-[#FFF7ED] px-3 py-2 text-xs font-semibold text-orange-700 hover:bg-orange-100"
                >
                  Test Chat
                  <ExternalLink className="h-3 w-3" />
                </Link>
              )}
            </div>
          </div>

          {/* 6 Sketch Channel Tiles (W, T, L, T, X, P) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {channels.map((ch) => {
              const isSelected = activeChannelId === ch.id;
              const isConnected = connectedMap[ch.id];
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setActiveChannelId(ch.id)}
                  className={cn(
                    "rounded-2xl border p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-3",
                    isSelected
                      ? "border-orange-400 bg-[#FFF7ED]/70 shadow-sm"
                      : "border-[#FFE4D6] bg-white hover:bg-[#FFFBF9]"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl border text-sm font-bold ${ch.letterStyle}`}
                    >
                      {ch.letter}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-bold",
                        isConnected
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-slate-100 text-slate-600"
                      )}
                    >
                      {isConnected ? "Active" : "Setup"}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#1E1B2E]">{ch.title}</p>
                    <p className="text-[10px] text-slate-500">{ch.badge}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Per-Channel Setup & Share/Embed Sub-View */}
          <div className="rounded-3xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#111113] p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl border text-base font-bold ${activeChannel.letterStyle}`}
                >
                  {activeChannel.letter}
                </span>
                <div>
                  <h2 className="text-base font-bold text-[#1E1B2E] dark:text-white">
                    {activeChannel.title} Setup
                  </h2>
                  <p className="text-xs text-slate-500">{activeChannel.desc}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setConnectedMap((prev) => ({
                      ...prev,
                      [activeChannel.id]: !prev[activeChannel.id],
                    }))
                  }
                  className={cn(
                    "rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer",
                    connectedMap[activeChannel.id]
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-[#FFE4D6] bg-[#FFFBF9] text-slate-700 hover:bg-orange-50"
                  )}
                >
                  {connectedMap[activeChannel.id] ? "✓ Channel Enabled" : "Enable Channel"}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    copyText(activeChannel.id, activeChannel.value, activeChannel.copyLabel)
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-gradient hover:opacity-95 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  {copiedKey === activeChannel.id ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy {activeChannel.copyLabel}
                    </>
                  )}
                </button>
              </div>
            </div>

            <pre className="rounded-2xl border border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#0c0c0f] p-4 text-[11px] font-mono text-slate-700 dark:text-zinc-300 overflow-x-auto">
              {activeChannel.value}
            </pre>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <Code2 className="h-3.5 w-3.5 text-orange-500" />
                Direct Share Link: <strong className="text-[#1E1B2E]">{directChatUrl}</strong>
              </span>
              <button
                type="button"
                onClick={() => copyText("share-direct", directChatUrl, "Share Link")}
                className="text-xs font-semibold text-orange-600 hover:underline cursor-pointer"
              >
                Copy Share Link
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
