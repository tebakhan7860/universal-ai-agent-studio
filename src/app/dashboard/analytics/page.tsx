import { createClient } from "@/lib/supabase/server";
import type { Agent, Citation } from "@/lib/types";
import { AnalyticsHub } from "@/components/AnalyticsHub";

export const metadata = {
  title: "Reports & Analytics — AI Agent Builder",
};

export default async function AnalyticsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: rawAgents }, { data: rawMessages }] = await Promise.all([
    supabase
      .from("agents")
      .select(
        `
        id, name, department, status,
        model_connection:model_connections(provider, model_name),
        memory_sources(id, drive_item_name, chunk_count, sync_status)
      `
      )
      .eq("user_id", user!.id),
    supabase
      .from("chat_messages")
      .select("id, agent_id, role, citations, model_used, created_at")
      .eq("user_id", user!.id)
      .order("created_at", { ascending: false })
      .limit(500),
  ]);

  const agents = (rawAgents ?? []) as unknown as Agent[];
  const messages = (rawMessages ?? []) as Array<{
    id: string;
    agent_id: string;
    role: string;
    citations: Citation[] | null;
    model_used: string | null;
    created_at: string;
  }>;

  const totalMessages = messages.length;
  const activeSessions = new Set(messages.map((m) => m.agent_id)).size;

  const agentCounts = new Map<string, number>();
  for (const m of messages) {
    agentCounts.set(m.agent_id, (agentCounts.get(m.agent_id) ?? 0) + 1);
  }
  const topAgents = agents
    .map((a) => ({
      id: a.id,
      name: a.name,
      department: a.department,
      count: agentCounts.get(a.id) ?? 0,
    }))
    .sort((a, b) => b.count - a.count);

  const docCitations = new Map<string, number>();
  for (const m of messages) {
    if (Array.isArray(m.citations)) {
      for (const c of m.citations) {
        if (c.sourceFileName) {
          docCitations.set(c.sourceFileName, (docCitations.get(c.sourceFileName) ?? 0) + 1);
        }
      }
    }
  }
  const topCitedDocs = Array.from(docCitations.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  const providerCounts = new Map<string, number>();
  for (const a of agents) {
    const provider = a.model_connection?.provider || "unassigned";
    providerCounts.set(provider, (providerCounts.get(provider) ?? 0) + 1);
  }
  const providerEntries = Array.from(providerCounts.entries());

  return (
    <AnalyticsHub
      totalMessages={totalMessages}
      activeSessions={activeSessions}
      agentCount={agents.length}
      topCitedDocs={topCitedDocs}
      topAgents={topAgents}
      providerEntries={providerEntries}
    />
  );
}
