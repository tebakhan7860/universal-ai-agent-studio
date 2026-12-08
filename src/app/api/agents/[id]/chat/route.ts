import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { decryptSecret } from "@/lib/crypto";
import { generateQueryEmbedding } from "@/lib/embeddings";
import { resolveEmbeddingConfig } from "@/lib/embedding-resolver";
import { searchMemoryChunks, type CustomDbRecord } from "@/lib/vector-store";
import { buildGroundedAgentPrompt } from "@/lib/prompt-engine";
import { streamLlmResponse } from "@/lib/llm";
import type { Citation, ModelProvider, RetrievedChunk } from "@/lib/types";

export const maxDuration = 60;

const chatSchema = z.object({
  message: z.string().trim().min(1, "Message cannot be empty").max(4000),
});

function sseEvent(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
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

  // Enforce suspended-user check before allowing chat or RAG queries
  const { data: profileRow } = await supabase
    .from("profiles")
    .select("status")
    .eq("id", user.id)
    .maybeSingle();

  if (profileRow?.status === "Suspended") {
    return NextResponse.json(
      { error: "Your account is currently suspended. Please contact the workspace administrator." },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = chatSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid message" },
      { status: 400 }
    );
  }

  const userMessage = parsed.data.message;

  // 1. Load agent + BYOM credentials + BYOD database + memory sources
  const { data: agent, error: agentError } = await supabase
    .from("agents")
    .select(
      `
      *,
      model_connection:model_connections(id, provider, model_name, base_url, api_key_encrypted, embedding_provider, embedding_model, embedding_api_key_encrypted),
      database_connection:database_connections(id, db_type, connection_uri_encrypted, ssl_mode, vector_table_name),
      memory_sources(id, sync_status, chunk_count)
    `
    )
    .eq("id", agentId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (agentError || !agent) {
    return NextResponse.json({ error: "Agent not found" }, { status: 404 });
  }

  const modelConn = (Array.isArray(agent.model_connection)
    ? agent.model_connection[0]
    : agent.model_connection) as {
    id: string;
    provider: ModelProvider;
    model_name: string;
    base_url: string | null;
    api_key_encrypted: string;
    embedding_provider: "gemini" | "openai";
    embedding_model: string;
    embedding_api_key_encrypted: string | null;
  } | null;

  if (!modelConn) {
    return NextResponse.json(
      {
        error:
          "This agent does not have an AI model connected yet. Open the Skills & Model tab to connect your Gemini, Groq, or OpenAI API key.",
      },
      { status: 400 }
    );
  }

  let decryptedApiKey: string;
  try {
    decryptedApiKey = decryptSecret(modelConn.api_key_encrypted);
  } catch {
    return NextResponse.json(
      { error: "Could not decrypt model API key. Please check ENCRYPTION_SECRET." },
      { status: 500 }
    );
  }

  const customDb = (Array.isArray(agent.database_connection)
    ? agent.database_connection[0]
    : agent.database_connection) as CustomDbRecord | null;

  const memorySources = (agent.memory_sources ?? []) as Array<{
    id: string;
    sync_status: string;
    chunk_count: number;
  }>;
  const hasSyncedMemory = memorySources.some(
    (s) => s.sync_status === "synced" && (s.chunk_count || 0) > 0
  );

  // 2. Fetch recent chat history for natural multi-turn continuity
  const { data: recentRows } = await supabase
    .from("chat_messages")
    .select("role, content")
    .eq("agent_id", agentId)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(10);

  const history = ((recentRows ?? []) as Array<{ role: string; content: string }>)
    .reverse()
    .filter((m): m is { role: "user" | "assistant"; content: string } =>
      m.role === "user" || m.role === "assistant"
    );

  // 3. Semantic RAG retrieval when synced memory exists
  let retrievedChunks: RetrievedChunk[] = [];
  if (hasSyncedMemory) {
    try {
      const embeddingConfig = await resolveEmbeddingConfig(supabase, user.id, modelConn);
      const queryEmbedding = await generateQueryEmbedding(userMessage, embeddingConfig);
      retrievedChunks = await searchMemoryChunks({
        supabase,
        customDb,
        userId: user.id,
        agentId,
        queryEmbedding,
        matchThreshold: 0.25,
        matchCount: 6,
      });
    } catch (err) {
      return NextResponse.json(
        {
          error:
            err instanceof Error
              ? `Memory retrieval error: ${err.message}`
              : "Failed to query connected memory.",
        },
        { status: 500 }
      );
    }
  }

  const citations: Citation[] = agent.show_citations
    ? retrievedChunks.map((chunk, idx) => ({
        index: idx + 1,
        sourceFileId: chunk.source_file_id,
        sourceFileName: chunk.source_file_name,
        sourceFileUrl: chunk.source_file_url,
        chunkIndex: chunk.chunk_index,
        similarity: chunk.similarity,
        excerpt: chunk.content.slice(0, 260) + (chunk.content.length > 260 ? "..." : ""),
      }))
    : [];

  // 4. Build Conversational Style & Authenticity Engine prompt
  const { systemInstruction, contextBlock } = buildGroundedAgentPrompt(
    agent,
    retrievedChunks,
    hasSyncedMemory
  );

  // 5. Persist user message
  await supabase.from("chat_messages").insert({
    user_id: user.id,
    agent_id: agentId,
    role: "user",
    content: userMessage,
    citations: [],
    model_used: null,
  });

  // 6. Stream real LLM tokens over SSE
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      let fullReply = "";
      try {
        controller.enqueue(encoder.encode(sseEvent("citations", { citations })));

        for await (const delta of streamLlmResponse({
          provider: modelConn.provider,
          model: modelConn.model_name,
          apiKey: decryptedApiKey,
          baseUrl: modelConn.base_url,
          systemInstruction,
          ragContextBlock: contextBlock,
          history,
          userMessage,
        })) {
          fullReply += delta;
          controller.enqueue(encoder.encode(sseEvent("delta", { text: delta })));
        }

        const finalText =
          fullReply.trim() ||
          "I wasn't able to generate a response just now. Could you try asking again?";

        const { data: savedMsg } = await supabase
          .from("chat_messages")
          .insert({
            user_id: user.id,
            agent_id: agentId,
            role: "assistant",
            content: finalText,
            citations,
            model_used: `${modelConn.provider}:${modelConn.model_name}`,
          })
          .select("id, created_at")
          .single();

        controller.enqueue(
          encoder.encode(
            sseEvent("done", {
              id: savedMsg?.id ?? null,
              created_at: savedMsg?.created_at ?? new Date().toISOString(),
              model_used: `${modelConn.provider}:${modelConn.model_name}`,
              citations,
            })
          )
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Streaming generation failed.";
        controller.enqueue(encoder.encode(sseEvent("error", { error: msg })));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}

export async function DELETE(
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

  // Enforce suspended-user check before allowing chat or RAG queries
  const { data: profileRow } = await supabase
    .from("profiles")
    .select("status")
    .eq("id", user.id)
    .maybeSingle();

  if (profileRow?.status === "Suspended") {
    return NextResponse.json(
      { error: "Your account is currently suspended. Please contact the workspace administrator." },
      { status: 403 }
    );
  }

  const { error } = await supabase
    .from("chat_messages")
    .delete()
    .eq("agent_id", agentId)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
