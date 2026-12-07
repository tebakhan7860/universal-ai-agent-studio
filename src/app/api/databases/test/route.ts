import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { verifyAndBootstrapCustomPostgres } from "@/lib/vector-store";

const testDbSchema = z.object({
  connection_uri: z.string().trim().min(12),
  ssl_mode: z.enum(["require", "disable"]).default("require"),
  vector_table_name: z
    .string()
    .trim()
    .regex(/^[a-zA-Z_][a-zA-Z0-9_]{0,62}$/)
    .default("memory_chunks"),
});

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
    const parsed = testDbSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid PostgreSQL connection settings." },
        { status: 400 }
      );
    }

    const result = await verifyAndBootstrapCustomPostgres(
      parsed.data.connection_uri,
      parsed.data.ssl_mode,
      parsed.data.vector_table_name
    );

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not connect to PostgreSQL database." },
      { status: 400 }
    );
  }
}
