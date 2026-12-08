import { createClient } from "@/lib/supabase/server";
import { KnowledgeBaseHub } from "@/components/KnowledgeBaseHub";
import type { Agent } from "@/lib/types";

export const metadata = {
  title: "Knowledge Base — AgentStudio",
};

export default async function KnowledgeBasePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: agents }, { data: googleToken }] = await Promise.all([
    supabase
      .from("agents")
      .select(
        `
        *,
        memory_sources(*)
      `
      )
      .eq("user_id", user!.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("google_oauth_tokens")
      .select("google_email")
      .eq("user_id", user!.id)
      .maybeSingle(),
  ]);

  return (
    <KnowledgeBaseHub
      googleConnected={Boolean(googleToken)}
      googleEmail={googleToken?.google_email ?? null}
      initialAgents={(agents ?? []) as Agent[]}
    />
  );
}
