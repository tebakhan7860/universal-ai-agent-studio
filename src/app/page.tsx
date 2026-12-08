import Link from "next/link";
import { ArrowRight, Bot, Database, Share2 } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { LandingNavbar } from "@/components/LandingNavbar";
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

  return (
    <div className="relative min-h-screen flex flex-col bg-[#FFFBF9] dark:bg-[#09090B] text-[#1E1B2E] dark:text-[#FAFAFA] overflow-x-hidden">
      <LandingNavbar isAuthenticated={isAuthenticated} userEmail={userEmail} />

      <main className="relative z-10 flex-1 flex items-center justify-center bg-grid-pattern">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[480px] bg-[radial-gradient(ellipse_at_top,rgba(255,107,74,0.14),rgba(236,72,153,0.08),rgba(139,92,246,0.06),transparent_75%)]"
        />

        <section className="relative w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-pink-200 bg-[#FDF2F8] px-4 py-1 text-xs font-semibold text-pink-700 shadow-2xs mb-6">
            Simple, Guided Workspace
          </span>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#1E1B2E] dark:text-white leading-[1.12]">
            Welcome to your personal{" "}
            <span className="text-brand-gradient">AI Agent Builder</span>
          </h1>

          <p className="mt-5 max-w-xl mx-auto text-base sm:text-lg text-slate-600 dark:text-zinc-400">
            Organize your files, create smart AI helpers, and connect your channels.
          </p>

          <div className="mt-9 flex items-center justify-center">
            <Link
              href={isAuthenticated ? "/dashboard/profile" : "/signup?redirectTo=/dashboard/welcome"}
              prefetch={true}
              className="inline-flex items-center gap-2 rounded-2xl bg-brand-gradient hover:opacity-95 px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 transition-all duration-150"
            >
              Start Your Journey
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Clean 3-item minimal row below CTA */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs font-semibold text-slate-600 dark:text-zinc-400">
            <span className="inline-flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFF7ED] border border-[#FFE4D6] text-orange-600">
                <Database className="h-3.5 w-3.5" />
              </span>
              Step 1: Add Knowledge
            </span>

            <span className="inline-flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FDF2F8] border border-pink-200 text-pink-600">
                <Bot className="h-3.5 w-3.5" />
              </span>
              Step 2: Build Agent
            </span>

            <span className="inline-flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F5F3FF] border border-[#F3E8FF] text-violet-600">
                <Share2 className="h-3.5 w-3.5" />
              </span>
              Step 3: Launch Channels
            </span>
          </div>
        </section>
      </main>

      {/* Clean Public Footer (Zero Admin Links) */}
      <footer className="border-t border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#09090B]">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <BrandLogo href="/" size="sm" />
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/login" prefetch={true} className="hover:text-orange-600">
              Sign In
            </Link>
            <Link href="/signup" prefetch={true} className="hover:text-orange-600">
              Get Started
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
