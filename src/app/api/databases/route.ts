import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { encryptSecret } from "@/lib/crypto";
import { verifyAndBootstrapCustomPostgres } from "@/lib/vector-store";

const createDbSchema = z.object({
  label: z.string().trim().min(1).max(80),
  db_type: z.enum(["supabase_default", "custom_postgres"]),
  connection_uri: z.string().trim().optional().nullable(),
  ssl_mode: z.enum(["require", "disable"]).default("require"),
  vector_table_name: z
    .string()
    .trim()
    .regex(/^[a-zA-Z_][a-zA-Z0-9_]{0,62}$/, "Use letters, numbers, and underscores only")
    .default("memory_chunks"),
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
    .from("database_connections")
    .select(
      "id, user_id, label, db_type, ssl_mode, vector_table_name, last_verified_at, created_at, updated_at"
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ databases: data ?? [] });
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
    const parsed = createDbSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid database configuration." },
        { status: 400 }
      );
    }

    const v = parsed.data;
    let encryptedUri: string | null = null;
    let verifiedAt: string | null = null;

    if (v.db_type === "custom_postgres") {
      if (!v.connection_uri || !v.connection_uri.startsWith("postgres")) {
        return NextResponse.json(
          { error: "Please enter a valid PostgreSQL connection URI (postgresql://...)." },
          { status: 400 }
        );
      }

      // Verify connectivity and bootstrap pgvector table on the user's Postgres DB
      await verifyAndBootstrapCustomPostgres(v.connection_uri, v.ssl_mode, v.vector_table_name);
      encryptedUri = encryptSecret(v.connection_uri);
      verifiedAt = new Date().toISOString();
    } else {
      verifiedAt = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from("database_connections")
      .insert({
        user_id: user.id,
        label: v.label,
        db_type: v.db_type,
        connection_uri_encrypted: encryptedUri,
        ssl_mode: v.ssl_mode,
        vector_table_name: v.vector_table_name,
        last_verified_at: verifiedAt,
      })
      .select(
        "id, user_id, label, db_type, ssl_mode, vector_table_name, last_verified_at, created_at, updated_at"
      )
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ database: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to connect database." },
      { status: 400 }
    );
  }
}
