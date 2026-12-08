import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isSuperAdminEmail } from "@/lib/admin";
import { logPlatformActivity } from "@/lib/audit";

const updateUserSchema = z.object({
  userId: z.string().uuid(),
  plan_tier: z.enum(["Free", "Pro"]).optional(),
  status: z.enum(["Active", "Suspended"]).optional(),
});

export async function PATCH(request: Request) {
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
    const parsed = updateUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload." },
        { status: 400 }
      );
    }

    const { userId, plan_tier, status } = parsed.data;
    if (userId === user.id && status === "Suspended") {
      return NextResponse.json(
        { error: "Super Admin cannot suspend their own account." },
        { status: 400 }
      );
    }

    const updates: Record<string, string> = {};
    if (plan_tier) updates.plan_tier = plan_tier;
    if (status) updates.status = status;

    const { data: updated, error } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", userId)
      .select("id, email, plan_tier, status")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await logPlatformActivity(supabase, {
      userId: user.id,
      userEmail: user.email,
      eventType: "admin_user_updated",
      summary: `Admin updated ${updated.email || userId} (${Object.entries(updates)
        .map(([k, v]) => `${k}=${v}`)
        .join(", ")})`,
      metadata: { target_user_id: userId, ...updates },
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update user." },
      { status: 500 }
    );
  }
}
