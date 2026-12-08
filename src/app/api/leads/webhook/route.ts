import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const replySchema = z.object({
  leadId: z.string().uuid(),
  channel: z.string().trim().min(1).max(40).default("WhatsApp"),
  message: z.string().trim().min(1).max(4000),
});

// Meta WhatsApp Webhook verification
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");
  const expectedToken = process.env.WHATSAPP_VERIFY_TOKEN || "ai_agent_builder_verify";

  if (mode === "subscribe" && token === expectedToken && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }
  return NextResponse.json({ ok: true, status: "Webhook endpoint ready" });
}

// Log an inbound reply for an authenticated workspace lead
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = replySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid reply payload" }, { status: 400 });
  }

  const { leadId, channel, message } = parsed.data;

  const { data: msg, error } = await supabase
    .from("lead_messages")
    .insert({
      lead_id: leadId,
      user_id: user.id,
      direction: "inbound",
      channel,
      content: message,
      status: "received",
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase
    .from("leads")
    .update({ stage: "Replied", updated_at: new Date().toISOString() })
    .eq("id", leadId)
    .eq("user_id", user.id);

  return NextResponse.json({ message: msg }, { status: 201 });
}
