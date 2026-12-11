"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Bot,
  Check,
  Code2,
  Copy,
  ExternalLink,
  Globe,
  Plus,
  Puzzle,
  Share2,
  SlidersHorizontal,
  Webhook,
  X,
} from "lucide-react";
import type { Agent } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useToast } from "./ToastProvider";
import {
  GoogleDriveIcon,
  LinkedInIcon,
  TelegramIcon,
  WhatsAppIcon,
  XSocialIcon,
} from "./BrandIcons";

interface ChannelsDeploymentHubProps {
  agents: Agent[];
  appUrl: string;
}

const INSTALLED_EXTENSIONS = [
  { id: "drive", name: "Google Drive Sync", desc: "Sync folders, Docs, and Sheets automatically.", status: "Active", accent: "bg-[#FFF7ED] border-[#FFE4D6] text-orange-600" },
  { id: "whatsapp-ext", name: "WhatsApp Cloud Helper", desc: "Send approved templates and capture 2-way replies.", status: "Ready", accent: "bg-emerald-50 border-emerald-200 text-emerald-600" },
  { id: "telegram-ext", name: "Telegram Bot Bridge", desc: "Route group and DM messages straight to your helper.", status: "Ready", accent: "bg-sky-50 border-sky-200 text-sky-600" },
  { id: "sheets-ext", name: "Google Sheets Lead Sync", desc: "Import prospect rows into Lead Management.", status: "Ready", accent: "bg-emerald-50 border-emerald-200 text-emerald-700" },
  { id: "webchat-ext", name: "Website Chat Widget", desc: "Embed a branded ivory-sunset chat bubble on any site.", status: "Ready", accent: "bg-[#FDF2F8] border-pink-200 text-pink-600" },
  { id: "webhook-ext", name: "Instant Lead Webhook", desc: "Capture website forms and external signups in real time.", status: "Ready", accent: "bg-[#F5F3FF] border-[#F3E8FF] text-violet-600" },
];

const DIRECTORY_APPS = [
  { name: "HubSpot CRM", category: "CRM", desc: "Sync qualified leads and deal stages automatically." },
  { name: "Slack Alerts", category: "Team Chat", desc: "Notify your sales team when a hot lead replies." },
  { name: "Notion Knowledge", category: "Docs", desc: "Import Notion team wikis and product FAQs." },
  { name: "Zapier & Make", category: "Workflows", desc: "Trigger 5,000+ apps from lead stage changes." },
];

export function ChannelsDeploymentHub({ agents, appUrl }: ChannelsDeploymentHubProps) {
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const channelParam = searchParams.get("channel");
  const sectionParam = searchParams.get("section");
  const [selectedAgentId, setSelectedAgentId] = useState<string>(agents[0]?.id ?? "");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [localChannelId, setLocalChannelId] = useState<string>("whatsapp");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [extEnabled, setExtEnabled] = useState<Record<string, boolean>>({
    drive: true,
    "whatsapp-ext": true,
    "telegram-ext": true,
    "sheets-ext": true,
    "webchat-ext": true,
    "webhook-ext": true,
  });
  const [channelConfigs, setChannelConfigs] = useState<Record<string, string>>({
    whatsapp: "+1 (555) 234-8910",
    telegram: "@my_ai_helper_bot",
    linkedin: "https://linkedin.com/company/your-brand",
    x: "@yourbrand_ai",
    webchat: "https://yourwebsite.com",
    sharelink: "Client Portal Link",
  });
  const [customWebhookUrl, setCustomWebhookUrl] = useState("https://hooks.yourcompany.com/lead-events");

  const activeChannelId = channelParam || localChannelId;
  function setActiveChannelId(id: string) {
    setLocalChannelId(id);
    router.replace(`/dashboard/channels?channel=${id}`);
  }
  const [connectedMap, setConnectedMap] = useState<Record<string, boolean>>({
    whatsapp: true,
    telegram: true,
    linkedin: false,
    x: false,
    webchat: true,
    sharelink: true,
  });
  const [twoWayAutoReply, setTwoWayAutoReply] = useState<Record<string, boolean>>({
    whatsapp: true,
    telegram: true,
    linkedin: false,
    x: false,
    webchat: true,
    sharelink: true,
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
    domain: "${channelConfigs.webchat}",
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
      title: "WhatsApp",
      badge: "Messaging",
      Icon: WhatsAppIcon,
      iconBg: "bg-emerald-50 border-emerald-200",
      desc: "Connect your WhatsApp Business replies so customers get instant answers.",
      fieldLabel: "WhatsApp Business Number",
      sampleQuestion: "Hi, what are your support hours?",
      sampleReply: "We are available Mon–Sat, 9 AM to 7 PM! I can also answer questions right here.",
      value: `POST ${webhookEndpoint}\nContent-Type: application/json\nNumber: ${channelConfigs.whatsapp}\nBody: { "message": "{{whatsapp_text}}" }`,
      copyLabel: "WhatsApp setup",
    },
    {
      id: "telegram",
      title: "Telegram",
      badge: "Bot & Team Chat",
      Icon: TelegramIcon,
      iconBg: "bg-sky-50 border-sky-200",
      desc: "Forward Telegram Bot messages directly to your AI helper.",
      fieldLabel: "Telegram Bot Handle",
      sampleQuestion: "/start Tell me about onboarding",
      sampleReply: "Welcome! Here is the 3-step onboarding checklist from our synced folder.",
      value: `POST ${webhookEndpoint}\nBot: ${channelConfigs.telegram}\nBody: { "message": "{{telegram_message_text}}" }`,
      copyLabel: "Telegram setup",
    },
    {
      id: "linkedin",
      title: "LinkedIn",
      badge: "Outreach & Bio",
      Icon: LinkedInIcon,
      iconBg: "bg-blue-50 border-blue-200",
      desc: "Share your direct helper link on your LinkedIn profile or outreach messages.",
      fieldLabel: "LinkedIn Company / Profile URL",
      sampleQuestion: "Can you share your service overview?",
      sampleReply: "Of course! Here is a quick summary of our services and case studies.",
      value: `LinkedIn Profile: ${channelConfigs.linkedin}\nDirect Helper Link:\n${directChatUrl}`,
      copyLabel: "LinkedIn link",
    },
    {
      id: "x",
      title: "X",
      badge: "Social DM",
      Icon: XSocialIcon,
      iconBg: "bg-slate-100 border-slate-300",
      desc: "Route X direct messages or link your helper right in your X profile bio.",
      fieldLabel: "X Account Handle",
      sampleQuestion: "Is there a free plan to try?",
      sampleReply: "Yes! You can start free right away using the link in our bio.",
      value: `X Handle: ${channelConfigs.x}\nX Profile Link:\n${directChatUrl}`,
      copyLabel: "X link",
    },
    {
      id: "webchat",
      title: "Website Chat",
      badge: "Portal Embed",
      Icon: Globe,
      iconBg: "bg-[#FFF7ED] border-[#FFE4D6] text-orange-600",
      desc: "Embed this floating chat widget on your website or client portal in seconds.",
      fieldLabel: "Allowed Website Domain",
      sampleQuestion: "Where can I download the product guide?",
      sampleReply: "Here is the direct guide summary from our Knowledge Base.",
      value: widgetSnippet,
      copyLabel: "Website Chat code",
    },
    {
      id: "sharelink",
      title: "Public Share Link",
      badge: "1-Click URL",
      Icon: Share2,
      iconBg: "bg-[#F5F3FF] border-[#F3E8FF] text-violet-600",
      desc: "Share a direct link so teammates or clients can chat with this helper right away.",
      fieldLabel: "Link Title",
      sampleQuestion: "Summarize our Q3 client notes",
      sampleReply: "Sure! Here are the 3 key takeaways from your synced Q3 notes.",
      value: `${channelConfigs.sharelink}:\n${directChatUrl}`,
      copyLabel: "Share Link",
    },
  ];

  const activeChannel = channels.find((c) => c.id === activeChannelId) ?? channels[0];

  return (
    <div id="extensions" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#FFE4D6] dark:border-white/10 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F3FF] dark:bg-violet-500/10 border border-[#F3E8FF] dark:border-violet-500/30 px-2.5 py-0.5 text-[11px] font-bold text-violet-700 dark:text-violet-300 mb-2">
            <Puzzle className="h-3 w-3" />
            Communication Channels &amp; Extensions
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-[#1E1B2E] dark:text-white">
            {sectionParam ? "Extensions & Integrations" : "Communication Channels"}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
            Connect WhatsApp, Telegram, LinkedIn, X, Website Chat, and Public Share Link with live previews.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {[
              { id: "installed", label: "Installed Extensions" },
              { id: "directory", label: "App Directory" },
              { id: "custom", label: "Custom Integrations" },
            ].map((ext) => (
              <Link
                key={ext.id}
                href={`/dashboard/channels?section=${ext.id}#extensions`}
                className={cn(
                  "rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors",
                  sectionParam === ext.id
                    ? "border-transparent bg-brand-gradient text-white shadow-xs"
                    : "border-[#FFE4D6] bg-white text-slate-700 hover:bg-orange-50"
                )}
              >
                {ext.label}
              </Link>
            ))}
          </div>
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

      {/* Extensions Panel when opened from Extensions sidebar */}
      {sectionParam === "installed" && (
        <div className="rounded-3xl border border-[#FFE4D6] bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#1E1B2E]">Installed Extensions (6 Ready)</h2>
              <p className="text-xs text-slate-500">Toggle extensions on or off for your workspace.</p>
            </div>
            <Link href="/dashboard/channels" className="text-xs font-semibold text-orange-600 hover:underline">
              Back to Channels
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {INSTALLED_EXTENSIONS.map((ext) => {
              const enabled = extEnabled[ext.id];
              return (
                <div
                  key={ext.id}
                  className="rounded-2xl border border-[#FFE4D6] bg-[#FFFBF9] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className={cn("inline-flex h-8 w-8 items-center justify-center rounded-xl border", ext.accent)}>
                      {ext.id === "drive" ? <GoogleDriveIcon className="h-4 w-4" /> : <Puzzle className="h-4 w-4" />}
                    </span>
                    <button
                      type="button"
                      onClick={() => setExtEnabled((prev) => ({ ...prev, [ext.id]: !prev[ext.id] }))}
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[10px] font-bold border cursor-pointer",
                        enabled
                          ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                          : "bg-white border-slate-200 text-slate-500"
                      )}
                    >
                      {enabled ? "✓ Enabled" : "Paused"}
                    </button>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#1E1B2E]">{ext.name}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{ext.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {sectionParam === "directory" && (
        <div className="rounded-3xl border border-[#F3E8FF] bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#1E1B2E]">App Directory</h2>
              <p className="text-xs text-slate-500">Connect popular business apps with zero setup friction.</p>
            </div>
            <Link href="/dashboard/channels" className="text-xs font-semibold text-violet-600 hover:underline">
              Back to Channels
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {DIRECTORY_APPS.map((app) => (
              <div key={app.name} className="rounded-2xl border border-[#FFE4D6] bg-[#FFFBF9] p-4 flex flex-col justify-between gap-3">
                <div>
                  <span className="rounded-full bg-[#FDF2F8] border border-pink-200 px-2 py-0.5 text-[10px] font-bold text-pink-700">
                    {app.category}
                  </span>
                  <p className="mt-2 text-xs font-bold text-[#1E1B2E]">{app.name}</p>
                  <p className="text-[11px] text-slate-500 mt-1">{app.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toast({ type: "success", title: `${app.name} added to preview queue` })}
                  className="w-full rounded-xl border border-[#FFE4D6] bg-white hover:bg-orange-50 py-1.5 text-xs font-semibold text-[#1E1B2E] cursor-pointer"
                >
                  Connect App
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {sectionParam === "custom" && (
        <div className="rounded-3xl border border-[#FFE4D6] bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#1E1B2E] flex items-center gap-2">
                <Webhook className="h-4 w-4 text-orange-600" />
                Custom Integrations &amp; Webhooks
              </h2>
              <p className="text-xs text-slate-500">Route events from any custom app into your AI helpers or Lead Management.</p>
            </div>
            <Link href="/dashboard/channels" className="text-xs font-semibold text-orange-600 hover:underline">
              Back to Channels
            </Link>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="url"
              value={customWebhookUrl}
              onChange={(e) => setCustomWebhookUrl(e.target.value)}
              className="flex-1 rounded-xl border border-[#FFE4D6] bg-[#FFFBF9] px-3.5 py-2 text-xs font-mono text-[#1E1B2E]"
            />
            <button
              type="button"
              onClick={() => toast({ type: "success", title: "Custom webhook endpoint saved" })}
              className="rounded-xl bg-brand-gradient px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              Save Webhook
            </button>
          </div>
        </div>
      )}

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

          {/* 6 Channel Tiles with Real Brand Icons */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {channels.map((ch) => {
              const Icon = ch.Icon;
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
                      className={`flex h-9 w-9 items-center justify-center rounded-xl border ${ch.iconBg}`}
                    >
                      <Icon className="h-5 w-5" />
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
                    <p className="text-[10px] text-slate-500">
                      {twoWayAutoReply[ch.id] ? "2-Way AI Active" : "Assisted Copy"}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Setup + Live Channel Preview Visual */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 rounded-3xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#111113] p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl border ${activeChannel.iconBg}`}
                  >
                    <activeChannel.Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-[#1E1B2E] dark:text-white">
                      {activeChannel.title} Setup
                    </h2>
                    <p className="text-xs text-slate-500">{activeChannel.desc}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#FFE4D6] bg-[#FFFBF9] hover:bg-orange-50 px-3 py-2 text-xs font-semibold text-[#1E1B2E] cursor-pointer"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5 text-orange-600" />
                    Configure
                  </button>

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

              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-slate-600">
                  {activeChannel.fieldLabel}
                </label>
                <input
                  type="text"
                  value={channelConfigs[activeChannel.id] ?? ""}
                  onChange={(e) =>
                    setChannelConfigs((prev) => ({
                      ...prev,
                      [activeChannel.id]: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-[#FFE4D6] bg-[#FFFBF9] px-3.5 py-2 text-xs text-[#1E1B2E] focus:border-orange-400 focus:outline-none"
                />
              </div>

              <pre className="rounded-2xl border border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#0c0c0f] p-4 text-[11px] font-mono text-slate-700 dark:text-zinc-300 overflow-x-auto">
                {activeChannel.value}
              </pre>

              <div className="rounded-2xl border border-[#FFE4D6] bg-[#FFFBF9] p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-[#1E1B2E]">
                    Outbound AI Messaging + Auto-Reply:{" "}
                    <span
                      className={
                        twoWayAutoReply[activeChannel.id] ? "text-emerald-600" : "text-amber-600"
                      }
                    >
                      {twoWayAutoReply[activeChannel.id]
                        ? "Active (2-Way Auto)"
                        : "Assisted (Copy & Send)"}
                    </span>
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Use this channel inside Lead Management for AI outreach and 2-way replies.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setTwoWayAutoReply((prev) => ({
                        ...prev,
                        [activeChannel.id]: !prev[activeChannel.id],
                      }))
                    }
                    className="rounded-xl border border-[#FFE4D6] bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-orange-50 cursor-pointer"
                  >
                    Toggle 2-Way
                  </button>
                  <Link
                    href="/dashboard/leads?section=outreach"
                    prefetch={true}
                    className="rounded-xl bg-brand-gradient px-3 py-1.5 text-[11px] font-semibold text-white"
                  >
                    Open Lead Outreach →
                  </Link>
                </div>
              </div>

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

            {/* Realistic Live Channel Preview Visual */}
            <div className="lg:col-span-5 rounded-3xl border border-[#F3E8FF] dark:border-white/10 bg-white dark:bg-[#111113] p-5 shadow-xs flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between border-b border-[#FFE4D6] pb-3">
                <div className="flex items-center gap-2">
                  <activeChannel.Icon className="h-4 w-4" />
                  <span className="text-xs font-bold text-[#1E1B2E]">
                    {activeChannel.title} Live Preview
                  </span>
                </div>
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  {selectedAgent?.name || "AI Helper"}
                </span>
              </div>

              <div className="space-y-3 bg-[#FFFBF9] rounded-2xl border border-[#FFE4D6] p-4">
                <div className="flex justify-end">
                  <div className="rounded-2xl rounded-tr-sm bg-[#FFF7ED] border border-[#FFE4D6] px-3 py-2 text-xs text-[#1E1B2E] max-w-[85%]">
                    {activeChannel.sampleQuestion}
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-brand-gradient text-white">
                    <Bot className="h-3.5 w-3.5" />
                  </div>
                  <div className="rounded-2xl rounded-tl-sm bg-white border border-[#FFE4D6] px-3 py-2 text-xs text-[#1E1B2E] max-w-[85%] shadow-2xs">
                    {activeChannel.sampleReply}
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-slate-500">
                Preview shows how <strong>{selectedAgent?.name || "your helper"}</strong> replies
                to visitors on {activeChannel.title}.
              </p>
            </div>
          </div>
        </>
      )}

      {/* Channel Configuration Slide-Over Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-slate-900/35" onClick={() => setDrawerOpen(false)} />
          <div className="relative z-10 w-full max-w-md bg-white h-full border-l border-[#FFE4D6] p-6 flex flex-col justify-between shadow-2xl">
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-[#FFE4D6] pb-4">
                <div className="flex items-center gap-2.5">
                  <span className={`flex h-9 w-9 items-center justify-center rounded-xl border ${activeChannel.iconBg}`}>
                    <activeChannel.Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#1E1B2E]">{activeChannel.title} Settings</h3>
                    <p className="text-[11px] text-slate-500">{activeChannel.badge}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-orange-50 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1E1B2E] mb-1">
                    {activeChannel.fieldLabel}
                  </label>
                  <input
                    type="text"
                    value={channelConfigs[activeChannel.id] ?? ""}
                    onChange={(e) =>
                      setChannelConfigs((prev) => ({
                        ...prev,
                        [activeChannel.id]: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-[#FFE4D6] bg-[#FFFBF9] px-3.5 py-2 text-xs text-[#1E1B2E]"
                  />
                </div>

                <div className="rounded-2xl border border-[#FFE4D6] bg-[#FFFBF9] p-3.5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-[#1E1B2E]">Auto-Reply Enabled</p>
                    <p className="text-[11px] text-slate-500">Let your helper respond automatically.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setTwoWayAutoReply((prev) => ({
                        ...prev,
                        [activeChannel.id]: !prev[activeChannel.id],
                      }))
                    }
                    className={cn(
                      "rounded-full px-3 py-1 text-[11px] font-bold border cursor-pointer",
                      twoWayAutoReply[activeChannel.id]
                        ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                        : "bg-white border-slate-200 text-slate-600"
                    )}
                  >
                    {twoWayAutoReply[activeChannel.id] ? "ON" : "OFF"}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                toast({ type: "success", title: `${activeChannel.title} settings updated` });
              }}
              className="w-full rounded-xl bg-brand-gradient py-2.5 text-xs font-semibold text-white shadow-sm cursor-pointer"
            >
              Save Channel Settings
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
