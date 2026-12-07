import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { testModelConnection } from "@/lib/llm";

const testSchema = z.object({
  provider: z.enum(["gemini", "groq", "openai", "openai_compatible"]),
  model_name: z.string().trim().min(1),
  api_key: z.string().trim().min(8),
  base_url: z.string().trim().optional().nullable(),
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
    const parsed = testSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please provide provider, model, and API key." },
        { status: 400 }
      );
    }

    const result = await testModelConnection({
      provider: parsed.data.provider,
      model: parsed.data.model_name,
      apiKey: parsed.data.api_key,
      baseUrl: parsed.data.base_url || null,
    });

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Model connection test failed." },
      { status: 400 }
    );
  }
}
