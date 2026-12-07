import Link from "next/link";
import {
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Cpu,
  Database,
  FileSpreadsheet,
  FileText,
  FolderGit2,
  HeartHandshake,
  KeyRound,
  Layers,
  Lock,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { DEPARTMENT_TEMPLATES } from "@/lib/departments";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";

export default async function LandingPage() {
  let isAuthenticated = false;
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      isAuthenticated = Boolean(user);
    } catch {
      isAuthenticated = false;
    }
  }

  return (
    <div className="relative min-h-screen flex flex-col bg-[#09090b] text-zinc-100 overflow-x-hidden">
      {/* Ambient top spotlight */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_65%_50%_at_50%_-10%,rgba(99,102,241,0.22),transparent)]"
      />

      {/* Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#09090b]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <BrandLogo href="/" />

          <nav className="hidden md:flex items-center gap-7 text-sm text-zinc-400">
            <a href="#capabilities" className="hover:text-white transition">
              Capabilities
            </a>
            <a href="#departments" className="hover:text-white transition">
              Departments
            </a>
            <a href="#authenticity" className="hover:text-white transition">
              Human Tone Engine
            </a>
            <a href="#architecture" className="hover:text-white transition">
              BYOK Architecture
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {isAuthenticated ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-500 hover:bg-indigo-400 px-4 py-2 text-sm font-medium text-white shadow-[0_0_20px_rgba(99,102,241,0.35)] transition"
              >
                Open Dashboard
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-lg border border-white/10 bg-white/[0.03] hover:bg-white/[0.07] px-3.5 py-2 text-sm font-medium text-zinc-200 transition"
                >
                  Log In
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white hover:bg-zinc-200 px-4 py-2 text-sm font-medium text-zinc-950 transition"
                >
                  Sign Up
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1">
        {/* Hero */}
        <section className="relative bg-grid-pattern border-b border-white/[0.06]">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-20 pb-20 sm:pt-28 sm:pb-24">
            <div className="mx-auto max-w-3xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3.5 py-1 text-xs font-medium text-indigo-300 mb-6">
                <Sparkles className="h-3.5 w-3.5" />
                Universal BYOK + Google Drive RAG Studio · 100% Free-Tier Ready
              </div>

              <h1 className="text-4xl sm:text-6xl font-semibold tracking-tight text-white leading-[1.08]">
                Department AI agents grounded in{" "}
                <span className="bg-gradient-to-r from-indigo-300 via-violet-200 to-emerald-300 bg-clip-text text-transparent">
                  your own Google Drive
                </span>
              </h1>

              <p className="mt-6 text-base sm:text-lg text-zinc-400 leading-relaxed max-w-2xl mx-auto">
                Build dedicated AI specialists for Sales, CX Support, HR, Operations, Finance,
                Legal, or Marketing. Bring your own AI model and database, connect department
                Drive folders, and get warm, human-like answers backed by real citations—never
                hallucinations.
              </p>

              <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  href={isAuthenticated ? "/dashboard/create" : "/signup"}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 px-6 py-3 text-sm font-medium text-white shadow-[0_0_32px_rgba(99,102,241,0.4)] transition"
                >
                  {isAuthenticated ? "Create an AI Agent" : "Sign Up Free"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {!isAuthenticated && (
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] hover:bg-white/[0.08] px-6 py-3 text-sm font-medium text-zinc-200 transition"
                  >
                    Log In to Workspace
                  </Link>
                )}
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-zinc-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  Zero billing lock-in
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  AES-256-GCM encrypted keys
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  Strict multi-tenant RLS
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  Real Google Drive OAuth 2.0 sync
                </span>
              </div>
            </div>

            {/* Architecture Flow Diagram */}
            <div className="mt-16 rounded-2xl border border-white/10 bg-[#111114]/90 p-5 sm:p-7 shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-4 mb-6">
                <div className="flex items-center gap-2 text-xs font-medium text-zinc-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  End-to-End Grounded RAG Pipeline
                </div>
                <span className="text-[11px] font-mono text-zinc-500">
                  Google Drive OAuth → Chunk + Embed → pgvector / BYOD → Streaming Human Reply
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="rounded-xl border border-white/[0.08] bg-[#0b0b0e] p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-blue-300 mb-2">
                    <FolderGit2 className="h-4 w-4" />
                    1. Drive Memory
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Select department folders, Google Docs, or Google Sheets via Google OAuth 2.0.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-md bg-white/[0.05] px-2 py-0.5 text-[10px] text-zinc-300">
                      <FileText className="h-3 w-3 text-blue-400" /> Docs
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-white/[0.05] px-2 py-0.5 text-[10px] text-zinc-300">
                      <FileSpreadsheet className="h-3 w-3 text-emerald-400" /> Sheets
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#0b0b0e] p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-emerald-300 mb-2">
                    <Database className="h-4 w-4" />
                    2. Vector Storage
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Automatic overlap chunking & 768-dim vector indexing in Supabase{" "}
                    <code className="text-zinc-300">pgvector</code> or your own PostgreSQL DB.
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#0b0b0e] p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-violet-300 mb-2">
                    <Cpu className="h-4 w-4" />
                    3. Bring Your Model
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Plug in Google Gemini Free Tier, Groq Free Tier, OpenAI, or any
                    OpenAI-compatible endpoint with encrypted keys.
                  </p>
                </div>

                <div className="rounded-xl border border-indigo-500/25 bg-indigo-500/[0.06] p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-indigo-300 mb-2">
                    <HeartHandshake className="h-4 w-4" />
                    4. Authentic Human Reply
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Warm, polite, strictly verified answers with unobtrusive{" "}
                    <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] text-indigo-200">
                      [Source: Policy Doc]
                    </span>{" "}
                    citations.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core Capabilities */}
        <section id="capabilities" className="mx-auto max-w-6xl px-4 sm:px-6 py-24">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
              Platform Capabilities
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              Everything you need to run trustworthy department AI—on 100% free-tier infrastructure
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                icon: FolderGit2,
                title: "Organized Google Drive Memory",
                desc: "Keep every department clean and isolated. Connect your Sales Playbook folder to your Sales Agent and your Support SOPs to your CX Agent—with one-click re-sync whenever docs change.",
              },
              {
                icon: KeyRound,
                title: "Bring Your Own AI Model (BYOM)",
                desc: "Never pay SaaS token markups. Connect Google Gemini Free Tier, Groq Free Tier, OpenAI, or OpenRouter/Ollama. Keys are encrypted at rest with AES-256-GCM.",
              },
              {
                icon: Database,
                title: "Default pgvector or BYOD Postgres",
                desc: "Start instantly with Supabase Free Tier PostgreSQL + pgvector, or point any agent to your own PostgreSQL connection URI with automatic vector table bootstrapping.",
              },
              {
                icon: HeartHandshake,
                title: "Human-Like & Authentic Tone",
                desc: "Fine-tune warmth, conciseness, and politeness per agent while mandatory grounding guardrails ensure your specialist never fabricates numbers or policies.",
              },
              {
                icon: MessageSquareText,
                title: "Live Playground & Instant Tuning",
                desc: "Test responses in real time with streaming tokens, inspect exact similarity-matched source excerpts, adjust skills or tone, and re-sync memory without leaving the workspace.",
              },
              {
                icon: ShieldCheck,
                title: "Strict Multi-Tenant Isolation",
                desc: "Every profile, agent, encrypted API key, OAuth token, Drive memory chunk, and chat log is protected by PostgreSQL Row-Level Security tied to your authenticated user ID.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6 hover:border-white/15 transition"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-indigo-300 mb-4">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-medium text-white">{item.title}</h3>
                  <p className="mt-2 text-sm text-zinc-400 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Departments Section */}
        <section
          id="departments"
          className="border-y border-white/[0.06] bg-[#0c0c0f]/80 py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
                  Department Starter Blueprints
                </p>
                <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                  Pre-tuned specialists for every team—fully customizable
                </h2>
                <p className="mt-2 text-sm text-zinc-400">
                  Pick a department to pre-fill role skills, compliance guardrails, and recommended
                  Google Drive memory structure, then tailor every detail.
                </p>
              </div>
              <Link
                href={isAuthenticated ? "/dashboard/create" : "/signup"}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-400 hover:text-indigo-300"
              >
                Build a custom agent
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {DEPARTMENT_TEMPLATES.map((dept) => (
                <div
                  key={dept.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111114] p-5 hover:border-white/15 transition"
                >
                  <div>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${dept.badgeClass}`}
                    >
                      {dept.label}
                    </span>
                    <h3 className="mt-3 text-sm font-medium text-white">
                      {dept.suggestedAgentName}
                    </h3>
                    <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">
                      {dept.tagline}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/[0.06] text-[11px] text-zinc-500">
                    Recommended: {dept.suggestedDriveExamples[0]}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Conversational Style & Authenticity Engine */}
        <section id="authenticity" className="mx-auto max-w-6xl px-4 sm:px-6 py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
                Conversational Style & Authenticity Engine
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                Sounds like your best human specialist. Never guesses a single fact.
              </h2>
              <p className="mt-4 text-sm text-zinc-400 leading-relaxed">
                Most AI chatbots sound stiff and robotic—or confidently make up answers when a
                policy isn&apos;t in their docs. AgentStudio enforces a built-in behavioral layer on
                every agent so your team and customers get warm, clear, strictly truthful replies.
              </p>

              <ul className="mt-6 space-y-3.5">
                {[
                  "Natural, conversational phrasing—zero 'As an AI language model' boilerplate.",
                  "Polite, empathetic handling of complex questions and sensitive escalations.",
                  "Mandatory grounding: when a detail is missing from Drive, the agent politely says so instead of fabricating.",
                  "Clean inline source citations linked back to your exact Google Doc or Sheet.",
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-sm text-zinc-300">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#111114] p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
                <div className="flex items-center gap-2 text-sm font-medium text-white">
                  <BrainCircuit className="h-4 w-4 text-indigo-400" />
                  Live Tone & Guardrail Controls
                </div>
                <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] text-emerald-300">
                  Grounding Locked ON
                </span>
              </div>

              {[
                { label: "Warmth & Approachability", value: 82, note: "Warm & reassuring" },
                { label: "Conciseness", value: 68, note: "Clear & balanced" },
                { label: "Politeness & Empathy", value: 92, note: "High courtesy" },
              ].map((slider) => (
                <div key={slider.label}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-zinc-200">{slider.label}</span>
                    <span className="text-zinc-400">
                      {slider.value}% · {slider.note}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-white/[0.07] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-400"
                      style={{ width: `${slider.value}%` }}
                    />
                  </div>
                </div>
              ))}

              <div className="rounded-xl border border-white/[0.08] bg-[#0b0b0e] p-4 text-xs text-zinc-400 flex items-start gap-3">
                <Lock className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-medium text-zinc-200">Mandatory Verification Guardrail:</span>{" "}
                  Every agent checks similarity-scored Google Drive excerpts first and discloses any
                  missing details transparently.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BYOK Architecture & Free Tier CTA */}
        <section
          id="architecture"
          className="border-t border-white/[0.06] bg-gradient-to-b from-[#0c0c0f] to-[#09090b] py-24"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-zinc-300 mb-5">
              <Layers className="h-3.5 w-3.5 text-indigo-400" />
              Supabase Free Tier · Google OAuth 2.0 · Gemini / Groq Free Tier · Vercel Ready
            </div>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white">
              Launch your first grounded AI agent in minutes
            </h2>
            <p className="mt-4 text-sm sm:text-base text-zinc-400 max-w-xl mx-auto">
              Create your isolated workspace, pick a department, connect your Google Drive folder,
              and test real streaming RAG responses in the Live Playground.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href={isAuthenticated ? "/dashboard" : "/signup"}
                className="inline-flex items-center gap-2 rounded-xl bg-white hover:bg-zinc-200 px-6 py-3 text-sm font-semibold text-zinc-950 transition"
              >
                {isAuthenticated ? "Go to Dashboard" : "Get Started Free"}
                <ArrowRight className="h-4 w-4" />
              </Link>
              {!isAuthenticated && (
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] hover:bg-white/[0.08] px-6 py-3 text-sm font-medium text-zinc-200 transition"
                >
                  Log In
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.06] py-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <BrandLogo href="/" size="sm" />
          <p>
            Universal BYOK + RAG AI Agent Studio · Built for 100% free-tier self-sovereign AI
            deployment.
          </p>
        </div>
      </footer>
    </div>
  );
}
