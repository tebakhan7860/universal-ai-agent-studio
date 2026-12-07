import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isGoogleOAuthConfigured } from "@/lib/google-drive";
import { AgentStudioWorkspace } from "@/components/AgentStudioWorkspace";
import type { Agent, ChatMessage, DatabaseConnection, ModelConnection } from "@/lib/types";

export const metadata = {
  title: "Live Agent Playground — AgentStudio",
};

export default async function AgentPlaygroundPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    tab?: string;
    driveConnected?: string;
    driveError?: string;
    created?: string;
  }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [
    { data: agent },
    { data: messages },
    { data: models },
    { data: databases },
    { data: googleToken },
  ] = await Promise.all([
    supabase
      .from("agents")
      .select(
        `
        *,
        model_connection:model_connections(id, label, provider, model_name, base_url, api_key_last4, embedding_provider, embedding_model),
        database_connection:database_connections(id, label, db_type, ssl_mode, vector_table_name, last_verified_at),
        memory_sources(*)
      `
      )
      .eq("id", id)
      .eq("user_id", user!.id)
      .maybeSingle(),
    supabase
      .from("chat_messages")
      .select("*")
      .eq("agent_id", id)
      .eq("user_id", user!.id)
      .order("created_at", { ascending: true })
      .limit(100),
    supabase
      .from("model_connections")
      .select(
        "id, user_id, label, provider, model_name, base_url, api_key_last4, embedding_provider, embedding_model, created_at, updated_at"
      )
      .eq("user_id", user!.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("database_connections")
      .select(
        "id, user_id, label, db_type, ssl_mode, vector_table_name, last_verified_at, created_at, updated_at"
      )
      .eq("user_id", user!.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("google_oauth_tokens")
      .select("google_email")
      .eq("user_id", user!.id)
      .maybeSingle(),
  ]);

  if (!agent) {
    notFound();
  }

  return (
    <AgentStudioWorkspace
      initialAgent={agent as Agent}
      initialMessages={(messages ?? []) as ChatMessage[]}
      savedModels={(models ?? []) as ModelConnection[]}
      savedDatabases={(databases ?? []) as DatabaseConnection[]}
      googleStatus={{
        configured: isGoogleOAuthConfigured(),
        connected: Boolean(googleToken),
        googleEmail: googleToken?.google_email ?? null,
      }}
      initialTab={sp.tab === "settings" ? "settings" : "memory"}
      driveConnectedBanner={sp.driveConnected === "1"}
      driveErrorBanner={sp.driveError || null}
      justCreated={sp.created === "1"}
    />
  );
}
