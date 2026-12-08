import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const outreachSchema = z.object({
  leadIds: z.array(z.string().uuid()).min(1).max(50),
  agentId: z.string().uuid().optional().nullable(),
  channel: z
    .enum(["WhatsApp", "Telegram", "Email", "Web Chat", "LinkedIn / X"])
    .default("WhatsApp"),
  action: z.enum(["preview", "send"]).default("preview"),
  customContext: z.string().trim().max(1000).optional().nullable(),
  whatsappPhoneId: z.string().trim().optional().nullable(),
  whatsappAccessToken: z.string().trim().optional().nullable(),
});

function buildPersonalizedMessage(params: {
  leadName: string;
  company: string | null;
  requirement: string | null;
  agentName: string;
  channel: string;
  customContext?: string | null;
}) {
  const firstName = params.leadName.split(" ")[0] || params.leadName;
  const companyNote = params.company ? ` at ${params.company}` : "";
  const reqNote = params.requirement
    ? ` regarding "${params.requirement}"`
    : "";
  const extra = params.customContext ? ` ${params.customContext}` : "";

  if (params.channel === "Email") {
    return `Hi ${firstName},\n\nI'm reaching out from ${params.agentName}${companyNote}${reqNote}.${extra}\n\nWould you like me to share a quick walkthrough or answer any questions?\n\nBest regards,\n${params.agentName}`;
  }

  if (params.channel === "LinkedIn / X") {
    return `Hi ${firstName}! Noticed your interest${companyNote}${reqNote}.${extra} Happy to share a quick summary or answer questions anytime.`;
  }

  return `Hi ${firstName}! Thanks for connecting${companyNote}. I'm ${params.agentName}, here to help${reqNote}.${extra} Reply anytime and I'll assist right away!`;
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = outreachSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid outreach request" },
      { status: 400 }
    );
  }

  const {
    leadIds,
    agentId,
    channel,
    action,
    customContext,
    whatsappPhoneId,
    whatsappAccessToken,
  } = parsed.data;

  const [{ data: leads, error: leadsErr }, agentRes] = await Promise.all([
    supabase
      .from("leads")
      .select("*")
      .eq("user_id", user.id)
      .in("id", leadIds),
    agentId
      ? supabase
          .from("agents")
          .select("id, name, department, role_summary")
          .eq("id", agentId)
          .eq("user_id", user.id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  if (leadsErr) {
    return NextResponse.json({ error: leadsErr.message }, { status: 500 });
  }

  const agentName = agentRes.data?.name || "your AI Helper";
  const targetLeads = leads ?? [];

  const previews = targetLeads.map((lead) => ({
    leadId: lead.id,
    fullName: lead.full_name,
    aiPaused: Boolean(lead.ai_paused),
    message: buildPersonalizedMessage({
      leadName: lead.full_name,
      company: lead.company,
      requirement: lead.requirement,
      agentName,
      channel,
      customContext,
    }),
  }));

  if (action === "preview") {
    return NextResponse.json({ previews });
  }

  const results: Array<{ leadId: string; status: string; detail?: string }> = [];

  for (const item of previews) {
    const lead = targetLeads.find((l) => l.id === item.leadId);
    if (!lead) continue;

    if (lead.ai_paused) {
      results.push({
        leadId: lead.id,
        status: "skipped_paused",
        detail: "AI paused for manual reply",
      });
      continue;
    }

    let deliveryStatus = "logged_assisted";

    if (
      channel === "WhatsApp" &&
      whatsappPhoneId &&
      whatsappAccessToken &&
      lead.phone
    ) {
      try {
        const cleanPhone = lead.phone.replace(/[^\d]/g, "");
        const waRes = await fetch(
          `https://graph.facebook.com/v20.0/${encodeURIComponent(
            whatsappPhoneId
          )}/messages`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${whatsappAccessToken}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              messaging_product: "whatsapp",
              to: cleanPhone,
              type: "text",
              text: { body: item.message },
            }),
          }
        );
        deliveryStatus = waRes.ok ? "sent_whatsapp" : "whatsapp_api_error";
      } catch {
        deliveryStatus = "whatsapp_api_error";
      }
    }

    await supabase.from("lead_messages").insert({
      lead_id: lead.id,
      user_id: user.id,
      direction: "outbound",
      channel,
      content: item.message,
      status: deliveryStatus,
      agent_id: agentId || null,
    });

    await supabase
      .from("leads")
      .update({
        stage: lead.stage === "New" ? "Contacted" : lead.stage,
        last_contacted_at: new Date().toISOString(),
        assigned_agent_id: agentId || lead.assigned_agent_id,
      })
      .eq("id", lead.id)
      .eq("user_id", user.id);

    results.push({ leadId: lead.id, status: deliveryStatus });
  }

  return NextResponse.json({ previews, results });
}
