"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Mail, Lock, User, Building2, AlertCircle, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatOAuthErrorMessage, sanitizeRedirectPath } from "@/lib/auth-helpers";
import { BrandLogo } from "./BrandLogo";
import { ThemeToggle } from "./ThemeProvider";

interface AuthFormProps {
  mode: "login" | "signup";
  redirectTo?: string;
  initialError?: string;
}

export function AuthForm({ mode, redirectTo = "/dashboard", initialError }: AuthFormProps) {
  const router = useRouter();
  const safeRedirectTo = sanitizeRedirectPath(
    redirectTo,
    mode === "signup" ? "/dashboard/welcome" : "/dashboard"
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        if (window.location.hash && window.location.hash.includes("error=")) {
          const hashParams = new URLSearchParams(window.location.hash.slice(1));
          const hashErr = hashParams.get("error");
          const hashDesc = hashParams.get("error_description");
          const friendly = formatOAuthErrorMessage(hashErr, hashDesc);
          if (friendly) setError(friendly);
        }
      } catch {
        // ignore URL hash parsing errors
      }
    });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);

    try {
      const supabase = createClient();

      if (mode === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard/welcome`,
            data: {
              full_name: fullName.trim() || undefined,
              company_name: companyName.trim() || undefined,
            },
          },
        });

        if (signUpError) {
          setError(signUpError.message);
          return;
        }

        if (data.session) {
          if (companyName.trim() && data.user) {
            await supabase
              .from("profiles")
              .update({
                full_name: fullName.trim() || null,
                company_name: companyName.trim(),
              })
              .eq("id", data.user.id);
          }
          router.push(mode === "signup" ? "/dashboard/welcome" : safeRedirectTo);
          router.refresh();
        } else {
          setNotice(
            "Check your inbox! We sent a verification link to confirm your email and activate your workspace."
          );
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (signInError) {
          setError(signInError.message);
          return;
        }

        router.push(safeRedirectTo);
        router.refresh();
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Authentication failed. Please check your Supabase configuration."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setError(null);
    setGoogleLoading(true);
    try {
      const supabase = createClient();
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
            safeRedirectTo
          )}`,
        },
      });
      if (oauthError) {
        setError(
          formatOAuthErrorMessage("access_denied", oauthError.message) || oauthError.message
        );
        setGoogleLoading(false);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not start Google Sign-In."
      );
      setGoogleLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen flex flex-col justify-center items-center px-4 py-12 bg-[#FFFBF9] dark:bg-[#09090B] bg-grid-pattern text-[#1E1B2E] dark:text-[#FAFAFA]">
      <div className="absolute top-4 right-4 z-20">
        <ThemeToggle />
      </div>

      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgba(249,115,22,0.14),rgba(236,72,153,0.08),transparent_70%)]"
      />

      <div className="relative z-10 w-full max-w-[420px]">
        <div className="flex justify-center mb-8">
          <BrandLogo href="/" />
        </div>

        <div className="rounded-3xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#111113] p-7 shadow-[0_12px_40px_-12px_rgba(249,115,22,0.12)]">
          <div className="mb-6 text-center">
            <h1 className="text-xl font-bold tracking-tight text-[#1E1B2E] dark:text-white">
              {mode === "signup" ? "Create your workspace" : "Welcome back"}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-zinc-400">
              {mode === "signup"
                ? "Organize your files, create smart AI helpers, and connect your channels."
                : "Sign in to your personal AI Agent Builder workspace."}
            </p>
          </div>

          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 px-3.5 py-3 text-xs text-rose-700 dark:text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-500 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 px-3.5 py-3 text-xs text-emerald-700 dark:text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 mt-0.5" />
              <span>{notice}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={googleLoading || loading}
            className="w-full flex items-center justify-center gap-2.5 rounded-xl border border-slate-200 dark:border-white/12 bg-slate-50 dark:bg-white/[0.04] hover:bg-slate-100 dark:hover:bg-white/[0.08] px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-white transition cursor-pointer disabled:opacity-60"
          >
            {googleLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <svg className="h-4 w-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
            )}
            Continue with Google
          </button>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
            <span className="text-[11px] uppercase tracking-wider text-slate-400">
              or with email
            </span>
            <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0c0c0f] pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                    Company / Team
                  </label>
                  <div className="relative">
                    <Building2 className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Acme Inc."
                      className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0c0c0f] pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                Work Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  autoComplete="email"
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0c0c0f] pl-10 pr-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === "signup" ? "At least 6 characters" : "••••••••"}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0c0c0f] pl-10 pr-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-brand-gradient hover:opacity-95 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-orange-500/15 transition-all cursor-pointer disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === "signup" ? "Create Free Account" : "Sign In"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-600 dark:text-zinc-400">
            {mode === "signup" ? (
              <>
                Already have an account?{" "}
                <Link href="/login" className="font-semibold text-orange-600 dark:text-orange-400 hover:underline">
                  Log in
                </Link>
              </>
            ) : (
              <>
                New to AI Agent Builder?{" "}
                <Link href="/signup" className="font-semibold text-orange-600 dark:text-orange-400 hover:underline">
                  Sign up free
                </Link>
              </>
            )}
          </p>
        </div>

        <p className="mt-5 text-center text-[11px] text-slate-500 dark:text-zinc-500">
          Private workspace · Your files and keys stay safely under your account
        </p>

        {/* Realistic Product Preview Visual */}
        <div className="mt-6 rounded-2xl border border-[#FFE4D6] dark:border-white/10 bg-white/90 dark:bg-[#111113] p-4 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-bold text-[#1E1B2E] dark:text-white">Inside Your Workspace</span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
              Live Ready
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-[#FFF7ED] border border-[#FFE4D6] p-2">
              <p className="text-[10px] font-bold text-orange-700">Knowledge Base</p>
              <p className="text-[10px] text-slate-600 mt-0.5">Drive Folders</p>
            </div>
            <div className="rounded-xl bg-[#FDF2F8] border border-pink-200 p-2">
              <p className="text-[10px] font-bold text-pink-700">Agent Builder</p>
              <p className="text-[10px] text-slate-600 mt-0.5">Merge &amp; Test</p>
            </div>
            <div className="rounded-xl bg-[#F5F3FF] border border-[#F3E8FF] p-2">
              <p className="text-[10px] font-bold text-violet-700">Channels</p>
              <p className="text-[10px] text-slate-600 mt-0.5">6 Integrations</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
