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
    <div className="relative min-h-screen flex flex-col bg-[#FFFBF9] dark:bg-[#09090B] text-[#1E1B4B] dark:text-[#FAFAFA] overflow-x-hidden">
      {/* Warm Sunset-to-Lavender Ambient Top Mesh Glow */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 h-[480px] bg-[radial-gradient(ellipse_at_top,rgba(249,115,22,0.10),rgba(236,72,153,0.06),transparent_70%)]"
      />

      <LandingNavbar
        isAuthenticated={isAuthenticated}
        isAdmin={isAdmin}
        userEmail={userEmail}
      />

      <main className="relative z-10 flex-1">
        {/* Spotlight Onboarding Hero */}
        <section className="relative bg-grid-pattern border-b border-[#FFE4D6] dark:border-white/10">
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 sm:pt-14 sm:pb-20">
            {/* Centerpiece Warm Card with Subtle Sunset Glow Border */}
            <div className="mx-auto max-w-3xl rounded-3xl p-[1px] bg-gradient-to-br from-[#FF6B4A]/40 via-[#EC4899]/30 to-[#8B5CF6]/40 shadow-[0_12px_48px_-12px_rgba(249,115,22,0.14)]">
              <div className="rounded-[23px] bg-white dark:bg-[#111113] px-6 py-10 sm:px-10 sm:py-12 text-center">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-orange-100 dark:border-orange-500/25 bg-orange-50 dark:bg-orange-500/10 px-3.5 py-1 text-xs font-semibold text-orange-600 dark:text-orange-300 mb-5">
                  <Sparkles className="h-3.5 w-3.5" />
                  BYOM + Google Drive RAG
                </div>

                <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#1E1B4B] dark:text-white leading-tight">
                  Build smart{" "}
                  <span className="bg-gradient-to-r from-[#FF6B4A] via-[#EC4899] to-[#8B5CF6] bg-clip-text text-transparent">
                    AI agents
                  </span>{" "}
                  in minutes.
                </h1>

                <p className="mt-4 text-base sm:text-lg text-[#4B5563] dark:text-zinc-400">
                  Connect your model, sync Google Drive, and launch across channels.
                </p>

                {/* 3-Step Pastel Pills */}
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-100 bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
                    Step 1: Connect AI
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-pink-100 bg-pink-50 px-3 py-1 text-xs font-semibold text-pink-600">
                    Step 2: Add Files
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-100 bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-600">
                    Step 3: Launch
                  </span>
                </div>

                {/* Action Buttons */}
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <Link
                    href={isAuthenticated ? "/dashboard/create" : "/signup"}
                    prefetch={true}
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#FF6B4A] via-[#F97316] to-[#A855F7] hover:opacity-95 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-orange-500/15 transition-all"
                  >
                    Start Your Journey
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/dashboard"
                    prefetch={true}
                    className="inline-flex items-center gap-2 rounded-2xl border border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#18181B] hover:bg-orange-50 px-5 py-3 text-sm font-semibold text-[#1E1B4B] dark:text-zinc-200 transition-colors"
                  >
                    <LayoutDashboard className="h-4 w-4 text-orange-500" />
                    User Panel
                  </Link>
                  <Link
                    href="/admin"
                    prefetch={true}
                    className="inline-flex items-center gap-2 rounded-2xl border border-purple-100 dark:border-purple-500/25 bg-purple-50 dark:bg-purple-500/10 hover:bg-purple-100 px-4 py-3 text-sm font-semibold text-purple-600 dark:text-purple-300 transition-colors"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Admin Panel
                  </Link>
                </div>
              </div>
            </div>

            <LandingShowcaseTabs />
          </div>
        </section>

        {/* Minimal Visual-First 4-Card Grid */}
        <section id="features" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* 1. Connect LLM */}
            <div className="rounded-3xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#111113] p-6 shadow-[0_8px_28px_-8px_rgba(249,115,22,0.06)] flex flex-col justify-between gap-5">
              <div>
                <h2 className="text-sm font-semibold text-[#1E1B4B] dark:text-white">
                  Connect LLM
                </h2>
                <p className="mt-1 text-xs text-[#4B5563]">Bring your own API keys</p>
              </div>
              <svg viewBox="0 0 220 72" className="w-full h-18" aria-hidden="true">
                <rect x="4" y="18" width="56" height="32" rx="10" fill="#FFF7ED" stroke="#FFEDD5" />
                <text x="32" y="38" textAnchor="middle" fontSize="10" fontWeight="600" fill="#EA580C">Gemini</text>
                <rect x="82" y="18" width="56" height="32" rx="10" fill="#FDF2F8" stroke="#FCE7F3" />
                <text x="110" y="38" textAnchor="middle" fontSize="10" fontWeight="600" fill="#DB2777">Groq</text>
                <rect x="160" y="18" width="56" height="32" rx="10" fill="#FAF5FF" stroke="#F3E8FF" />
                <text x="188" y="38" textAnchor="middle" fontSize="10" fontWeight="600" fill="#7C3AED">OpenAI</text>
                <line x1="60" y1="34" x2="82" y2="34" stroke="#F97316" strokeWidth="1.5" strokeDasharray="3 2" />
                <line x1="138" y1="34" x2="160" y2="34" stroke="#EC4899" strokeWidth="1.5" strokeDasharray="3 2" />
              </svg>
            </div>

            {/* 2. Google Drive Sync */}
            <div className="rounded-3xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#111113] p-6 shadow-[0_8px_28px_-8px_rgba(249,115,22,0.06)] flex flex-col justify-between gap-5">
              <div>
                <h2 className="text-sm font-semibold text-[#1E1B4B] dark:text-white">
                  Google Drive Sync
                </h2>
                <p className="mt-1 text-xs text-[#4B5563]">Live folder-to-agent memory</p>
              </div>
              <svg viewBox="0 0 220 72" className="w-full h-18" aria-hidden="true">
                <defs>
                  <linearGradient id="cardGrad1" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FF6B4A" />
                    <stop offset="100%" stopColor="#8B5CF6" />
                  </linearGradient>
                </defs>
                <rect x="8" y="16" width="70" height="38" rx="10" fill="#FFFBF9" stroke="#FFE4D6" />
                <text x="43" y="39" textAnchor="middle" fontSize="10" fontWeight="600" fill="#4B5563">Drive Folder</text>
                <path d="M84 35 H132" stroke="#F97316" strokeWidth="2" />
                <polygon points="132,31 140,35 132,39" fill="#EC4899" />
                <rect x="144" y="16" width="68" height="38" rx="10" fill="url(#cardGrad1)" />
                <text x="178" y="39" textAnchor="middle" fontSize="10" fontWeight="600" fill="#FFFFFF">AI Agent</text>
              </svg>
            </div>

            {/* 3. AI Agent Builder */}
            <div className="rounded-3xl border border-[#F3E8FF] dark:border-white/10 bg-white dark:bg-[#111113] p-6 shadow-[0_8px_28px_-8px_rgba(139,92,246,0.06)] flex flex-col justify-between gap-5">
              <div>
                <h2 className="text-sm font-semibold text-[#1E1B4B] dark:text-white">
                  AI Agent Builder
                </h2>
                <p className="mt-1 text-xs text-[#4B5563]">Guided 3-step launch flow</p>
              </div>
              <svg viewBox="0 0 220 72" className="w-full h-18" aria-hidden="true">
                <rect x="6" y="20" width="58" height="30" rx="9" fill="#FFF7ED" stroke="#FFEDD5" />
                <text x="35" y="39" textAnchor="middle" fontSize="10" fontWeight="600" fill="#EA580C">Role</text>
                <path d="M68 35 H80" stroke="#F97316" strokeWidth="1.5" />
                <rect x="82" y="20" width="58" height="30" rx="9" fill="#FDF2F8" stroke="#FCE7F3" />
                <text x="111" y="39" textAnchor="middle" fontSize="10" fontWeight="600" fill="#DB2777">Memory</text>
                <path d="M144 35 H156" stroke="#EC4899" strokeWidth="1.5" />
                <rect x="158" y="20" width="56" height="30" rx="9" fill="#8B5CF6" />
                <text x="186" y="39" textAnchor="middle" fontSize="10" fontWeight="600" fill="#FFFFFF">Launch</text>
              </svg>
            </div>

            {/* 4. Channels & Analytics */}
            <div id="security" className="rounded-3xl border border-[#F3E8FF] dark:border-white/10 bg-white dark:bg-[#111113] p-6 shadow-[0_8px_28px_-8px_rgba(139,92,246,0.06)] flex flex-col justify-between gap-5">
              <div>
                <h2 className="text-sm font-semibold text-[#1E1B4B] dark:text-white">
                  Channels &amp; Analytics
                </h2>
                <p className="mt-1 text-xs text-[#4B5563]">Embed widgets &amp; track usage</p>
              </div>
              <svg viewBox="0 0 220 72" className="w-full h-18" aria-hidden="true">
                <rect x="14" y="42" width="22" height="20" rx="5" fill="#FDBA74" />
                <rect x="46" y="30" width="22" height="32" rx="5" fill="#FB923C" />
                <rect x="78" y="20" width="22" height="42" rx="5" fill="#EC4899" />
                <rect x="110" y="10" width="22" height="52" rx="5" fill="#8B5CF6" />
                <rect x="148" y="18" width="60" height="18" rx="6" fill="#FFF7ED" stroke="#FFEDD5" />
                <text x="178" y="30" textAnchor="middle" fontSize="9" fontWeight="600" fill="#EA580C">Web &amp; Slack</text>
                <rect x="148" y="42" width="60" height="18" rx="6" fill="#FAF5FF" stroke="#F3E8FF" />
                <text x="178" y="54" textAnchor="middle" fontSize="9" fontWeight="600" fill="#7C3AED">WhatsApp</text>
              </svg>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#FFE4D6] dark:border-white/10 py-6 bg-white dark:bg-[#09090B]">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B7280]">
          <BrandLogo href="/" size="sm" />
          <p>AI Agent Builder — Warm Sunset Workspace</p>
        </div>
      </footer>
    </div>
  );
}
