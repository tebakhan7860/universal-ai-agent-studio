"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Bot,
  CalendarClock,
  Check,
  Copy,
  FileSpreadsheet,
  Loader2,
  Mail,
  MessageSquare,
  PauseCircle,
  PlayCircle,
  Plus,
  Search,
  Send,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import type { Agent, Lead, LeadStage } from "@/lib/types";
import { cn, formatRelativeTime } from "@/lib/utils";
import { useToast } from "./ToastProvider";
import {
  LinkedInIcon,
  TelegramIcon,
  WhatsAppIcon,
} from "./BrandIcons";

interface LeadManagementHubProps {
  initialLeads: Lead[];
  agents: Agent[];
  schemaReady: boolean;
  appUrl: string;
}

type LeadTab = "import" | "pipeline" | "outreach" | "replies";

const STAGES: LeadStage[] = [
  "New",
  "Contacted",
  "Replied",
  "Hot Lead",
  "Follow-Up",
  "Converted",
];

const STAGE_STYLES: Record<LeadStage, string> = {
  New: "bg-sky-50 text-sky-700 border-sky-200",
  Contacted: "bg-amber-50 text-amber-700 border-amber-200",
  Replied: "bg-violet-50 text-violet-700 border-violet-200",
  "Hot Lead": "bg-[#FFF7ED] text-orange-700 border-orange-200",
  "Follow-Up": "bg-[#FDF2F8] text-pink-700 border-pink-200",
  Converted: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

function parseCsvRows(text: string): { headers: string[]; rows: string[][] } {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return { headers: [], rows: [] };

  const splitLine = (line: string) =>
    line.split(",").map((cell) => cell.replace(/^"|"$/g, "").trim());

  const headers = splitLine(lines[0]);
  const rows = lines.slice(1).map(splitLine);
  return { headers, rows };
}

export function LeadManagementHub({
  initialLeads,
  agents,
  schemaReady,
  appUrl,
}: LeadManagementHubProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const sectionParam = searchParams.get("section");
  const [localTab, setLocalTab] = useState<LeadTab>("pipeline");
  const activeTab: LeadTab =
    sectionParam === "import" ||
    sectionParam === "pipeline" ||
    sectionParam === "outreach" ||
    sectionParam === "replies"
      ? sectionParam
      : localTab;

  function switchTab(tab: LeadTab) {
    setLocalTab(tab);
    router.replace(`/dashboard/leads?section=${tab}`);
  }

  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [savingLead, setSavingLead] = useState(false);

  // Single Lead Form
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [requirement, setRequirement] = useState("");
  const [source, setSource] = useState("Manual");

  // CSV Import & Column Mapping
  const [csvHeaders, setCsvHeaders] = useState<string[]>([]);
  const [csvRows, setCsvRows] = useState<string[][]>([]);
  const [colMap, setColMap] = useState({
    name: 0,
    phone: 1,
    email: 2,
    company: 3,
    requirement: 4,
  });
  const [importingCsv, setImportingCsv] = useState(false);

  // Pipeline Filters & Drawer
  const [stageFilter, setStageFilter] = useState<LeadStage | "All">("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [drawerLeadId, setDrawerLeadId] = useState<string | null>(null);

  // AI Outreach State
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>(
    initialLeads.slice(0, 3).map((l) => l.id)
  );
  const [selectedAgentId, setSelectedAgentId] = useState<string>(agents[0]?.id ?? "");
  const [outreachChannel, setOutreachChannel] = useState<
    "WhatsApp" | "Telegram" | "Email" | "Web Chat" | "LinkedIn / X"
  >("WhatsApp");
  const [customContext, setCustomContext] = useState("");
  const [waPhoneId, setWaPhoneId] = useState("");
  const [waToken, setWaToken] = useState("");
  const [waMode, setWaMode] = useState<"message" | "template">("message");
  const [dailyLimit, setDailyLimit] = useState(25);
  const [delaySeconds, setDelaySeconds] = useState(8);
  const [previews, setPreviews] = useState<
    Array<{ leadId: string; fullName: string; aiPaused: boolean; message: string }>
  >([]);
  const [outreachBusy, setOutreachBusy] = useState(false);

  // Replies & Follow-up State
  const [replyLeadId, setReplyLeadId] = useState<string>(initialLeads[0]?.id ?? "");
  const [replyChannel, setReplyChannel] = useState("WhatsApp");
  const [replyText, setReplyText] = useState("");
  const [loggingReply, setLoggingReply] = useState(false);

  const drawerLead = leads.find((l) => l.id === drawerLeadId) ?? null;

  const filteredLeads = leads.filter((l) => {
    const matchesStage = stageFilter === "All" || l.stage === stageFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      l.full_name.toLowerCase().includes(q) ||
      (l.company || "").toLowerCase().includes(q) ||
      (l.email || "").toLowerCase().includes(q) ||
      (l.phone || "").toLowerCase().includes(q);
    return matchesStage && matchesSearch;
  });

  async function handleAddSingleLead(e: React.FormEvent) {
    e.preventDefault();
    if (!fullName.trim()) return;
    setSavingLead(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName.trim(),
          phone: phone.trim() || null,
          email: email.trim() || null,
          company: company.trim() || null,
          requirement: requirement.trim() || null,
          source,
          stage: "New",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save lead");

      setLeads((prev) => [...(data.leads ?? []), ...prev]);
      setFullName("");
      setPhone("");
      setEmail("");
      setCompany("");
      setRequirement("");
      toast({ type: "success", title: "Lead added to pipeline" });
      switchTab("pipeline");
    } catch (err) {
      toast({
        type: "error",
        title: "Could not add lead",
        description: err instanceof Error ? err.message : "Error saving lead",
      });
    } finally {
      setSavingLead(false);
    }
  }

  function handleCsvUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const { headers, rows } = parseCsvRows(text);
      setCsvHeaders(headers);
      setCsvRows(rows);
      const findIdx = (keys: string[], fallback: number) => {
        const idx = headers.findIndex((h) =>
          keys.some((k) => h.toLowerCase().includes(k))
        );
        return idx >= 0 ? idx : fallback;
      };
      setColMap({
        name: findIdx(["name", "full"], 0),
        phone: findIdx(["phone", "whatsapp", "mobile"], 1),
        email: findIdx(["email", "mail"], 2),
        company: findIdx(["company", "org", "business"], 3),
        requirement: findIdx(["req", "note", "interest", "need"], 4),
      });
    };
    reader.readAsText(file);
  }

  async function handleBulkImportCsv() {
    if (csvRows.length === 0) return;
    setImportingCsv(true);
    try {
      const payload = csvRows
        .map((row) => ({
          full_name: row[colMap.name] || "Imported Lead",
          phone: row[colMap.phone] || null,
          email: row[colMap.email] || null,
          company: row[colMap.company] || null,
          requirement: row[colMap.requirement] || null,
          source: "CSV Import",
          stage: "New" as const,
        }))
        .filter((r) => r.full_name.trim().length > 0);

      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leads: payload }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "CSV import failed");

      setLeads((prev) => [...(data.leads ?? []), ...prev]);
      setCsvHeaders([]);
      setCsvRows([]);
      toast({
        type: "success",
        title: `Imported ${data.leads?.length ?? payload.length} leads`,
      });
      switchTab("pipeline");
    } catch (err) {
      toast({
        type: "error",
        title: "Import failed",
        description: err instanceof Error ? err.message : "Error",
      });
    } finally {
      setImportingCsv(false);
    }
  }

  async function handleUpdateLead(
    id: string,
    patch: { stage?: LeadStage; ai_paused?: boolean; follow_up_at?: string | null }
  ) {
    try {
      const res = await fetch("/api/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");
      setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, ...data.lead } : l)));
      toast({ type: "success", title: "Lead updated" });
    } catch (err) {
      toast({
        type: "error",
        title: "Could not update lead",
        description: err instanceof Error ? err.message : "Error",
      });
    }
  }

  async function handleDeleteLead(id: string) {
    try {
      const res = await fetch(`/api/leads?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Delete failed");
      setLeads((prev) => prev.filter((l) => l.id !== id));
      if (drawerLeadId === id) setDrawerLeadId(null);
      toast({ type: "info", title: "Lead removed" });
    } catch {
      toast({ type: "error", title: "Could not delete lead" });
    }
  }

  async function runOutreach(action: "preview" | "send") {
    if (selectedLeadIds.length === 0) {
      toast({ type: "error", title: "Select at least one lead first" });
      return;
    }
    setOutreachBusy(true);
    try {
      const res = await fetch("/api/leads/outreach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadIds: selectedLeadIds,
          agentId: selectedAgentId || null,
          channel: outreachChannel,
          action,
          customContext: customContext.trim() || null,
          whatsappPhoneId: waPhoneId.trim() || null,
          whatsappAccessToken: waToken.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Outreach failed");

      setPreviews(data.previews ?? []);
      if (action === "send") {
        toast({
          type: "success",
          title: `Outreach processed for ${data.results?.length ?? 0} lead(s)`,
        });
        const refreshRes = await fetch("/api/leads");
        if (refreshRes.ok) {
          const refreshed = await refreshRes.json();
          setLeads(refreshed.leads ?? []);
        }
      }
    } catch (err) {
      toast({
        type: "error",
        title: "Outreach error",
        description: err instanceof Error ? err.message : "Error",
      });
    } finally {
      setOutreachBusy(false);
    }
  }

  async function handleLogReply(e: React.FormEvent) {
    e.preventDefault();
    if (!replyLeadId || !replyText.trim()) return;
    setLoggingReply(true);
    try {
      const res = await fetch("/api/leads/webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId: replyLeadId,
          channel: replyChannel,
          message: replyText.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to log reply");
      setReplyText("");
      toast({ type: "success", title: "Inbound reply logged & stage updated to Replied" });
      const refreshRes = await fetch("/api/leads");
      if (refreshRes.ok) {
        const refreshed = await refreshRes.json();
        setLeads(refreshed.leads ?? []);
      }
    } catch (err) {
      toast({
        type: "error",
        title: "Could not log reply",
        description: err instanceof Error ? err.message : "Error",
      });
    } finally {
      setLoggingReply(false);
    }
  }

  const allMessages = leads
    .flatMap((lead) =>
      (lead.lead_messages ?? []).map((m) => ({
        ...m,
        leadName: lead.full_name,
        leadStage: lead.stage,
      }))
    )
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#FFE4D6] dark:border-white/10 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF2F8] dark:bg-rose-500/10 border border-pink-200 dark:border-pink-500/30 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 dark:text-rose-300 mb-2">
            Lead Management &amp; AI Outreach
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-[#1E1B2E] dark:text-white">
            Lead Management
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
            Add or import leads, track your pipeline, send personalized AI outreach, and manage
            2-way replies.
          </p>
        </div>

        <button
          type="button"
          onClick={() => switchTab("import")}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-gradient hover:opacity-95 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-orange-500/15 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add / Import Leads
        </button>
      </div>

      {!schemaReady && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3 text-xs text-amber-800">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
          <div>
            <p className="font-bold">Database Table Setup Needed</p>
            <p className="mt-0.5">
              Run <code className="font-mono font-semibold">supabase/leads_upgrade.sql</code> in
              your Supabase SQL Editor to enable saving leads and 2-way message logs.
            </p>
          </div>
        </div>
      )}

      {/* Sub-Section Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: "import" as const, label: "Add & Import Leads", icon: UserPlus },
          { id: "pipeline" as const, label: `Lead Pipeline (${leads.length})`, icon: Users },
          { id: "outreach" as const, label: "AI Outreach", icon: Send },
          { id: "replies" as const, label: `Replies & Follow-Ups (${allMessages.length})`, icon: MessageSquare },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchTab(tab.id)}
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

      {/* SUB-SECTION 1: Add & Import Leads */}
      {activeTab === "import" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddSingleLead}
            className="lg:col-span-6 rounded-3xl border border-[#FFE4D6] bg-white p-6 shadow-xs space-y-4"
          >
            <h2 className="text-sm font-bold text-[#1E1B2E] flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-orange-500" />
              Add a Single Lead
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Priya Sharma"
                  className="w-full rounded-xl border border-[#FFE4D6] bg-[#FFFBF9] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">WhatsApp / Phone</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 555 234 5678"
                  className="w-full rounded-xl border border-[#FFE4D6] bg-[#FFFBF9] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="priya@company.com"
                  className="w-full rounded-xl border border-[#FFE4D6] bg-[#FFFBF9] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Company</label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Acme Corp"
                  className="w-full rounded-xl border border-[#FFE4D6] bg-[#FFFBF9] px-3 py-2 text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Source</label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="w-full rounded-xl border border-[#FFE4D6] bg-[#FFFBF9] px-3 py-2 text-xs"
              >
                <option value="Manual">Manual Entry</option>
                <option value="Website Chat">Website Chat</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="LinkedIn">LinkedIn</option>
                <option value="Google Sheets">Google Sheets</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Requirement / Notes</label>
              <textarea
                rows={2}
                value={requirement}
                onChange={(e) => setRequirement(e.target.value)}
                placeholder="Interested in customer support AI helper for 3 team members..."
                className="w-full rounded-xl border border-[#FFE4D6] bg-[#FFFBF9] px-3 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={savingLead}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-gradient hover:opacity-95 px-5 py-2.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
            >
              {savingLead && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save Lead
            </button>
          </form>

          <div className="lg:col-span-6 space-y-5">
            {/* CSV / Excel Upload */}
            <div className="rounded-3xl border border-[#FFE4D6] bg-white p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#1E1B2E] flex items-center gap-2">
                  <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                  Import CSV / Excel Sheet
                </h2>
                <label className="inline-flex items-center gap-1.5 rounded-xl border border-[#FFE4D6] bg-[#FFF7ED] hover:bg-orange-100 px-3 py-1.5 text-xs font-semibold text-orange-700 cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  Upload CSV
                  <input
                    type="file"
                    accept=".csv,.txt"
                    onChange={handleCsvUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <p className="text-xs text-slate-600">
                Upload a CSV file exported from Excel or Google Sheets, map columns below, and save
                all leads at once.
              </p>

              {csvHeaders.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-[#FFE4D6]">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {(["name", "phone", "email", "company", "requirement"] as const).map((field) => (
                      <div key={field}>
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                          {field}
                        </label>
                        <select
                          value={colMap[field]}
                          onChange={(e) =>
                            setColMap((prev) => ({ ...prev, [field]: Number(e.target.value) }))
                          }
                          className="w-full rounded-lg border border-[#FFE4D6] bg-[#FFFBF9] px-2 py-1.5 text-xs"
                        >
                          {csvHeaders.map((h, i) => (
                            <option key={`${h}-${i}`} value={i}>
                              {h || `Col ${i + 1}`}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs font-semibold text-emerald-700">
                    Ready to import {csvRows.length} row(s)
                  </p>
                  <button
                    type="button"
                    disabled={importingCsv}
                    onClick={handleBulkImportCsv}
                    className="inline-flex items-center gap-2 rounded-xl bg-brand-gradient px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    {importingCsv && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Import All Leads
                  </button>
                </div>
              )}
            </div>

            {/* Auto-Capture Webhook Card */}
            <div className="rounded-3xl border border-[#F3E8FF] bg-[#F5F3FF]/50 p-5 space-y-2">
              <p className="text-xs font-bold text-violet-700">
                Auto-Capture from Website Chat &amp; Webhooks
              </p>
              <p className="text-xs text-slate-600">
                Send leads or inbound replies directly to your workspace endpoint:
              </p>
              <code className="block rounded-xl border border-[#F3E8FF] bg-white px-3 py-2 text-[11px] font-mono text-slate-700 overflow-x-auto">
                {appUrl}/api/leads/webhook
              </code>
            </div>
          </div>
        </div>
      )}

      {/* SUB-SECTION 2: Lead Pipeline */}
      {activeTab === "pipeline" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(["All", ...STAGES] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStageFilter(st)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer",
                    stageFilter === st
                      ? "border-transparent bg-brand-gradient text-white"
                      : "border-[#FFE4D6] bg-white text-slate-600 hover:bg-orange-50"
                  )}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, company, phone..."
                className="w-full rounded-xl border border-[#FFE4D6] bg-white pl-8 pr-3 py-2 text-xs"
              />
            </div>
          </div>

          {filteredLeads.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#FFE4D6] bg-white p-10 text-center space-y-3">
              <Users className="h-8 w-8 text-orange-500 mx-auto" />
              <p className="text-sm font-bold text-[#1E1B2E]">No leads in this view</p>
              <p className="text-xs text-slate-500">
                Add a lead manually or upload a CSV sheet to start your AI outreach pipeline.
              </p>
              <button
                type="button"
                onClick={() => switchTab("import")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-gradient px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Your First Lead
              </button>
            </div>
          ) : (
            <div className="rounded-3xl border border-[#FFE4D6] bg-white overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FFFBF9] border-b border-[#FFE4D6] text-[11px] font-bold uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Lead</th>
                      <th className="px-4 py-3">Contact</th>
                      <th className="px-4 py-3">Requirement</th>
                      <th className="px-4 py-3">Stage</th>
                      <th className="px-4 py-3">AI Mode</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#FFE4D6]/60">
                    {filteredLeads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-[#FFFBF9]">
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => setDrawerLeadId(lead.id)}
                            className="font-bold text-[#1E1B2E] hover:text-orange-600 text-left cursor-pointer"
                          >
                            {lead.full_name}
                          </button>
                          <p className="text-[11px] text-slate-500">
                            {lead.company || lead.source}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-[11px] text-slate-600">
                          {lead.phone && <div>{lead.phone}</div>}
                          {lead.email && <div className="text-slate-400">{lead.email}</div>}
                        </td>
                        <td className="px-4 py-3 max-w-[220px] truncate text-slate-600">
                          {lead.requirement || "—"}
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={lead.stage}
                            onChange={(e) =>
                              handleUpdateLead(lead.id, {
                                stage: e.target.value as LeadStage,
                              })
                            }
                            className={cn(
                              "rounded-full border px-2.5 py-1 text-[11px] font-bold cursor-pointer",
                              STAGE_STYLES[lead.stage]
                            )}
                          >
                            {STAGES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateLead(lead.id, { ai_paused: !lead.ai_paused })
                            }
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold cursor-pointer",
                              lead.ai_paused
                                ? "border-amber-200 bg-amber-50 text-amber-700"
                                : "border-emerald-200 bg-emerald-50 text-emerald-700"
                            )}
                          >
                            {lead.ai_paused ? (
                              <>
                                <PauseCircle className="h-3 w-3" />
                                Manual
                              </>
                            ) : (
                              <>
                                <PlayCircle className="h-3 w-3" />
                                AI Active
                              </>
                            )}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => setDrawerLeadId(lead.id)}
                            className="text-xs font-semibold text-orange-600 hover:underline cursor-pointer"
                          >
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteLead(lead.id)}
                            className="text-slate-400 hover:text-rose-600 cursor-pointer"
                            title="Delete lead"
                          >
                            <Trash2 className="h-3.5 w-3.5 inline" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUB-SECTION 3: AI Outreach */}
      {activeTab === "outreach" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-3xl border border-[#FFE4D6] bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#1E1B2E]">
                1. Select Target Leads ({selectedLeadIds.length})
              </h2>
              <button
                type="button"
                onClick={() =>
                  setSelectedLeadIds(
                    leads
                      .filter((l) => l.stage === "New" || l.stage === "Follow-Up")
                      .map((l) => l.id)
                  )
                }
                className="text-[11px] font-semibold text-orange-600 hover:underline cursor-pointer"
              >
                Select New &amp; Follow-Up
              </button>
            </div>

            <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
              {leads.length === 0 ? (
                <p className="text-xs text-slate-500">Add leads first to run AI outreach.</p>
              ) : (
                leads.map((lead) => {
                  const checked = selectedLeadIds.includes(lead.id);
                  return (
                    <label
                      key={lead.id}
                      className={cn(
                        "flex items-center justify-between gap-2 rounded-2xl border p-3 cursor-pointer transition-colors",
                        checked ? "border-orange-300 bg-[#FFF7ED]" : "border-[#FFE4D6] bg-[#FFFBF9]"
                      )}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setSelectedLeadIds((prev) =>
                              prev.includes(lead.id)
                                ? prev.filter((id) => id !== lead.id)
                                : [...prev, lead.id]
                            )
                          }
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#1E1B2E] truncate">
                            {lead.full_name}
                          </p>
                          <p className="text-[10px] text-slate-500 truncate">
                            {lead.stage} · {lead.phone || lead.email || "No contact"}
                          </p>
                        </div>
                      </div>
                      {lead.ai_paused && (
                        <span className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[9px] font-bold text-amber-700">
                          AI Paused
                        </span>
                      )}
                    </label>
                  );
                })
              )}
            </div>

            <div className="space-y-3 pt-2 border-t border-[#FFE4D6]">
              <div>
                <label className="block text-xs font-semibold mb-1">Choose AI Helper</label>
                <select
                  value={selectedAgentId}
                  onChange={(e) => setSelectedAgentId(e.target.value)}
                  className="w-full rounded-xl border border-[#FFE4D6] bg-[#FFFBF9] px-3 py-2 text-xs"
                >
                  {agents.length === 0 ? (
                    <option value="">Default Studio Helper</option>
                  ) : (
                    agents.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.department})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold mb-1">
                    Daily Limit (Safe)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={dailyLimit}
                    onChange={(e) => setDailyLimit(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#FFE4D6] bg-[#FFFBF9] px-3 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold mb-1">
                    Delay (Seconds)
                  </label>
                  <input
                    type="number"
                    min={2}
                    max={120}
                    value={delaySeconds}
                    onChange={(e) => setDelaySeconds(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#FFE4D6] bg-[#FFFBF9] px-3 py-1.5 text-xs"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-3xl border border-[#FFE4D6] bg-white p-6 space-y-4">
            <h2 className="text-sm font-bold text-[#1E1B2E]">
              2. Channel, Personalization &amp; Send
            </h2>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "WhatsApp", Icon: WhatsAppIcon },
                  { id: "Telegram", Icon: TelegramIcon },
                  { id: "Email", Icon: Mail },
                  { id: "Web Chat", Icon: Bot },
                  { id: "LinkedIn / X", Icon: LinkedInIcon },
                ] as const
              ).map((ch) => {
                const Icon = ch.Icon;
                const active = outreachChannel === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setOutreachChannel(ch.id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer",
                      active
                        ? "border-orange-400 bg-[#FFF7ED] text-orange-700"
                        : "border-[#FFE4D6] bg-[#FFFBF9] text-slate-700"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {ch.id}
                  </button>
                );
              })}
            </div>

            {outreachChannel === "WhatsApp" && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-emerald-800">
                    WhatsApp Cloud API Settings (Optional for Live Auto-Send)
                  </p>
                  <select
                    value={waMode}
                    onChange={(e) => setWaMode(e.target.value as "message" | "template")}
                    className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-[11px] font-semibold"
                  >
                    <option value="message">24h Session Message</option>
                    <option value="template">Approved Template</option>
                  </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={waPhoneId}
                    onChange={(e) => setWaPhoneId(e.target.value)}
                    placeholder="Phone Number ID"
                    className="rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    type="password"
                    value={waToken}
                    onChange={(e) => setWaToken(e.target.value)}
                    placeholder="Cloud API Access Token"
                    className="rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold mb-1">
                Extra Offer / Knowledge Note (Optional)
              </label>
              <input
                type="text"
                value={customContext}
                onChange={(e) => setCustomContext(e.target.value)}
                placeholder="e.g., Mention our 14-day guided onboarding or attach pricing link..."
                className="w-full rounded-xl border border-[#FFE4D6] bg-[#FFFBF9] px-3 py-2 text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={outreachBusy}
                onClick={() => runOutreach("preview")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#FFE4D6] bg-[#FFFBF9] hover:bg-orange-50 px-4 py-2 text-xs font-semibold text-[#1E1B2E] cursor-pointer"
              >
                {outreachBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Generate Personalized Previews
              </button>

              <button
                type="button"
                disabled={outreachBusy}
                onClick={() => runOutreach("send")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-gradient hover:opacity-95 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                {outreachChannel === "LinkedIn / X"
                  ? "Log & Copy Outreach"
                  : "Send / Log Outreach"}
              </button>
            </div>

            {previews.length > 0 && (
              <div className="space-y-2.5 pt-2 border-t border-[#FFE4D6]">
                <p className="text-xs font-bold text-[#1E1B2E]">
                  Personalized AI Message Previews
                </p>
                {previews.map((p) => (
                  <div
                    key={p.leadId}
                    className="rounded-2xl border border-[#FFE4D6] bg-[#FFFBF9] p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-orange-700">{p.fullName}</span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(p.message);
                          toast({ type: "success", title: "Copied message" });
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-orange-600 cursor-pointer"
                      >
                        <Copy className="h-3 w-3" />
                        Copy
                      </button>
                    </div>
                    <p className="text-xs text-slate-700 whitespace-pre-wrap">{p.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-SECTION 4: Replies & Follow-Ups */}
      {activeTab === "replies" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleLogReply}
            className="lg:col-span-5 rounded-3xl border border-[#FFE4D6] bg-white p-6 space-y-4"
          >
            <h2 className="text-sm font-bold text-[#1E1B2E] flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-pink-600" />
              Log Inbound Reply &amp; Follow-Up
            </h2>
            <div>
              <label className="block text-xs font-semibold mb-1">Lead</label>
              <select
                value={replyLeadId}
                onChange={(e) => setReplyLeadId(e.target.value)}
                className="w-full rounded-xl border border-[#FFE4D6] bg-[#FFFBF9] px-3 py-2 text-xs"
              >
                {leads.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.full_name} ({l.stage})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Channel</label>
              <select
                value={replyChannel}
                onChange={(e) => setReplyChannel(e.target.value)}
                className="w-full rounded-xl border border-[#FFE4D6] bg-[#FFFBF9] px-3 py-2 text-xs"
              >
                <option value="WhatsApp">WhatsApp</option>
                <option value="Telegram">Telegram</option>
                <option value="Email">Email</option>
                <option value="LinkedIn">LinkedIn</option>
                <option value="Web Chat">Web Chat</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Inbound Reply Text</label>
              <textarea
                rows={3}
                required
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Yes, please send me pricing details for 5 seats..."
                className="w-full rounded-xl border border-[#FFE4D6] bg-[#FFFBF9] px-3 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={loggingReply || leads.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-gradient px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
            >
              {loggingReply && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <Check className="h-3.5 w-3.5" />
              Log Reply &amp; Mark Replied
            </button>
          </form>

          <div className="lg:col-span-7 rounded-3xl border border-[#FFE4D6] bg-white p-6 space-y-3">
            <h2 className="text-sm font-bold text-[#1E1B2E]">
              2-Way Conversation Timeline ({allMessages.length})
            </h2>
            {allMessages.length === 0 ? (
              <p className="text-xs text-slate-500">
                No outbound or inbound lead messages logged yet.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                {allMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      "rounded-2xl border p-3.5 space-y-1",
                      msg.direction === "inbound"
                        ? "border-violet-200 bg-[#F5F3FF]/60"
                        : "border-[#FFE4D6] bg-[#FFFBF9]"
                    )}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-[#1E1B2E]">
                        {msg.leadName} ·{" "}
                        <span
                          className={
                            msg.direction === "inbound" ? "text-violet-700" : "text-orange-600"
                          }
                        >
                          {msg.direction === "inbound" ? "Inbound Reply" : "AI Outbound"}
                        </span>
                      </span>
                      <span className="text-slate-400">
                        {msg.channel} · {formatRelativeTime(msg.created_at)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700">{msg.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Slide-Over Lead Detail Drawer */}
      {drawerLead && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-slate-900/35"
            onClick={() => setDrawerLeadId(null)}
          />
          <div className="relative z-10 w-full max-w-md h-full bg-white border-l border-[#FFE4D6] p-6 overflow-y-auto space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#FFE4D6] pb-3">
              <div>
                <h3 className="text-base font-bold text-[#1E1B2E]">{drawerLead.full_name}</h3>
                <p className="text-xs text-slate-500">
                  {drawerLead.company || drawerLead.source}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerLeadId(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-orange-50 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <p>
                <strong>Phone:</strong> {drawerLead.phone || "—"}
              </p>
              <p>
                <strong>Email:</strong> {drawerLead.email || "—"}
              </p>
              <p>
                <strong>Requirement:</strong> {drawerLead.requirement || "—"}
              </p>
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-[#FFE4D6] bg-[#FFFBF9] p-3">
              <span className="text-xs font-bold">Pause AI / Manual Reply</span>
              <button
                type="button"
                onClick={() =>
                  handleUpdateLead(drawerLead.id, { ai_paused: !drawerLead.ai_paused })
                }
                className={cn(
                  "rounded-full border px-3 py-1 text-[11px] font-bold cursor-pointer",
                  drawerLead.ai_paused
                    ? "border-amber-200 bg-amber-50 text-amber-700"
                    : "border-emerald-200 bg-emerald-50 text-emerald-700"
                )}
              >
                {drawerLead.ai_paused ? "Manual Mode ON" : "AI Auto Active"}
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-[#1E1B2E]">Message Log</p>
              {(drawerLead.lead_messages?.length ?? 0) === 0 ? (
                <p className="text-xs text-slate-500">No messages sent or received yet.</p>
              ) : (
                drawerLead.lead_messages?.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl border border-[#FFE4D6] bg-[#FFFBF9] p-3 text-xs space-y-1"
                  >
                    <div className="flex justify-between text-[10px] font-bold text-slate-500">
                      <span>{m.direction.toUpperCase()}</span>
                      <span>{m.channel}</span>
                    </div>
                    <p>{m.content}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
