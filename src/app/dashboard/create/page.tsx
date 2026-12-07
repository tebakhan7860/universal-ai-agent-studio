import { createClient } from "@/lib/supabase/server";
import { AgentBuilderForm } from "@/components/AgentBuilderForm";
import type { DatabaseConnection, ModelConnection } from "@/lib/types";

export const metadata = {
  title: "Create AI Agent — AgentStudio",
};

export default async function CreateAgentPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: models }, { data: databases }] = await Promise.all([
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
  ]);

  return (
    <AgentBuilderForm
      existingModels={(models ?? []) as ModelConnection[]}
      existingDatabases={(databases ?? []) as DatabaseConnection[]}
    />
  );
}
