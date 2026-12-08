"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Globe,
  Loader2,
  Sparkles,
  User,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { useToast } from "./ToastProvider";

interface ProfilePortfolioHubProps {
  userId: string;
  userEmail: string | null;
  initialFullName: string;
  initialCompanyName: string;
  agentCount: number;
  googleConnected: boolean;
}

export function ProfilePortfolioHub({
  userId,
  userEmail,
  initialFullName,
  initialCompanyName,
  agentCount,
  googleConnected,
}: ProfilePortfolioHubProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const sectionParam = searchParams.get("section");
  const [localTab, setLocalTab] = useState<"profile" | "portfolio" | "identity">("profile");
  const activeTab =
    sectionParam === "portfolio" || sectionParam === "identity" || sectionParam === "profile"
      ? sectionParam
      : localTab;
  const [fullName, setFullName] = useState(initialFullName);
  const [companyName, setCompanyName] = useState(initialCompanyName);
  const [roleTitle, setRoleTitle] = useState("AI Workspace Owner");
  const [bio, setBio] = useState(
    "Building helpful AI assistants for customer support, onboarding, and team knowledge."
  );
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const initials = (fullName || companyName || userEmail || "AI")
    .slice(0, 2)
    .toUpperCase();

  async function handleSave(continueNext: boolean) {
    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: fullName.trim() || null,
          company_name: companyName.trim() || null,
        })
        .eq("id", userId);

      if (error) throw new Error(error.message);

      toast({
        type: "success",
        title: "Profile & Portfolio updated",
        description: "Your workspace identity is ready.",
      });
      router.refresh();
      if (continueNext) {
        router.push("/dashboard");
      }
    } catch (err) {
      toast({
        type: "error",
        title: "Could not save profile",
        description: err instanceof Error ? err.message : "Please try again.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#FFE4D6] dark:border-white/10 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF2F8] dark:bg-pink-500/10 border border-pink-200 dark:border-pink-500/30 px-2.5 py-0.5 text-[11px] font-bold text-pink-700 dark:text-pink-300 mb-2">
            <Sparkles className="h-3 w-3" />
            Profile &amp; Portfolio
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-[#1E1B2E] dark:text-white">
            Your Profile &amp; Portfolio
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
            Personalize your identity and brand voice before organizing your Knowledge Base.
          </p>
        </div>

        <Link
          href="/dashboard"
          prefetch={true}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-gradient hover:opacity-95 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-orange-500/15 transition-all"
        >
          Next: Overview
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Sub-Section Switcher */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: "profile" as const, label: "My Profile" },
          { id: "portfolio" as const, label: "Agent Portfolio" },
          { id: "identity" as const, label: "Workspace Identity" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setLocalTab(tab.id);
              router.replace(`/dashboard/profile?section=${tab.id}`);
            }}
            className={cn(
              "rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer",
              activeTab === tab.id
                ? "border-transparent bg-brand-gradient text-white shadow-sm"
                : "border-[#FFE4D6] bg-white text-slate-700 hover:bg-pink-50"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form */}
        <div className="lg:col-span-7 rounded-3xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#111113] p-6 shadow-[0_10px_32px_-14px_rgba(249,115,22,0.12)] space-y-4">
          <h2 className="text-sm font-bold text-[#1E1B2E] dark:text-white flex items-center gap-2">
            <User className="h-4 w-4 text-orange-500" />
            Identity &amp; Workspace Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#0c0c0f] px-3.5 py-2.5 text-sm text-[#1E1B2E] dark:text-white focus:border-orange-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                Studio / Company Name
              </label>
              <div className="relative">
                <Building2 className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Acme Studio"
                  className="w-full rounded-xl border border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#0c0c0f] pl-9 pr-3.5 py-2.5 text-sm text-[#1E1B2E] dark:text-white focus:border-orange-400 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                Role / Title
              </label>
              <div className="relative">
                <Briefcase className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#0c0c0f] pl-9 pr-3.5 py-2.5 text-sm text-[#1E1B2E] dark:text-white focus:border-orange-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                Portfolio / Website URL
              </label>
              <div className="relative">
                <Globe className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="url"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="https://yourstudio.com"
                  className="w-full rounded-xl border border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#0c0c0f] pl-9 pr-3.5 py-2.5 text-sm text-[#1E1B2E] dark:text-white focus:border-orange-400 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
              Portfolio Summary
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-xl border border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#0c0c0f] px-3.5 py-2.5 text-sm text-[#1E1B2E] dark:text-white focus:border-orange-400 focus:outline-none"
            />
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-gradient hover:opacity-95 px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-orange-500/15 transition-all cursor-pointer disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save &amp; Continue to Overview
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave(false)}
              className="inline-flex items-center gap-2 rounded-xl border border-[#FFE4D6] bg-white hover:bg-orange-50/70 px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors cursor-pointer disabled:opacity-60"
            >
              Save Only
            </button>
          </div>
        </div>

        {/* Live Portfolio Preview Card */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-3xl border border-[#F3E8FF] dark:border-white/10 bg-white dark:bg-[#111113] p-6 shadow-[0_10px_32px_-14px_rgba(139,92,246,0.14)] space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-violet-600">
                Live Portfolio Card
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                <CheckCircle2 className="h-3 w-3" />
                Active
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-gradient text-lg font-bold text-white shadow-sm">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-base font-bold text-[#1E1B2E] dark:text-white truncate">
                  {fullName || "Your Name"}
                </p>
                <p className="text-xs font-medium text-pink-600 truncate">
                  {roleTitle} · {companyName || "Personal Studio"}
                </p>
                <p className="text-[11px] text-slate-500 truncate">{userEmail}</p>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-slate-600 dark:text-zinc-400 rounded-2xl bg-[#FFFBF9] dark:bg-[#18181B] border border-[#FFE4D6] dark:border-white/10 p-3.5">
              {bio}
            </p>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="rounded-2xl bg-[#FFF7ED] border border-[#FFE4D6] p-3">
                <p className="text-[10px] font-bold uppercase text-orange-700">AI Helpers</p>
                <p className="text-lg font-bold text-[#1E1B2E] mt-0.5">{agentCount}</p>
              </div>
              <div className="rounded-2xl bg-[#F5F3FF] border border-[#F3E8FF] p-3">
                <p className="text-[10px] font-bold uppercase text-violet-700">Drive Status</p>
                <p className="text-sm font-bold text-[#1E1B2E] mt-1">
                  {googleConnected ? "Connected" : "Ready to Link"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
