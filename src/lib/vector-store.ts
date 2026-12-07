import { Pool } from "pg";
import type { SupabaseClient } from "@supabase/supabase-js";
import { decryptSecret } from "./crypto";
import { EMBEDDING_DIMENSION, toPgVectorLiteral } from "./embeddings";
import type { RetrievedChunk } from "./types";

export interface VectorChunkInsert {
  user_id: string;
  agent_id: string;
  memory_source_id: string;
  source_file_id: string;
  source_file_name: string;
  source_file_url: string | null;
  source_mime_type: string | null;
  chunk_index: number;
  content: string;
  token_estimate: number;
  metadata: Record<string, unknown>;
  embedding: number[];
}

export interface CustomDbRecord {
  id: string;
  db_type: "supabase_default" | "custom_postgres";
  connection_uri_encrypted: string | null;
  ssl_mode: string;
  vector_table_name: string;
}

function sanitizeTableName(name: string | null | undefined): string {
  const clean = (name || "memory_chunks").trim();
  if (!/^[a-zA-Z_][a-zA-Z0-9_]{0,62}$/.test(clean)) {
    throw new Error("Invalid vector table name. Use alphanumeric characters and underscores only.");
  }
  return clean;
}

function createCustomPgPool(connectionUri: string, sslMode: string): Pool {
  return new Pool({
    connectionString: connectionUri,
    ssl: sslMode === "disable" ? false : { rejectUnauthorized: false },
    max: 3,
    connectionTimeoutMillis: 10000,
    idleTimeoutMillis: 15000,
  });
}

/**
 * Verifies a user's custom BYOD PostgreSQL connection URI and ensures pgvector + table exist.
 */
export async function verifyAndBootstrapCustomPostgres(
  connectionUri: string,
  sslMode = "require",
  tableName = "memory_chunks"
): Promise<{ ok: true; pgvectorVersion: string }> {
  const safeTable = sanitizeTableName(tableName);
  const pool = createCustomPgPool(connectionUri, sslMode);
  try {
    await pool.query("CREATE EXTENSION IF NOT EXISTS vector;");
    const extRes = await pool.query(
      "SELECT extversion FROM pg_extension WHERE extname = 'vector' LIMIT 1;"
    );
    const pgvectorVersion = (extRes.rows[0]?.extversion as string) || "enabled";

    await pool.query(`
      CREATE TABLE IF NOT EXISTS "${safeTable}" (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid NOT NULL,
        agent_id uuid NOT NULL,
        memory_source_id uuid NOT NULL,
        source_file_id text NOT NULL,
        source_file_name text NOT NULL,
        source_file_url text,
        source_mime_type text,
        chunk_index integer NOT NULL,
        content text NOT NULL,
        token_estimate integer,
        metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
        embedding vector(${EMBEDDING_DIMENSION}) NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      );
    `);

    await pool.query(`
      CREATE INDEX IF NOT EXISTS "idx_${safeTable}_agent_id"
      ON "${safeTable}" (agent_id);
    `);

    return { ok: true, pgvectorVersion };
  } finally {
    await pool.end();
  }
}

export async function replaceSourceChunks(params: {
  supabase: SupabaseClient;
  customDb?: CustomDbRecord | null;
  userId: string;
  agentId: string;
  memorySourceId: string;
  chunks: VectorChunkInsert[];
}): Promise<void> {
  const { supabase, customDb, userId, agentId, memorySourceId, chunks } = params;

  if (customDb && customDb.db_type === "custom_postgres" && customDb.connection_uri_encrypted) {
    const uri = decryptSecret(customDb.connection_uri_encrypted);
    const safeTable = sanitizeTableName(customDb.vector_table_name);
    await verifyAndBootstrapCustomPostgres(uri, customDb.ssl_mode, safeTable);

    const pool = createCustomPgPool(uri, customDb.ssl_mode);
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(
        `DELETE FROM "${safeTable}" WHERE memory_source_id = $1 AND user_id = $2 AND agent_id = $3`,
        [memorySourceId, userId, agentId]
      );

      for (const chunk of chunks) {
        await client.query(
          `INSERT INTO "${safeTable}" (
            user_id, agent_id, memory_source_id, source_file_id, source_file_name,
            source_file_url, source_mime_type, chunk_index, content, token_estimate,
            metadata, embedding
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::vector)`,
          [
            chunk.user_id,
            chunk.agent_id,
            chunk.memory_source_id,
            chunk.source_file_id,
            chunk.source_file_name,
            chunk.source_file_url,
            chunk.source_mime_type,
            chunk.chunk_index,
            chunk.content,
            chunk.token_estimate,
            JSON.stringify(chunk.metadata),
            toPgVectorLiteral(chunk.embedding),
          ]
        );
      }

      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
      await pool.end();
    }
    return;
  }

  // Default: Supabase Free Tier pgvector (RLS enforced via authenticated user client)
  const { error: delError } = await supabase
    .from("memory_chunks")
    .delete()
    .eq("memory_source_id", memorySourceId)
    .eq("agent_id", agentId)
    .eq("user_id", userId);

  if (delError) {
    throw new Error(`Failed to clear previous memory chunks: ${delError.message}`);
  }

  if (chunks.length === 0) return;

  const batchSize = 40;
  for (let i = 0; i < chunks.length; i += batchSize) {
    const batch = chunks.slice(i, i + batchSize).map((c) => ({
      user_id: c.user_id,
      agent_id: c.agent_id,
      memory_source_id: c.memory_source_id,
      source_file_id: c.source_file_id,
      source_file_name: c.source_file_name,
      source_file_url: c.source_file_url,
      source_mime_type: c.source_mime_type,
      chunk_index: c.chunk_index,
      content: c.content,
      token_estimate: c.token_estimate,
      metadata: c.metadata,
      embedding: toPgVectorLiteral(c.embedding),
    }));

    const { error: insertError } = await supabase.from("memory_chunks").insert(batch);
    if (insertError) {
      throw new Error(`Failed to store memory chunks in Supabase pgvector: ${insertError.message}`);
    }
  }
}

export async function deleteSourceChunks(params: {
  supabase: SupabaseClient;
  customDb?: CustomDbRecord | null;
  userId: string;
  agentId: string;
  memorySourceId: string;
}): Promise<void> {
  const { supabase, customDb, userId, agentId, memorySourceId } = params;

  if (customDb && customDb.db_type === "custom_postgres" && customDb.connection_uri_encrypted) {
    const uri = decryptSecret(customDb.connection_uri_encrypted);
    const safeTable = sanitizeTableName(customDb.vector_table_name);
    const pool = createCustomPgPool(uri, customDb.ssl_mode);
    try {
      await pool.query(
        `DELETE FROM "${safeTable}" WHERE memory_source_id = $1 AND user_id = $2 AND agent_id = $3`,
        [memorySourceId, userId, agentId]
      );
    } finally {
      await pool.end();
    }
    return;
  }

  await supabase
    .from("memory_chunks")
    .delete()
    .eq("memory_source_id", memorySourceId)
    .eq("agent_id", agentId)
    .eq("user_id", userId);
}

export async function searchMemoryChunks(params: {
  supabase: SupabaseClient;
  customDb?: CustomDbRecord | null;
  userId: string;
  agentId: string;
  queryEmbedding: number[];
  matchThreshold?: number;
  matchCount?: number;
}): Promise<RetrievedChunk[]> {
  const {
    supabase,
    customDb,
    userId,
    agentId,
    queryEmbedding,
    matchThreshold = 0.28,
    matchCount = 6,
  } = params;

  const vectorLiteral = toPgVectorLiteral(queryEmbedding);

  if (customDb && customDb.db_type === "custom_postgres" && customDb.connection_uri_encrypted) {
    const uri = decryptSecret(customDb.connection_uri_encrypted);
    const safeTable = sanitizeTableName(customDb.vector_table_name);
    const pool = createCustomPgPool(uri, customDb.ssl_mode);
    try {
      const res = await pool.query(
        `SELECT
          id,
          memory_source_id,
          source_file_id,
          source_file_name,
          source_file_url,
          chunk_index,
          content,
          metadata,
          1 - (embedding <=> $1::vector) AS similarity
        FROM "${safeTable}"
        WHERE agent_id = $2
          AND user_id = $3
          AND 1 - (embedding <=> $1::vector) >= $4
        ORDER BY embedding <=> $1::vector
        LIMIT $5`,
        [vectorLiteral, agentId, userId, matchThreshold, matchCount]
      );

      return res.rows.map((row) => ({
        id: String(row.id),
        memory_source_id: String(row.memory_source_id),
        source_file_id: String(row.source_file_id),
        source_file_name: String(row.source_file_name),
        source_file_url: row.source_file_url ? String(row.source_file_url) : null,
        chunk_index: Number(row.chunk_index),
        content: String(row.content),
        metadata: (row.metadata as Record<string, unknown>) || {},
        similarity: Number(row.similarity),
      }));
    } finally {
      await pool.end();
    }
  }

  const { data, error } = await supabase.rpc("match_memory_chunks", {
    p_agent_id: agentId,
    p_query_embedding: vectorLiteral,
    p_match_threshold: matchThreshold,
    p_match_count: matchCount,
  });

  if (error) {
    throw new Error(`Vector search failed: ${error.message}`);
  }

  return ((data as RetrievedChunk[]) || []).map((row) => ({
    ...row,
    similarity: Number(row.similarity),
  }));
}
