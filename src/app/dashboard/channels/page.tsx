import { createClient } from "@/lib/supabase/server";
import { ChannelsDeploymentHub } from "@/components/ChannelsDeploymentHub";
import { getAppUrl } from "@/lib/utils";
import type { Agent } from "@/lib/types";

export const metadata = {
  title: "Communication Channels — AgentStudio",
};

export default async function ChannelsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: agents } = await supabase
    .from("agents")
    .select("id, name, department, role_summary, status")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  return (
    <ChannelsDeploymentHub
      agents={(agents ?? []) as Agent[]}
      appUrl={getAppUrl()}
    />
  );
}
