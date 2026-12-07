import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { deleteSourceChunks, type CustomDbRecord } from "@/lib/vector-store";

const attachMemorySchema = z.object({
  items: z
    .array(
      z.object({
        drive_item_id: z.string().min(1),
        drive_item_name: z.string().min(1),
        drive_item_type: z.enum(["folder", "document", "spreadsheet", "pdf", "text", "file"]),
        mime_type: z.string().optional().nullable(),
        web_view_link: z.string().optional().nullable(),
      })
    )
    .min(1),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: agentId } = await context.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("memory_sources")
    .select("*")
    .eq("agent_id", agentId)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ sources: data ?? [] });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: agentId } = await context.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Verify agent belongs to user
  const { data: agent } = await supabase
    .from("agents")
    .select("id")
    .eq("id", agentId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!agent) {
    return NextResponse.json({ error: "Agent not found" }, { status: 404 });
  }

  try {
    const body = await request.json();
    const parsed = attachMemorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid Drive item selection." },
        { status: 400 }
      );
    }

    const rows = parsed.data.items.map((item) => ({
      user_id: user.id,
      agent_id: agentId,
      provider: "google_drive",
      drive_item_id: item.drive_item_id,
      drive_item_name: item.drive_item_name,
      drive_item_type: item.drive_item_type,
      mime_type: item.mime_type || null,
      web_view_link: item.web_view_link || null,
      sync_status: "pending",
    }));

    const { data, error } = await supabase
      .from("memory_sources")
      .upsert(rows, { onConflict: "agent_id,drive_item_id" })
      .select("*");

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ sources: data ?? [] }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to attach Drive memory." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: agentId } = await context.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const sourceId = searchParams.get("sourceId");
  if (!sourceId) {
    return NextResponse.json({ error: "sourceId query parameter is required" }, { status: 400 });
  }

  const { data: agent } = await supabase
    .from("agents")
    .select(
      `
      id,
      database_connection:database_connections(id, db_type, connection_uri_encrypted, ssl_mode, vector_table_name)
    `
    )
    .eq("id", agentId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!agent) {
    return NextResponse.json({ error: "Agent not found" }, { status: 404 });
  }

  const customDb = (Array.isArray(agent.database_connection)
    ? agent.database_connection[0]
    : agent.database_connection) as CustomDbRecord | null;

  try {
    await deleteSourceChunks({
      supabase,
      customDb,
      userId: user.id,
      agentId,
      memorySourceId: sourceId,
    });

    const { error } = await supabase
      .from("memory_sources")
      .delete()
      .eq("id", sourceId)
      .eq("agent_id", agentId)
      .eq("user_id", user.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to remove memory source." },
      { status: 500 }
    );
  }
}
