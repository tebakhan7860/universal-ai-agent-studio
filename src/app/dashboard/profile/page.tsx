import { createClient } from "@/lib/supabase/server";
import { ProfilePortfolioHub } from "@/components/ProfilePortfolioHub";

export const metadata = {
  title: "Profile & Portfolio — AI Agent Builder",
};

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: profile }, { data: agents }, { data: googleToken }] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, company_name, email")
      .eq("id", user!.id)
      .maybeSingle(),
    supabase.from("agents").select("id").eq("user_id", user!.id),
    supabase
      .from("google_oauth_tokens")
      .select("google_email")
      .eq("user_id", user!.id)
      .maybeSingle(),
  ]);

  return (
    <ProfilePortfolioHub
      userId={user!.id}
      userEmail={profile?.email ?? user?.email ?? null}
      initialFullName={profile?.full_name ?? ""}
      initialCompanyName={profile?.company_name ?? ""}
      agentCount={agents?.length ?? 0}
      googleConnected={Boolean(googleToken)}
    />
  );
}
