import type { SupabaseClient } from "@supabase/supabase-js";
import { decryptSecret } from "./crypto";
import type { EmbeddingConfig } from "./embeddings";

interface ModelConnRow {
  provider: string;
  api_key_encrypted: string;
  embedding_provider: "gemini" | "openai";
  embedding_model: string;
  embedding_api_key_encrypted: string | null;
}

/**
 * Resolves the active embedding API key + provider for RAG indexing and query retrieval.
 * Priority:
 * 1. Explicit embedding_api_key_encrypted on the agent's model connection
 * 2. Agent's own Gemini or OpenAI API key if it matches embedding_provider
 * 3. Any saved Gemini model connection belonging to the same user
 * 4. Optional server GEMINI_EMBEDDING_FALLBACK_KEY (free tier)
 */
export async function resolveEmbeddingConfig(
  supabase: SupabaseClient,
  userId: string,
  modelConn: ModelConnRow | null
): Promise<EmbeddingConfig> {
  if (modelConn) {
    if (modelConn.embedding_api_key_encrypted) {
      return {
        provider: modelConn.embedding_provider || "gemini",
        model:
          modelConn.embedding_model ||
          (modelConn.embedding_provider === "openai"
            ? "text-embedding-3-small"
            : "gemini-embedding-001"),
        apiKey: decryptSecret(modelConn.embedding_api_key_encrypted),
      };
    }

    if (modelConn.provider === "gemini") {
      return {
        provider: "gemini",
        model: modelConn.embedding_model || "gemini-embedding-001",
        apiKey: decryptSecret(modelConn.api_key_encrypted),
      };
    }

    if (modelConn.provider === "openai" && modelConn.embedding_provider === "openai") {
      return {
        provider: "openai",
        model: modelConn.embedding_model || "text-embedding-3-small",
        apiKey: decryptSecret(modelConn.api_key_encrypted),
      };
    }
  }

  // Fallback: check if the user already saved a Gemini connection in their account
  const { data: userGeminiConn } = await supabase
    .from("model_connections")
    .select("api_key_encrypted, embedding_model")
    .eq("user_id", userId)
    .eq("provider", "gemini")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (userGeminiConn?.api_key_encrypted) {
    return {
      provider: "gemini",
      model: userGeminiConn.embedding_model || "gemini-embedding-001",
      apiKey: decryptSecret(userGeminiConn.api_key_encrypted),
    };
  }

  const fallbackKey = process.env.GEMINI_EMBEDDING_FALLBACK_KEY?.trim();
  if (fallbackKey) {
    return {
      provider: "gemini",
      model: "gemini-embedding-001",
      apiKey: fallbackKey,
    };
  }

  throw new Error(
    "An embedding API key is required for Google Drive RAG vectorization. Connect a free Google Gemini API key (or add an Embedding API Key in your model connection)."
  );
}
