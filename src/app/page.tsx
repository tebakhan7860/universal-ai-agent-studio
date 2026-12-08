import Link from "next/link";
import { ArrowRight, LayoutDashboard, ShieldCheck, Sparkles } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { LandingNavbar } from "@/components/LandingNavbar";
import { LandingShowcaseTabs } from "@/components/LandingShowcaseTabs";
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
    <div className="relative min-h-screen flex flex-col bg-[#FAFBFD] dark:bg-[#09090B] text-[#0F172A] dark:text-[#FAFAFA] overflow-x-hidden">
      <LandingNavbar
        isAuthenticated={isAuthenticated}
        isAdmin={isAdmin}
        userEmail={userEmail}
      />

      <main className="relative z-10 flex-1">
        {/* Minimal Hero + Interactive 6-Module Showcase */}
        <section className="relative bg-grid-pattern border-b border-slate-200 dark:border-white/10">
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 sm:pt-16 sm:pb-20">
            <div className="mx-auto max-w-2xl text-center">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 dark:border-sky-500/25 bg-sky-50 dark:bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-700 dark:text-sky-300 mb-5">
                <Sparkles className="h-3.5 w-3.5" />
                BYOM + Google Drive RAG
              </div>

              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
                Build smart AI agents in minutes.
              </h1>

              <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-zinc-400">
                Connect your model, sync Google Drive, and launch across channels.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href={isAuthenticated ? "/dashboard/create" : "/signup"}
                  prefetch={true}
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors duration-150"
                >
                  Create Agent
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/dashboard"
                  prefetch={true}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113] hover:bg-sky-50 px-5 py-2.5 text-sm font-semibold text-slate-800 dark:text-zinc-200 transition-colors duration-150"
                >
                  <LayoutDashboard className="h-4 w-4 text-sky-600" />
                  User Panel
                </Link>
                <Link
                  href="/admin"
                  prefetch={true}
                  className="inline-flex items-center gap-2 rounded-xl border border-sky-200 dark:border-sky-500/25 bg-sky-50 dark:bg-sky-500/10 hover:bg-sky-100 px-4 py-2.5 text-sm font-semibold text-sky-700 dark:text-sky-300 transition-colors duration-150"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Admin Panel
                </Link>
              </div>
            </div>

            <LandingShowcaseTabs />
          </div>
        </section>

        {/* Minimal Visual-First 4-Card Grid */}
        <section id="features" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* 1. Connect LLM */}
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113] p-5 shadow-[0_4px_20px_-4px_rgba(14,165,233,0.06)] flex flex-col justify-between gap-5">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Connect LLM
                </h2>
                <p className="mt-1 text-xs text-slate-500">Bring your own API keys</p>
              </div>
              <svg viewBox="0 0 220 72" className="w-full h-18" aria-hidden="true">
                <rect x="4" y="18" width="56" height="32" rx="8" fill="#F0F9FF" stroke="#BAE6FD" />
                <text x="32" y="38" textAnchor="middle" fontSize="10" fontWeight="600" fill="#0369A1">Gemini</text>
                <rect x="82" y="18" width="56" height="32" rx="8" fill="#F0F9FF" stroke="#BAE6FD" />
                <text x="110" y="38" textAnchor="middle" fontSize="10" fontWeight="600" fill="#0369A1">Groq</text>
                <rect x="160" y="18" width="56" height="32" rx="8" fill="#F0F9FF" stroke="#BAE6FD" />
                <text x="188" y="38" textAnchor="middle" fontSize="10" fontWeight="600" fill="#0369A1">OpenAI</text>
                <line x1="60" y1="34" x2="82" y2="34" stroke="#0EA5E9" strokeWidth="1.5" strokeDasharray="3 2" />
                <line x1="138" y1="34" x2="160" y2="34" stroke="#0EA5E9" strokeWidth="1.5" strokeDasharray="3 2" />
              </svg>
            </div>

            {/* 2. Google Drive Sync */}
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113] p-5 shadow-[0_4px_20px_-4px_rgba(14,165,233,0.06)] flex flex-col justify-between gap-5">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Google Drive Sync
                </h2>
                <p className="mt-1 text-xs text-slate-500">Live folder-to-agent memory</p>
              </div>
              <svg viewBox="0 0 220 72" className="w-full h-18" aria-hidden="true">
                <rect x="8" y="16" width="70" height="38" rx="9" fill="#FAFBFD" stroke="#CBD5E1" />
                <text x="43" y="39" textAnchor="middle" fontSize="10" fontWeight="600" fill="#334155">Drive Folder</text>
                <path d="M84 35 H132" stroke="#0284C7" strokeWidth="2" />
                <polygon points="132,31 140,35 132,39" fill="#0284C7" />
                <rect x="144" y="16" width="68" height="38" rx="9" fill="#0284C7" />
                <text x="178" y="39" textAnchor="middle" fontSize="10" fontWeight="600" fill="#FFFFFF">AI Agent</text>
              </svg>
            </div>

            {/* 3. AI Agent Builder */}
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113] p-5 shadow-[0_4px_20px_-4px_rgba(14,165,233,0.06)] flex flex-col justify-between gap-5">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  AI Agent Builder
                </h2>
                <p className="mt-1 text-xs text-slate-500">Guided 3-step launch flow</p>
              </div>
              <svg viewBox="0 0 220 72" className="w-full h-18" aria-hidden="true">
                <rect x="6" y="20" width="58" height="30" rx="8" fill="#E0F2FE" />
                <text x="35" y="39" textAnchor="middle" fontSize="10" fontWeight="600" fill="#0369A1">Role</text>
                <path d="M68 35 H80" stroke="#0284C7" strokeWidth="1.5" />
                <rect x="82" y="20" width="58" height="30" rx="8" fill="#E0F2FE" />
                <text x="111" y="39" textAnchor="middle" fontSize="10" fontWeight="600" fill="#0369A1">Memory</text>
                <path d="M144 35 H156" stroke="#0284C7" strokeWidth="1.5" />
                <rect x="158" y="20" width="56" height="30" rx="8" fill="#0284C7" />
                <text x="186" y="39" textAnchor="middle" fontSize="10" fontWeight="600" fill="#FFFFFF">Launch</text>
              </svg>
            </div>

            {/* 4. Channels & Analytics */}
            <div id="security" className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113] p-5 shadow-[0_4px_20px_-4px_rgba(14,165,233,0.06)] flex flex-col justify-between gap-5">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Channels &amp; Analytics
                </h2>
                <p className="mt-1 text-xs text-slate-500">Embed widgets &amp; track usage</p>
              </div>
              <svg viewBox="0 0 220 72" className="w-full h-18" aria-hidden="true">
                <rect x="14" y="42" width="22" height="20" rx="4" fill="#BAE6FD" />
                <rect x="46" y="30" width="22" height="32" rx="4" fill="#7DD3FC" />
                <rect x="78" y="20" width="22" height="42" rx="4" fill="#38BDF8" />
                <rect x="110" y="10" width="22" height="52" rx="4" fill="#0284C7" />
                <rect x="148" y="18" width="60" height="18" rx="6" fill="#F0F9FF" stroke="#BAE6FD" />
                <text x="178" y="30" textAnchor="middle" fontSize="9" fontWeight="600" fill="#0369A1">Web &amp; Slack</text>
                <rect x="148" y="42" width="60" height="18" rx="6" fill="#F0F9FF" stroke="#BAE6FD" />
                <text x="178" y="54" textAnchor="middle" fontSize="9" fontWeight="600" fill="#0369A1">WhatsApp</text>
              </svg>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-white/10 py-6 bg-white dark:bg-[#09090B]">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <BrandLogo href="/" size="sm" />
          <p>AI Agent Builder — Milky White &amp; Sky Blue Workspace</p>
        </div>
      </footer>
    </div>
  );
}
