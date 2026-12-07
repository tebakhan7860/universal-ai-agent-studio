import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isGoogleOAuthConfigured } from "@/lib/google-drive";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const configured = isGoogleOAuthConfigured();

  const { data: token } = await supabase
    .from("google_oauth_tokens")
    .select("google_email, updated_at")
    .eq("user_id", user.id)
    .maybeSingle();

  return NextResponse.json({
    configured,
    connected: Boolean(token),
    googleEmail: token?.google_email ?? null,
    updatedAt: token?.updated_at ?? null,
  });
}
