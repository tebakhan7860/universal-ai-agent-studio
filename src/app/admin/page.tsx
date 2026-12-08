import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSuperAdminEmail } from "@/lib/admin";
import {
  AdminCommandCenter,
  type AdminKpis,
  type AdminUserRow,
  type AnnouncementRow,
  type AuditLogRow,
} from "@/components/AdminCommandCenter";

export const metadata = {
  title: "Super Admin Console — AgentStudio",
};

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirectTo=/admin");
  }

  // Strict server-side Super Admin verification
  if (!isSuperAdminEmail(user.email)) {
    redirect("/dashboard");
  }

  const [{ data: overview, error: rpcError }, { data: logs }, { data: announcement }] =
    await Promise.all([
      supabase.rpc("admin_get_platform_overview"),
      supabase
        .from("activity_logs")
        .select("id, user_email, event_type, summary, created_at")
        .order("created_at", { ascending: false })
        .limit(50),
      supabase
        .from("global_announcements")
        .select("id, message, variant, is_active, created_at")
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

  const parsedOverview = (overview ?? {}) as {
    kpis?: AdminKpis;
    users?: AdminUserRow[];
  };

  return (
    <AdminCommandCenter
      adminEmail={user.email!}
      initialKpis={
        parsedOverview.kpis ?? {
          total_users: 0,
          active_agents: 0,
          synced_docs: 0,
          chats_24h: 0,
          chats_all_time: 0,
        }
      }
      initialUsers={parsedOverview.users ?? []}
      initialLogs={(logs ?? []) as AuditLogRow[]}
      initialAnnouncement={(announcement as AnnouncementRow | null) ?? null}
      migrationMissing={Boolean(rpcError)}
    />
  );
}
