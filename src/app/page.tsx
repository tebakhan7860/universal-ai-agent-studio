import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Database,
  FolderGit2,
  Layers,
  LayoutDashboard,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { LandingNavbar } from "@/components/LandingNavbar";
import { LandingInteractivePreview } from "@/components/LandingInteractivePreview";
import { createClient } from "@/lib/supabase/server";
import { isSuperAdminEmail } from "@/lib/admin";
import { isSupabaseConfigured } from "@/lib/utils";

export default async function LandingPage() {
  let isAuthenticated = false;
  let isAdmin = false;
  let userEmail: string | null = null;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        isAuthenticated = true;
        userEmail = user.email ?? null;
        isAdmin = isSuperAdminEmail(user.email);
      }
    } catch {
      isAuthenticated = false;
    }
  }

  return (
    <div className="relative min-h-screen flex flex-col bg-[#FAFAFA] dark:bg-[#09090B] text-[#09090B] dark:text-[#FAFAFA] overflow-x-hidden">
      {/* Subtle radial top-spotlight glow */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 h-[540px] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-500/15 via-transparent to-transparent"
      />

      <LandingNavbar
        isAuthenticated={isAuthenticated}
        isAdmin={isAdmin}
        userEmail={userEmail}
      />

      <main className="relative z-10 flex-1">
        {/* Hero Section */}
        <section className="relative bg-grid-pattern border-b border-zinc-200 dark:border-white/10">
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-20 sm:pt-20 sm:pb-24">
            <div className="mx-auto max-w-3xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3.5 py-1 text-xs font-medium text-indigo-700 dark:text-indigo-300 mb-6">
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                Free-Tier Multi-Tenant AI Studio • BYOM + Google Drive RAG
              </div>

              <h1 className="text-4xl sm:text-6xl font-semibold tracking-tight text-zinc-950 dark:text-[#FAFAFA] leading-[1.07]">
                Department AI agents grounded in{" "}
                <span className="bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 bg-clip-text text-transparent">
                  your own Google Drive
                </span>
              </h1>

              <p className="mt-6 text-base sm:text-lg text-zinc-600 dark:text-[#A1A1AA] leading-relaxed max-w-2xl mx-auto">
                Build warm, human-like AI specialists for Sales, CX Support, HR, and Marketing.
                Bring your own Gemini, Groq, or OpenAI key, sync department Drive folders into{" "}
                <code className="text-xs font-mono px-1.5 py-0.5 rounded bg-zinc-200/70 dark:bg-white/10">
                  pgvector
                </code>
                , and get strictly verified answers with clickable citations.
              </p>

              {/* Quick Preview / Primary CTAs */}
              <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href={isAuthenticated ? "/dashboard/create" : "/signup"}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-400 hover:to-violet-500 px-5 py-3 text-sm font-semibold text-white shadow-[0_0_30px_rgba(99,102,241,0.4)] transition"
                >
                  Create Your First Agent
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111113] hover:bg-zinc-100 dark:hover:bg-[#18181B] px-5 py-3 text-sm font-medium text-zinc-800 dark:text-zinc-200 transition"
                >
                  <LayoutDashboard className="h-4 w-4 text-indigo-500" />
                  Open User Dashboard
                </Link>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-2 rounded-xl border border-indigo-500/25 bg-indigo-500/10 hover:bg-indigo-500/20 px-4 py-3 text-sm font-medium text-indigo-700 dark:text-indigo-300 transition"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Admin Panel
                </Link>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-zinc-500 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  100% Free-Tier Ready
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  AES-256-GCM Encrypted Keys
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  PostgreSQL RLS Isolation
                </span>
              </div>
            </div>

            {/* Interactive Agent Preview Card */}
            <LandingInteractivePreview />
          </div>
        </section>

        {/* Bento Grid (4 Cards) */}
        <section id="features" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div id="byom-rag" className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-500">
              Built for Modern Teams
            </p>
            <h2 className="mt-2 text-2xl sm:text-4xl font-semibold tracking-tight text-zinc-950 dark:text-white">
              Zero markup. Full data sovereignty.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-zinc-600 dark:text-[#A1A1AA]">
              Every layer of AgentStudio runs on your own keys, your own Google Drive memory, and
              free-tier vector storage.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <div className="md:col-span-7 rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111113] hover:border-indigo-500/40 transition p-6 flex flex-col justify-between">
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 mb-4">
                  <Cpu className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold text-zinc-950 dark:text-white">
                  Bring Your Own Model (BYOM)
                </h3>
                <p className="mt-2 text-sm text-zinc-600 dark:text-[#A1A1AA] leading-relaxed">
                  Connect your own API keys with zero SaaS token markups. Switch models per
                  department agent in one click.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {[
                  { name: "Google Gemini", badge: "Free Tier" },
                  { name: "Groq Cloud", badge: "Ultra Fast" },
                  { name: "OpenAI", badge: "GPT-4o / 4.1" },
                  { name: "OpenAI-Compatible", badge: "OpenRouter / Ollama" },
                ].map((p) => (
                  <span
                    key={p.name}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] px-3 py-1.5 text-xs font-medium text-zinc-800 dark:text-zinc-200"
                  >
                    <span>{p.name}</span>
                    <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 text-[10px] text-indigo-600 dark:text-indigo-300">
                      {p.badge}
                    </span>
                  </span>
                ))}
              </div>
            </div>

            <div className="md:col-span-5 rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111113] hover:border-indigo-500/40 transition p-6 flex flex-col justify-between">
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 mb-4">
                  <FolderGit2 className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold text-zinc-950 dark:text-white">
                  Google Drive Live Memory
                </h3>
                <p className="mt-2 text-sm text-zinc-600 dark:text-[#A1A1AA] leading-relaxed">
                  Select folders, Docs, and Sheets per agent. Automatic overlap chunking +
                  768-dim <code className="font-mono text-xs">pgvector</code> indexing with
                  one-click re-sync.
                </p>
              </div>
              <div className="mt-6 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] p-3 text-xs font-mono text-zinc-600 dark:text-zinc-300 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span>📁 Sales_Playbooks/</span>
                  <span className="text-emerald-500">● Synced</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-zinc-500">
                  <span>14 files extracted</span>
                  <span>128 pgvector chunks</span>
                </div>
              </div>
            </div>

            <div className="md:col-span-5 rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111113] hover:border-indigo-500/40 transition p-6 flex flex-col justify-between">
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-500 mb-4">
                  <Layers className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold text-zinc-950 dark:text-white">
                  Department Templates
                </h3>
                <p className="mt-2 text-sm text-zinc-600 dark:text-[#A1A1AA] leading-relaxed">
                  One-click blueprints that pre-fill system prompts, guardrails, and human tone
                  presets—fully editable.
                </p>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-2">
                {["Sales SDR", "Customer Support", "HR Policy", "Marketing"].map((preset) => (
                  <div
                    key={preset}
                    className="rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] px-3 py-2 text-xs font-medium text-zinc-800 dark:text-zinc-200"
                  >
                    {preset}
                  </div>
                ))}
              </div>
            </div>

            <div
              id="security"
              className="md:col-span-7 rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111113] hover:border-indigo-500/40 transition p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 mb-4">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold text-zinc-950 dark:text-white">
                  AES-256 Vault Security &amp; Multi-Tenant RLS
                </h3>
                <p className="mt-2 text-sm text-zinc-600 dark:text-[#A1A1AA] leading-relaxed">
                  Your LLM keys, Google OAuth tokens, and custom PostgreSQL URIs are encrypted at
                  rest with AES-256-GCM before ever touching the database, and isolated per user via
                  strict Supabase Row-Level Security.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-zinc-600 dark:text-zinc-300">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] px-3 py-1.5">
                  <Database className="h-3.5 w-3.5 text-emerald-500" />
                  Default Supabase pgvector or BYOD Postgres
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181B] px-3 py-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-indigo-500" />
                  Zero Hallucination Grounding Lock
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-200 dark:border-white/10 py-8">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500 dark:text-zinc-400">
          <BrandLogo href="/" size="sm" />
          <p>
            Universal BYOK + RAG AI Agent Studio · Built for 100% free-tier multi-tenant
            deployment.
          </p>
        </div>
      </footer>
    </div>
  );
}
