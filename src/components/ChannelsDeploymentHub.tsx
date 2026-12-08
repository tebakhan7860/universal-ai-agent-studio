"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  Check,
  Code2,
  Copy,
  ExternalLink,
  Globe,
  MessageCircle,
  Plus,
  Send,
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
    theme: "sky-light"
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
      id: "webchat",
      title: "Web Chat Widget",
      badge: "Website Embed",
      icon: Globe,
      desc: "Add this chat widget to your website or help center in seconds.",
      value: widgetSnippet,
      copyLabel: "Web Chat code",
    },
    {
      id: "whatsapp",
      title: "WhatsApp",
      badge: "Messaging",
      icon: MessageCircle,
      desc: "Connect your WhatsApp Business webhook to reply to customers automatically.",
      value: `POST ${webhookEndpoint}\nContent-Type: application/json\nBody: { "message": "{{whatsapp_text}}" }`,
      copyLabel: "WhatsApp setup",
    },
    {
      id: "telegram",
      title: "Telegram",
      badge: "Bot",
      icon: Send,
      desc: "Forward incoming Telegram Bot messages directly to your AI helper.",
      value: `POST ${webhookEndpoint}\nBody: { "message": "{{telegram_message_text}}" }`,
      copyLabel: "Telegram setup",
    },
    {
      id: "linkedin",
      title: "LinkedIn",
      badge: "Social & Outreach",
      icon: Briefcase,
      desc: "Connect LinkedIn messaging workflows or copy your direct helper link for your profile.",
      value: `Direct Helper URL for LinkedIn Bio / Messages:\n${directChatUrl}`,
      copyLabel: "LinkedIn link",
    },
    {
      id: "sharelink",
      title: "Share Link",
      badge: "1-Click Link",
      icon: Share2,
      desc: "Share a direct link so teammates or clients can chat with this helper right away.",
      value: directChatUrl,
      copyLabel: "Share Link",
    },
  ];

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-white/10 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300 mb-2">
            5. Communication Channels
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Publish to Communication Channels
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
            Select any AI helper and publish across Web Chat, WhatsApp, Telegram, LinkedIn, or a
            Share Link.
          </p>
        </div>

        {agents.length > 0 && (
          <div className="w-full sm:w-72">
            <label className="block text-[11px] font-medium text-slate-500 mb-1">
              Selected AI Helper
            </label>
            <select
              value={selectedAgentId}
              onChange={(e) => setSelectedAgentId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113] px-3 py-2 text-xs font-medium"
            >
              {agents.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.department})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {agents.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-white/15 bg-white dark:bg-[#111113] p-10 text-center space-y-3">
          <p className="text-sm font-medium text-slate-700 dark:text-zinc-300">
            Create an AI helper first to unlock your channel links and embed codes.
          </p>
          <Link
            href="/dashboard/create"
            prefetch={true}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Create Your First AI Helper
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {channels.map((ch) => {
            const Icon = ch.icon;
            const isCopied = copiedKey === ch.id;
            return (
              <div
                key={ch.id}
                className={cn(
                  "rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#111113] p-5 shadow-2xs flex flex-col justify-between gap-4",
                  ch.id === "webchat" && "md:col-span-2"
                )}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-500/30 text-sky-600">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                          {ch.title}
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-zinc-400">{ch.desc}</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-500/30 px-2.5 py-0.5 text-[10px] font-semibold text-sky-700 dark:text-sky-300 shrink-0">
                      {ch.badge}
                    </span>
                  </div>

                  <pre className="rounded-xl border border-slate-200 dark:border-white/10 bg-[#FAFBFD] dark:bg-[#09090B] p-3.5 text-[11px] font-mono text-slate-700 dark:text-zinc-300 overflow-x-auto leading-relaxed">
                    {ch.value}
                  </pre>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => copyText(ch.id, ch.value, ch.copyLabel)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 px-3.5 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy {ch.copyLabel}
                      </>
                    )}
                  </button>

                  {ch.id === "sharelink" && selectedAgent && (
                    <Link
                      href={`/dashboard/agent/${selectedAgent.id}`}
                      prefetch={true}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:underline"
                    >
                      Open Chat
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  )}
                  {ch.id === "webchat" && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                      <Code2 className="h-3.5 w-3.5 text-sky-600" />
                      Ready for any website
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
