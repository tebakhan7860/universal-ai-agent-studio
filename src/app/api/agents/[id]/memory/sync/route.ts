import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  extractDocumentsFromDriveItem,
  getAuthenticatedDriveClient,
} from "@/lib/google-drive";
import { chunkText } from "@/lib/chunker";
import { generateDocumentEmbeddings } from "@/lib/embeddings";
import { resolveEmbeddingConfig } from "@/lib/embedding-resolver";
import {
  replaceSourceChunks,
  type CustomDbRecord,
  type VectorChunkInsert,
} from "@/lib/vector-store";
import { logPlatformActivity } from "@/lib/audit";

export const maxDuration = 60;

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

  let requestedSourceId: string | undefined;
  try {
    const body = (await request.json().catch(() => ({}))) as { memory_source_id?: string };
    requestedSourceId = body.memory_source_id;
  } catch {
    requestedSourceId = undefined;
  }

  // Load agent with model connection and database connection
  const { data: agent, error: agentError } = await supabase
    .from("agents")
    .select(
      `
      id,
      name,
      model_connection:model_connections(provider, api_key_encrypted, embedding_provider, embedding_model, embedding_api_key_encrypted),
      database_connection:database_connections(id, db_type, connection_uri_encrypted, ssl_mode, vector_table_name)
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
    provider: string;
    api_key_encrypted: string;
    embedding_provider: "gemini" | "openai";
    embedding_model: string;
    embedding_api_key_encrypted: string | null;
  } | null;

  const customDb = (Array.isArray(agent.database_connection)
    ? agent.database_connection[0]
    : agent.database_connection) as CustomDbRecord | null;

  // Fetch sources to sync
  let query = supabase
    .from("memory_sources")
    .select("*")
    .eq("agent_id", agentId)
    .eq("user_id", user.id);

  if (requestedSourceId) {
    query = query.eq("id", requestedSourceId);
  }

  const { data: sources, error: srcErr } = await query;
  if (srcErr) {
    return NextResponse.json({ error: srcErr.message }, { status: 500 });
  }
  if (!sources || sources.length === 0) {
    return NextResponse.json(
      { error: "No Google Drive memory sources are connected to this agent yet." },
      { status: 400 }
    );
  }

  let embeddingConfig;
  try {
    embeddingConfig = await resolveEmbeddingConfig(supabase, user.id, modelConn);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Embedding configuration missing." },
      { status: 400 }
    );
  }

  let drive;
  try {
    const authDrive = await getAuthenticatedDriveClient(supabase, user.id);
    drive = authDrive.drive;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Google Drive authentication failed." },
      { status: 400 }
    );
  }

  const results: Array<{
    sourceId: string;
    name: string;
    status: "synced" | "error";
    fileCount: number;
    chunkCount: number;
    error?: string;
  }> = [];

  for (const source of sources) {
    await supabase
      .from("memory_sources")
      .update({ sync_status: "syncing", sync_error: null })
      .eq("id", source.id)
      .eq("user_id", user.id);

    try {
      const documents = await extractDocumentsFromDriveItem(drive, source.drive_item_id);

      const pendingChunks: Array<{
        sourceFileId: string;
        sourceFileName: string;
        sourceFileUrl: string | null;
        sourceMimeType: string;
        chunkIndex: number;
        content: string;
        tokenEstimate: number;
      }> = [];

      for (const doc of documents) {
        const chunks = chunkText(doc.text);
        for (const chunk of chunks) {
          pendingChunks.push({
            sourceFileId: doc.fileId,
            sourceFileName: doc.fileName,
            sourceFileUrl: doc.webViewLink,
            sourceMimeType: doc.mimeType,
            chunkIndex: chunk.chunkIndex,
            content: chunk.content,
            tokenEstimate: chunk.tokenEstimate,
          });
        }
      }

      if (pendingChunks.length === 0) {
        await replaceSourceChunks({
          supabase,
          customDb,
          userId: user.id,
          agentId,
          memorySourceId: source.id,
          chunks: [],
        });

        await supabase
          .from("memory_sources")
          .update({
            sync_status: "synced",
            sync_error: null,
            file_count: documents.length,
            chunk_count: 0,
            last_synced_at: new Date().toISOString(),
          })
          .eq("id", source.id)
          .eq("user_id", user.id);

        results.push({
          sourceId: source.id,
          name: source.drive_item_name,
          status: "synced",
          fileCount: documents.length,
          chunkCount: 0,
        });
        continue;
      }

      const embeddings = await generateDocumentEmbeddings(
        pendingChunks.map((c) => c.content),
        embeddingConfig,
        pendingChunks.map((c) => c.sourceFileName)
      );

      const vectorInserts: VectorChunkInsert[] = pendingChunks.map((c, idx) => ({
        user_id: user.id,
        agent_id: agentId,
        memory_source_id: source.id,
        source_file_id: c.sourceFileId,
        source_file_name: c.sourceFileName,
        source_file_url: c.sourceFileUrl,
        source_mime_type: c.sourceMimeType,
        chunk_index: c.chunkIndex,
        content: c.content,
        token_estimate: c.tokenEstimate,
        metadata: {
          drive_source_name: source.drive_item_name,
          embedding_model: embeddingConfig.model,
        },
        embedding: embeddings[idx],
      }));

      await replaceSourceChunks({
        supabase,
        customDb,
        userId: user.id,
        agentId,
        memorySourceId: source.id,
        chunks: vectorInserts,
      });

      await supabase
        .from("memory_sources")
        .update({
          sync_status: "synced",
          sync_error: null,
          file_count: documents.length,
          chunk_count: vectorInserts.length,
          last_synced_at: new Date().toISOString(),
        })
        .eq("id", source.id)
        .eq("user_id", user.id);

      results.push({
        sourceId: source.id,
        name: source.drive_item_name,
        status: "synced",
        fileCount: documents.length,
        chunkCount: vectorInserts.length,
      });
    } catch (err) {
      const errMessage = err instanceof Error ? err.message : "Sync failed.";
      await supabase
        .from("memory_sources")
        .update({
          sync_status: "error",
          sync_error: errMessage,
        })
        .eq("id", source.id)
        .eq("user_id", user.id);

      results.push({
        sourceId: source.id,
        name: source.drive_item_name,
        status: "error",
        fileCount: 0,
        chunkCount: 0,
        error: errMessage,
      });
    }
  }

  const { data: updatedSources } = await supabase
    .from("memory_sources")
    .select("*")
    .eq("agent_id", agentId)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const syncedOk = results.filter((r) => r.status === "synced");
  if (syncedOk.length > 0) {
    const totalChunks = syncedOk.reduce((sum, r) => sum + r.chunkCount, 0);
    await logPlatformActivity(supabase, {
      userId: user.id,
      userEmail: user.email,
      eventType: "drive_synced",
      summary: `Synced ${syncedOk.length} Drive source(s) (${totalChunks} chunks) for "${agent.name}"`,
      metadata: { agent_id: agentId, sources_synced: syncedOk.length, total_chunks: totalChunks },
    });
  }

  return NextResponse.json({ results, sources: updatedSources ?? [] });
}
