import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Cpu,
  Database,
  LayoutDashboard,
  Share2,
  UserCheck,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { LandingNavbar } from "@/components/LandingNavbar";
import { LandingShowcaseTabs } from "@/components/LandingShowcaseTabs";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";

export default async function LandingPage() {
  let isAuthenticated = false;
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
      }
    } catch {
      isAuthenticated = false;
    }
  }

  // Exact 6-module sequence matching the user's wireframe sketch
  const modules = [
    {
      num: "1",
      title: "Knowledge Base",
      desc: "Organize client folders, Docs, PDFs, and Sheets with live sync status and search.",
      href: "/dashboard/knowledge-base",
      action: "OPEN →",
      icon: Database,
      iconClass: "bg-[#FFF7ED] text-orange-600 border-[#FFE4D6]",
      cardBorder: "hover:border-orange-300",
    },
    {
      num: "2",
      title: "AI Agent Builder",
      desc: "Pick capability blocks, set tone, and Merge everything into a smart AI helper.",
      href: "/dashboard/agents",
      action: "TRY NOW →",
      icon: Bot,
      iconClass: "bg-[#FDF2F8] text-pink-600 border-pink-200",
      cardBorder: "hover:border-pink-300",
    },
    {
      num: "3",
      title: "Communication Channel",
      desc: "Launch on W (WhatsApp), T (Telegram), L (LinkedIn), T (Text), X, and P (Portal).",
      href: "/dashboard/channels",
      action: "OPEN →",
      icon: Share2,
      iconClass: "bg-[#F5F3FF] text-violet-600 border-[#F3E8FF]",
      cardBorder: "hover:border-violet-300",
    },
    {
      num: "4",
      title: "Reports & Analytics",
      desc: "Explore multi-color charts, top questions, response speed, and usage breakdowns.",
      href: "/dashboard/analytics",
      action: "OPEN →",
      icon: BarChart3,
      iconClass: "bg-[#F0F9FF] text-sky-600 border-sky-200",
      cardBorder: "hover:border-sky-300",
    },
    {
      num: "5",
      title: "Connect Your LLM Model",
      desc: "Connect Gemini, OpenAI, Groq, or Anthropic with simple key verification.",
      href: "/dashboard/models",
      action: "TRY NOW →",
      icon: Cpu,
      iconClass: "bg-[#FFF7ED] text-amber-600 border-amber-200",
      cardBorder: "hover:border-amber-300",
    },
    {
      num: "6",
      title: "Overview",
      desc: "See your workspace summary, setup checklist, Extensions, and Claim Offer perks.",
      href: "/dashboard",
      action: "OPEN →",
      icon: LayoutDashboard,
      iconClass: "bg-emerald-50 text-emerald-600 border-emerald-200",
      cardBorder: "hover:border-emerald-300",
    },
  ];

  return (
    <div className="relative min-h-screen flex flex-col bg-[#FFFBF9] dark:bg-[#09090B] text-[#1E1B2E] dark:text-[#FAFAFA] overflow-x-hidden">
      <LandingNavbar isAuthenticated={isAuthenticated} userEmail={userEmail} />

      <main className="relative z-10 flex-1">
        {/* Window 2: Welcome Hero */}
        <section className="relative bg-grid-pattern border-b border-[#FFE4D6] dark:border-white/10">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-[radial-gradient(ellipse_at_top,rgba(255,107,74,0.14),rgba(236,72,153,0.08),rgba(139,92,246,0.06),transparent_75%)]"
          />

          <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 sm:pt-20 sm:pb-20">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#FFE4D6] bg-white px-3.5 py-1 text-xs font-semibold text-orange-600 shadow-2xs mb-5">
                Simple, Guided Workspace
              </span>

              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#1E1B2E] dark:text-white leading-tight">
                Welcome to your personal{" "}
                <span className="text-brand-gradient">AI Agent Builder</span>
              </h1>

              <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-zinc-400">
                Organize your files, create smart AI helpers, and connect your channels—without
                technical complexity.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href={isAuthenticated ? "/dashboard/profile" : "/signup?redirectTo=/dashboard/welcome"}
                  prefetch={true}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-gradient hover:opacity-95 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-orange-500/20 transition-all duration-150"
                >
                  Start Your Journey
                  <ArrowRight className="h-4 w-4" />
                </Link>

                {isAuthenticated && (
                  <Link
                    href="/dashboard/profile"
                    prefetch={true}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#FFE4D6] bg-white hover:bg-orange-50/70 px-5 py-3.5 text-sm font-semibold text-[#1E1B2E] shadow-2xs transition-colors"
                  >
                    <UserCheck className="h-4 w-4 text-pink-600" />
                    Profile &amp; Portfolio
                  </Link>
                )}
              </div>
            </div>

            <LandingShowcaseTabs />
          </div>
        </section>

        {/* Structured 6-Module Action Grid */}
        <section id="modules" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="max-w-2xl mb-8">
            <h2 className="text-2xl font-bold tracking-tight text-[#1E1B2E] dark:text-white">
              Your Guided Workspace Flow
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-zinc-400">
              Sign in, set up your Profile &amp; Portfolio, and move through all 6 modules at your
              own pace.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {modules.map((mod) => {
              const Icon = mod.icon;
              return (
                <Link
                  key={mod.num}
                  href={isAuthenticated ? mod.href : "/signup?redirectTo=/dashboard/welcome"}
                  prefetch={true}
                  className={`group rounded-3xl border border-[#FFE4D6] dark:border-white/10 ${mod.cardBorder} bg-white dark:bg-[#111113] p-6 shadow-[0_8px_28px_-12px_rgba(249,115,22,0.08)] hover:shadow-[0_14px_34px_-12px_rgba(236,72,153,0.16)] transition-all duration-150 flex flex-col justify-between`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-2xl border ${mod.iconClass}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-full bg-[#FAF5F2] dark:bg-white/10 border border-[#FFE4D6] dark:border-white/10 px-2.5 py-0.5 text-[11px] font-bold text-[#1E1B2E] dark:text-zinc-300">
                        {mod.num}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-[#1E1B2E] dark:text-white group-hover:text-orange-600 transition-colors">
                      {mod.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-zinc-400">
                      {mod.desc}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-[#FFE4D6]/70 dark:border-white/10 flex items-center justify-between text-xs font-bold text-orange-600 group-hover:text-pink-600">
                    <span>{mod.action}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </main>

      {/* Clean Public Footer (Zero Admin Links) */}
      <footer className="border-t border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#09090B]">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <BrandLogo href="/" size="sm" />
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/login" prefetch={true} className="hover:text-orange-600">
              Sign In
            </Link>
            <Link href="/signup" prefetch={true} className="hover:text-orange-600">
              Start Free
            </Link>
            <Link href="/dashboard" prefetch={true} className="hover:text-orange-600">
              Workspace
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
