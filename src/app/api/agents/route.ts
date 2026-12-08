import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { logPlatformActivity } from "@/lib/audit";

const createAgentSchema = z.object({
  name: z.string().trim().min(2, "Agent name must be at least 2 characters").max(100),
  department: z.string().trim().min(1).max(60),
  role_summary: z.string().trim().max(400).optional().nullable(),
  system_instructions: z
    .string()
    .trim()
    .min(10, "Please provide clear role instructions for your agent")
    .max(6000),
  rules: z.string().trim().max(4000).optional().nullable(),
  tone_warmth: z.number().int().min(1).max(100).default(78),
  tone_conciseness: z.number().int().min(1).max(100).default(65),
  tone_politeness: z.number().int().min(1).max(100).default(88),
  show_citations: z.boolean().default(true),
  model_connection_id: z.string().uuid().optional().nullable(),
  database_connection_id: z.string().uuid().optional().nullable(),
});

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("agents")
    .select(
      `
      *,
      model_connection:model_connections(id, label, provider, model_name, api_key_last4, embedding_provider, embedding_model),
      database_connection:database_connections(id, label, db_type, vector_table_name, last_verified_at),
      memory_sources(id, drive_item_id, drive_item_name, drive_item_type, sync_status, file_count, chunk_count, last_synced_at)
    `
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ agents: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createAgentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid agent configuration." },
        { status: 400 }
      );
    }

    const v = parsed.data;
    const { data, error } = await supabase
      .from("agents")
      .insert({
        user_id: user.id,
        name: v.name,
        department: v.department,
        role_summary: v.role_summary || null,
        system_instructions: v.system_instructions,
        rules: v.rules || null,
        tone_warmth: v.tone_warmth,
        tone_conciseness: v.tone_conciseness,
        tone_politeness: v.tone_politeness,
        enforce_grounding: true, // Always mandatory for authenticity & zero hallucination
        show_citations: v.show_citations,
        model_connection_id: v.model_connection_id || null,
        database_connection_id: v.database_connection_id || null,
        status: "active",
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await logPlatformActivity(supabase, {
      userId: user.id,
      userEmail: user.email,
      eventType: "agent_created",
      summary: `Created ${v.department} agent "${v.name}"`,
      metadata: { agent_id: data.id, department: v.department },
    });

    return NextResponse.json({ agent: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create agent." },
      { status: 500 }
    );
  }
}
