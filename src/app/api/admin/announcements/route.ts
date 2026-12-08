import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isSuperAdminEmail } from "@/lib/admin";
import { logPlatformActivity } from "@/lib/audit";

const announcementSchema = z.object({
  message: z.string().trim().min(3, "Announcement message is too short").max(280),
  variant: z.enum(["info", "warning", "success"]).default("info"),
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSuperAdminEmail(user.email)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = announcementSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid announcement." },
        { status: 400 }
      );
    }

    await supabase
      .from("global_announcements")
      .update({ is_active: false })
      .eq("is_active", true);

    const { data, error } = await supabase
      .from("global_announcements")
      .insert({
        message: parsed.data.message,
        variant: parsed.data.variant,
        is_active: true,
        created_by: user.email,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await logPlatformActivity(supabase, {
      userId: user.id,
      userEmail: user.email,
      eventType: "announcement_published",
      summary: `Published global ${parsed.data.variant} banner`,
    });

    return NextResponse.json({ announcement: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to publish announcement." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSuperAdminEmail(user.email)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { error } = await supabase
    .from("global_announcements")
    .update({ is_active: false })
    .eq("is_active", true);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
