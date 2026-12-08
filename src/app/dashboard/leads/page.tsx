import { createClient } from "@/lib/supabase/server";
import { LeadManagementHub } from "@/components/LeadManagementHub";
import { getAppUrl } from "@/lib/utils";
import type { Agent, Lead } from "@/lib/types";

export const metadata = {
  title: "Lead Management — AI Agent Builder",
};

export default async function LeadsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [leadsRes, agentsRes] = await Promise.all([
    supabase
      .from("leads")
      .select(
        `
        *,
        lead_messages(id, lead_id, user_id, direction, channel, content, status, agent_id, created_at)
      `
      )
      .eq("user_id", user!.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("agents")
      .select("id, name, department, role_summary, status")
      .eq("user_id", user!.id)
      .order("created_at", { ascending: false }),
  ]);

  const schemaReady = !leadsRes.error;
  const leads = (leadsRes.data ?? []) as Lead[];
  const agents = (agentsRes.data ?? []) as Agent[];

  return (
    <LeadManagementHub
      initialLeads={leads}
      agents={agents}
      schemaReady={schemaReady}
      appUrl={getAppUrl()}
    />
  );
}
