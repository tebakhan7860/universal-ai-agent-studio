"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Code2,
  Copy,
  ExternalLink,
  Globe,
  MessageCircle,
  MessageSquare,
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
  window.AgentStudioConfig = {
    agentId: "${selectedAgent?.id || "YOUR_AGENT_ID"}",
    endpoint: "${webhookEndpoint}",
    theme: "sky-light"
  };
</script>
<div id="agentstudio-widget" data-agent="${selectedAgent?.name || "AI Specialist"}"></div>`;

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
      id: "widget",
      title: "Website Chat Widget",
      badge: "Embed Snippet",
      icon: Globe,
      desc: "Drop this lightweight script into your marketing site or help center.",
      value: widgetSnippet,
      copyLabel: "Embed code",
    },
    {
      id: "direct",
      title: "Shareable Direct Chat Link",
      badge: "1-Click Launch",
      icon: Share2,
      desc: "Open or share your agent's dedicated Split-Screen Playground URL.",
      value: directChatUrl,
      copyLabel: "Direct link",
    },
    {
      id: "whatsapp",
      title: "WhatsApp Business",
      badge: "Webhook API",
      icon: MessageCircle,
      desc: "Point your Meta WhatsApp Cloud API webhook to this agent's RAG endpoint.",
      value: `POST ${webhookEndpoint}\nContent-Type: application/json\nBody: { "message": "{{whatsapp_text}}" }`,
      copyLabel: "WhatsApp webhook",
    },
    {
      id: "slack",
      title: "Slack Team Bot",
      badge: "Events API",
      icon: MessageSquare,
      desc: "Connect a Slack App slash command or mention handler to this agent.",
      value: `POST ${webhookEndpoint}\nAuthorization: Bearer <YOUR_SESSION_TOKEN>\nBody: { "message": "{{slack_event_text}}" }`,
      copyLabel: "Slack config",
    },
    {
      id: "telegram",
      title: "Telegram Bot",
      badge: "BotFather",
      icon: Send,
      desc: "Forward incoming Telegram Bot updates directly to your grounded agent.",
      value: `POST ${webhookEndpoint}\nBody: { "message": "{{telegram_message_text}}" }`,
      copyLabel: "Telegram webhook",
    },
  ];

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300 mb-2">
            5. Communication Channels
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Deploy Across Communication Channels
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
            Select any AI agent to copy its Website Widget, Direct Chat Link, WhatsApp, Slack, or
            Telegram setup.
          </p>
        </div>

        {agents.length > 0 && (
          <div className="w-full sm:w-72">
            <label className="block text-[11px] font-medium text-slate-500 mb-1">
              Target AI Agent
            </label>
            <select
              value={selectedAgentId}
              onChange={(e) => setSelectedAgentId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113] px-3 py-2 text-xs font-medium shadow-2xs"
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
            Create an AI Agent first to generate channel embed codes and webhooks.
          </p>
          <Link
            href="/dashboard/create"
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Create Your First Agent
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
                  "rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113] p-5 shadow-[0_4px_20px_-4px_rgba(14,165,233,0.06)] flex flex-col justify-between gap-4",
                  ch.id === "widget" && "md:col-span-2"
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
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#FF6B4A] via-[#F97316] to-[#A855F7] hover:opacity-95 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-all cursor-pointer"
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

                  {ch.id === "direct" && selectedAgent && (
                    <Link
                      href={`/dashboard/agent/${selectedAgent.id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:underline"
                    >
                      Open Playground
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  )}
                  {ch.id === "widget" && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                      <Code2 className="h-3.5 w-3.5 text-sky-600" />
                      Ready for HTML, Next.js, or Webflow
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
