import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const leadInputSchema = z.object({
  full_name: z.string().trim().min(1, "Full name is required").max(120),
  phone: z.string().trim().max(40).optional().nullable(),
  email: z.string().trim().max(160).optional().nullable(),
  company: z.string().trim().max(120).optional().nullable(),
  requirement: z.string().trim().max(2000).optional().nullable(),
  source: z.string().trim().max(60).default("Manual"),
  stage: z
    .enum(["New", "Contacted", "Replied", "Hot Lead", "Follow-Up", "Converted"])
    .default("New"),
});

const patchLeadSchema = z.object({
  id: z.string().uuid(),
  stage: z
    .enum(["New", "Contacted", "Replied", "Hot Lead", "Follow-Up", "Converted"])
    .optional(),
  ai_paused: z.boolean().optional(),
  follow_up_at: z.string().nullable().optional(),
  requirement: z.string().trim().max(2000).nullable().optional(),
  assigned_agent_id: z.string().uuid().nullable().optional(),
});

function isMissingTableError(message: string) {
  const m = message.toLowerCase();
  return m.includes("does not exist") || m.includes("schema cache") || m.includes("42p01");
}

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("leads")
    .select(
      `
      *,
      lead_messages(id, lead_id, user_id, direction, channel, content, status, agent_id, created_at)
    `
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    if (isMissingTableError(error.message)) {
      return NextResponse.json({ leads: [], schemaReady: false });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ leads: data ?? [], schemaReady: true });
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
  if (!body) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const items = Array.isArray(body.leads) ? body.leads : [body];
  const parsedItems = z.array(leadInputSchema).min(1).max(200).safeParse(items);

  if (!parsedItems.success) {
    return NextResponse.json(
      { error: parsedItems.error.issues[0]?.message || "Invalid lead data" },
      { status: 400 }
    );
  }

  const rows = parsedItems.data.map((item) => ({
    user_id: user.id,
    full_name: item.full_name,
    phone: item.phone || null,
    email: item.email || null,
    company: item.company || null,
    requirement: item.requirement || null,
    source: item.source || "Manual",
    stage: item.stage || "New",
  }));

  const { data, error } = await supabase.from("leads").insert(rows).select("*");

  if (error) {
    if (isMissingTableError(error.message)) {
      return NextResponse.json(
        {
          error:
            "Leads table is not created yet in Supabase. Run supabase/leads_upgrade.sql in your Supabase SQL Editor.",
        },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ leads: data ?? [] }, { status: 201 });
}

export async function PATCH(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = patchLeadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  const { id, ...updates } = parsed.data;
  const { data, error } = await supabase
    .from("leads")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("*")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ lead: data });
}

export async function DELETE(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing lead id" }, { status: 400 });
  }

  const { error } = await supabase
    .from("leads")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
