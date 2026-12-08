import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSuperAdminEmail } from "@/lib/admin";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSuperAdminEmail(user.email)) {
    return NextResponse.json({ error: "Forbidden: Super Admin access required" }, { status: 403 });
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

  if (rpcError) {
    return NextResponse.json(
      {
        error:
          "Admin SQL upgrade not applied yet. Run supabase/admin_upgrade.sql in your Supabase SQL Editor.",
        details: rpcError.message,
      },
      { status: 500 }
    );
  }

  return NextResponse.json({
    overview,
    logs: logs ?? [],
    announcement: announcement ?? null,
  });
}
