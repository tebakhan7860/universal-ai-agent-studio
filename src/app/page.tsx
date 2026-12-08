import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Cpu,
  Database,
  LayoutDashboard,
  Share2,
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

  const modules = [
    {
      num: "1",
      title: "Overview",
      desc: "See your workspace progress and launch helpers in one view.",
      href: "/dashboard",
      action: "OPEN →",
      icon: LayoutDashboard,
      iconClass: "bg-sky-50 text-sky-600 border-sky-200",
    },
    {
      num: "2",
      title: "Connect Your LLM Model",
      desc: "Connect your favorite AI model easily in just a few clicks.",
      href: "/dashboard/models",
      action: "TRY NOW →",
      icon: Cpu,
      iconClass: "bg-indigo-50 text-indigo-600 border-indigo-200",
    },
    {
      num: "3",
      title: "Knowledge Base",
      desc: "Keep client files and folders neatly organized and synced.",
      href: "/dashboard/knowledge-base",
      action: "OPEN →",
      icon: Database,
      iconClass: "bg-teal-50 text-teal-600 border-teal-200",
    },
    {
      num: "4",
      title: "AI Agent Builder",
      desc: "Merge your files, role, and tone into a smart AI helper.",
      href: "/dashboard/agents",
      action: "TRY NOW →",
      icon: Bot,
      iconClass: "bg-sky-50 text-sky-600 border-sky-200",
    },
    {
      num: "5",
      title: "Communication Channels",
      desc: "Publish on Web Chat, WhatsApp, Telegram, LinkedIn & Share Link.",
      href: "/dashboard/channels",
      action: "OPEN →",
      icon: Share2,
      iconClass: "bg-indigo-50 text-indigo-600 border-indigo-200",
    },
    {
      num: "6",
      title: "Reports & Analytics",
      desc: "Track conversations, active helpers, and helpful insights cleanly.",
      href: "/dashboard/analytics",
      action: "OPEN →",
      icon: BarChart3,
      iconClass: "bg-teal-50 text-teal-600 border-teal-200",
    },
  ];

  return (
    <div className="relative min-h-screen flex flex-col bg-[#FAFBFD] dark:bg-[#09090B] text-slate-900 dark:text-[#FAFAFA] overflow-x-hidden">
      <LandingNavbar isAuthenticated={isAuthenticated} userEmail={userEmail} />

      <main className="relative z-10 flex-1">
        {/* Welcome & Value Hero */}
        <section className="relative bg-grid-pattern border-b border-slate-200/80 dark:border-white/10">
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 sm:pt-20 sm:pb-20">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1 text-xs font-semibold text-sky-700 mb-5">
                Simple, Guided Workspace
              </span>

              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
                Welcome to your personal{" "}
                <span className="text-sky-600">AI Agent Builder</span>
              </h1>

              <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-zinc-400">
                Organize your files, create smart AI helpers, and connect your channels—without
                technical complexity.
              </p>

              <div className="mt-8 flex items-center justify-center">
                <Link
                  href={isAuthenticated ? "/dashboard" : "/signup"}
                  prefetch={true}
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-500 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors duration-150"
                >
                  Start Your Journey
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <LandingShowcaseTabs />
          </div>
        </section>

        {/* Zoho-Style Structured 6-Module Action Grid */}
        <section id="modules" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="max-w-2xl mb-8">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Your 6-Step Workspace Flow
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-zinc-400">
              Follow each step in order—from connecting your AI model to publishing on your
              favorite channels.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {modules.map((mod) => {
              const Icon = mod.icon;
              return (
                <Link
                  key={mod.num}
                  href={isAuthenticated ? mod.href : "/signup"}
                  prefetch={true}
                  className="group rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#111113] hover:border-sky-300 dark:hover:border-sky-500/40 p-6 shadow-2xs transition-colors duration-150 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl border ${mod.iconClass}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-md bg-slate-100 dark:bg-white/10 px-2 py-0.5 text-[11px] font-bold text-slate-600 dark:text-zinc-300">
                        {mod.num}.
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                        {mod.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                        {mod.desc}
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-bold tracking-wide text-sky-600 group-hover:text-sky-500">
                    {mod.action}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200/80 dark:border-white/10 py-6 bg-white dark:bg-[#09090B]">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <BrandLogo href="/" size="sm" />
          <p>AI Agent Builder — Simple, reliable AI helpers for your business.</p>
        </div>
      </footer>
    </div>
  );
}
