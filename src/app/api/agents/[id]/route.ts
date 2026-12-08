import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { logPlatformActivity } from "@/lib/audit";

const updateAgentSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  department: z.string().trim().min(1).max(60).optional(),
  role_summary: z.string().trim().max(400).optional().nullable(),
  system_instructions: z.string().trim().min(10).max(6000).optional(),
  rules: z.string().trim().max(4000).optional().nullable(),
  tone_warmth: z.number().int().min(1).max(100).optional(),
  tone_conciseness: z.number().int().min(1).max(100).optional(),
  tone_politeness: z.number().int().min(1).max(100).optional(),
  show_citations: z.boolean().optional(),
  model_connection_id: z.string().uuid().optional().nullable(),
  database_connection_id: z.string().uuid().optional().nullable(),
  status: z.enum(["active", "draft", "paused"]).optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: agent, error } = await supabase
    .from("agents")
    .select(
      `
      *,
      model_connection:model_connections(id, label, provider, model_name, base_url, api_key_last4, embedding_provider, embedding_model),
      database_connection:database_connections(id, label, db_type, ssl_mode, vector_table_name, last_verified_at),
      memory_sources(*)
    `
    )
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!agent) {
    return NextResponse.json({ error: "Agent not found" }, { status: 404 });
  }

  const { data: messages } = await supabase
    .from("chat_messages")
    .select("*")
    .eq("agent_id", id)
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(100);

  return NextResponse.json({ agent, messages: messages ?? [] });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = updateAgentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update fields." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("agents")
      .update({
        ...parsed.data,
        enforce_grounding: true, // Always enforced
      })
      .eq("id", id)
      .eq("user_id", user.id)
      .select(
        `
        *,
        model_connection:model_connections(id, label, provider, model_name, base_url, api_key_last4, embedding_provider, embedding_model),
        database_connection:database_connections(id, label, db_type, ssl_mode, vector_table_name, last_verified_at),
        memory_sources(*)
      `
      )
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ agent: data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update agent." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: existingAgent } = await supabase
    .from("agents")
    .select("name, department")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  const { error } = await supabase
    .from("agents")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logPlatformActivity(supabase, {
    userId: user.id,
    userEmail: user.email,
    eventType: "agent_deleted",
    summary: `Deleted agent "${existingAgent?.name || id}"`,
    metadata: { agent_id: id, department: existingAgent?.department ?? null },
  });

  return NextResponse.json({ ok: true });
}
