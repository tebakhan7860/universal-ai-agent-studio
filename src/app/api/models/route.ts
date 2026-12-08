import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { encryptSecret, getLastFour } from "@/lib/crypto";
import { maskApiKeyLast4 } from "@/lib/admin";
import { logPlatformActivity } from "@/lib/audit";

const createModelSchema = z.object({
  label: z.string().trim().min(1).max(80),
  provider: z.enum(["gemini", "groq", "openai", "openai_compatible"]),
  model_name: z.string().trim().min(1).max(160),
  base_url: z.string().trim().url().optional().nullable().or(z.literal("")),
  api_key: z.string().trim().min(8, "API key looks too short"),
  embedding_provider: z.enum(["gemini", "openai"]).default("gemini"),
  embedding_model: z.string().trim().min(1).max(100).default("gemini-embedding-001"),
  embedding_api_key: z.string().trim().optional().nullable().or(z.literal("")),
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
    .from("model_connections")
    .select(
      "id, user_id, label, provider, model_name, base_url, api_key_last4, embedding_provider, embedding_model, embedding_api_key_encrypted, created_at, updated_at"
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const safeRows = (data ?? []).map((row) => ({
    id: row.id,
    user_id: row.user_id,
    label: row.label,
    provider: row.provider,
    model_name: row.model_name,
    base_url: row.base_url,
    api_key_last4: row.api_key_last4,
    masked_api_key: maskApiKeyLast4(row.api_key_last4),
    embedding_provider: row.embedding_provider,
    embedding_model: row.embedding_model,
    has_embedding_key: Boolean(row.embedding_api_key_encrypted),
    created_at: row.created_at,
    updated_at: row.updated_at,
  }));

  return NextResponse.json({ models: safeRows });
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
    const parsed = createModelSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid model connection payload." },
        { status: 400 }
      );
    }

    const v = parsed.data;
    const encryptedKey = encryptSecret(v.api_key);
    const encryptedEmbKey =
      v.embedding_api_key && v.embedding_api_key.length >= 8
        ? encryptSecret(v.embedding_api_key)
        : null;

    const { data, error } = await supabase
      .from("model_connections")
      .insert({
        user_id: user.id,
        label: v.label,
        provider: v.provider,
        model_name: v.model_name,
        base_url: v.base_url || null,
        api_key_encrypted: encryptedKey,
        api_key_last4: getLastFour(v.api_key),
        embedding_provider: v.embedding_provider,
        embedding_model: v.embedding_model,
        embedding_api_key_encrypted: encryptedEmbKey,
      })
      .select(
        "id, user_id, label, provider, model_name, base_url, api_key_last4, embedding_provider, embedding_model, created_at, updated_at"
      )
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await logPlatformActivity(supabase, {
      userId: user.id,
      userEmail: user.email,
      eventType: "model_key_added",
      summary: `Connected ${v.provider} model (${v.model_name}) [${maskApiKeyLast4(getLastFour(v.api_key))}]`,
      metadata: { provider: v.provider, model_name: v.model_name },
    });

    return NextResponse.json(
      {
        model: {
          ...data,
          masked_api_key: maskApiKeyLast4(data.api_key_last4),
          has_embedding_key: Boolean(encryptedEmbKey),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save model connection." },
      { status: 500 }
    );
  }
}
