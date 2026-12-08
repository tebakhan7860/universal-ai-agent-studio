"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut, ShieldAlert } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function SuspendedAccountView({ email }: { email: string | null }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSignOut() {
    setLoading(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/login");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA] dark:bg-[#09090B] px-4">
      <div className="max-w-md w-full rounded-2xl border border-rose-500/30 bg-white dark:bg-[#111113] p-8 text-center space-y-4 shadow-xl">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-500">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="text-lg font-semibold">Workspace Account Suspended</h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
          Access for <strong>{email || "your account"}</strong> has been temporarily suspended by
          the platform administrator. Your encrypted credentials and Google Drive data remain
          intact.
        </p>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-200 dark:border-white/10 px-4 py-2 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-white/10 cursor-pointer"
        >
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <LogOut className="h-3.5 w-3.5" />}
          Sign Out
        </button>
      </div>
    </div>
  );
}
