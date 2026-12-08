import type { SupabaseClient } from "@supabase/supabase-js";

export async function logPlatformActivity(
  supabase: SupabaseClient,
  params: {
    userId: string;
    userEmail?: string | null;
    eventType:
      | "agent_created"
      | "agent_deleted"
      | "drive_synced"
      | "model_key_added"
      | "admin_user_updated"
      | "announcement_published";
    summary: string;
    metadata?: Record<string, unknown>;
  }
): Promise<void> {
  try {
    await supabase.from("activity_logs").insert({
      user_id: params.userId,
      user_email: params.userEmail ?? null,
      event_type: params.eventType,
      summary: params.summary,
      metadata: params.metadata ?? {},
    });
  } catch {
    // Best-effort audit logging: never fail primary user flows if admin_upgrade.sql hasn't been applied yet
  }
}
