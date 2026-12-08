import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DashboardShell } from "@/components/DashboardShell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirectTo=/dashboard");
  }

  const [{ data: profile }, { data: googleToken }] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, email, company_name")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("google_oauth_tokens")
      .select("google_email")
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#09090B] p-8">
          <div className="h-10 w-48 rounded-xl skeleton-shimmer mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="h-44 rounded-xl skeleton-shimmer" />
            <div className="h-44 rounded-xl skeleton-shimmer" />
            <div className="h-44 rounded-xl skeleton-shimmer" />
          </div>
        </div>
      }
    >
      <DashboardShell
        userEmail={profile?.email ?? user.email ?? null}
        fullName={profile?.full_name ?? null}
        companyName={profile?.company_name ?? null}
        googleConnected={Boolean(googleToken)}
        googleEmail={googleToken?.google_email ?? null}
      >
        {children}
      </DashboardShell>
    </Suspense>
  );
}
