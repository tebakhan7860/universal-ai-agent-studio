import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/DashboardHeader";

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
    <div className="min-h-screen flex flex-col bg-[#09090b] text-zinc-100">
      <DashboardHeader
        userEmail={profile?.email ?? user.email ?? null}
        fullName={profile?.full_name ?? null}
        googleConnected={Boolean(googleToken)}
        googleEmail={googleToken?.google_email ?? null}
      />
      <main className="flex-1">{children}</main>
    </div>
  );
}
