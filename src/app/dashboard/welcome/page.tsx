import Link from "next/link";
import { ArrowRight, Bot, Database, Share2, Sparkles } from "lucide-react";

export const metadata = {
  title: "Welcome — AI Agent Builder",
};

export default function WelcomePage() {
  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="rounded-3xl border border-[#FFE4D6] dark:border-white/10 bg-white dark:bg-[#111113] p-8 sm:p-12 shadow-[0_16px_48px_-16px_rgba(249,115,22,0.16)] text-center space-y-6">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#FFF7ED] border border-[#FFE4D6] px-3.5 py-1 text-xs font-bold text-orange-600">
          <Sparkles className="h-3.5 w-3.5 text-pink-500" />
          Step 1 Complete · Welcome
        </span>

        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1E1B2E] dark:text-white">
          Welcome to your personal{" "}
          <span className="text-brand-gradient">AI Agent Builder</span>
        </h1>

        <p className="max-w-xl mx-auto text-sm sm:text-base text-slate-600 dark:text-zinc-400">
          Organize your files, create smart AI helpers, and connect your channels—without technical
          complexity. Next, let&apos;s set up your Profile &amp; Portfolio.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left pt-2">
          {[
            {
              icon: Database,
              title: "Organize Files",
              desc: "Keep your client folders & Docs neatly synced.",
              color: "bg-[#FFF7ED] text-orange-600 border-[#FFE4D6]",
            },
            {
              icon: Bot,
              title: "Build Smart Helpers",
              desc: "Pick capabilities and Merge into one helper.",
              color: "bg-[#FDF2F8] text-pink-600 border-pink-200",
            },
            {
              icon: Share2,
              title: "Connect Channels",
              desc: "Launch on Web Chat, WhatsApp, LinkedIn & more.",
              color: "bg-[#F5F3FF] text-violet-600 border-[#F3E8FF]",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-[#FFE4D6] dark:border-white/10 bg-[#FFFBF9] dark:bg-[#18181B] p-4"
              >
                <div className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border ${item.color} mb-2.5`}>
                  <Icon className="h-4 w-4" />
                </div>
                <p className="text-xs font-bold text-[#1E1B2E] dark:text-white">{item.title}</p>
                <p className="mt-1 text-[11px] text-slate-600 dark:text-zinc-400">{item.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/dashboard/profile"
            prefetch={true}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-gradient hover:opacity-95 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-orange-500/20 transition-all"
          >
            Start Your Journey
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/dashboard"
            prefetch={true}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#FFE4D6] bg-white hover:bg-orange-50/70 px-5 py-3.5 text-sm font-semibold text-slate-700 transition-colors"
          >
            Skip to Overview
          </Link>
        </div>
      </div>
    </div>
  );
}
