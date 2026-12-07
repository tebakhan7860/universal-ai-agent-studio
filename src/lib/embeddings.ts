import { GoogleGenAI } from "@google/genai";
import type { EmbeddingProvider } from "./types";

export const EMBEDDING_DIMENSION = 768;

export interface EmbeddingConfig {
  provider: EmbeddingProvider;
  model: string;
  apiKey: string;
}

function l2Normalize(vec: number[]): number[] {
  let norm = 0;
  for (let i = 0; i < vec.length; i++) {
    norm += vec[i] * vec[i];
  }
  const denom = Math.sqrt(norm);
  if (!denom || denom === 0) return vec;
  return vec.map((v) => v / denom);
}

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function embedWithGemini(
  texts: string[],
  apiKey: string,
  model: string,
  taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY",
  titles?: string[]
): Promise<number[][]> {
  const ai = new GoogleGenAI({ apiKey });
  const results: number[][] = [];
  const isEmbedding2 = model.includes("gemini-embedding-2");

  // Embed individually with gentle retry/backoff so Free Tier rate limits are handled smoothly
  for (let i = 0; i < texts.length; i++) {
    const rawText = texts[i];
    const title = titles?.[i] ?? "none";

    // Follow official Gemini Embedding 2 asymmetric task formatting when using gemini-embedding-2
    const contentText = isEmbedding2
      ? taskType === "RETRIEVAL_QUERY"
        ? `task: question answering | query: ${rawText}`
        : `title: ${title} | text: ${rawText}`
      : rawText;

    let attempt = 0;
    let vector: number[] | null = null;

    while (attempt < 3 && !vector) {
      try {
        const response = await ai.models.embedContent({
          model,
          contents: contentText,
          config: isEmbedding2
            ? { outputDimensionality: EMBEDDING_DIMENSION }
            : {
                outputDimensionality: EMBEDDING_DIMENSION,
                taskType,
              },
        });

        const values = response.embeddings?.[0]?.values;
        if (!values || values.length === 0) {
          throw new Error("Empty embedding returned by Gemini API.");
        }
        vector = l2Normalize(values.slice(0, EMBEDDING_DIMENSION));
      } catch (err) {
        attempt++;
        const msg = err instanceof Error ? err.message : String(err);
        const isRateLimit = msg.includes("429") || msg.toLowerCase().includes("quota") || msg.toLowerCase().includes("rate");
        if (attempt >= 3) {
          throw new Error(`Gemini embedding failed (${model}): ${msg}`);
        }
        await sleep(isRateLimit ? 1500 * attempt : 500 * attempt);
      }
    }

    if (vector) {
      results.push(vector);
    }
  }

  return results;
}

async function embedWithOpenAI(
  texts: string[],
  apiKey: string,
  model: string
): Promise<number[][]> {
  const batchSize = 32;
  const allVectors: number[][] = [];

  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);
    const res = await fetch("https://api.openai.com/v1/embeddings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: model || "text-embedding-3-small",
        input: batch,
        dimensions: EMBEDDING_DIMENSION,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`OpenAI embedding failed (${res.status}): ${errText}`);
    }

    const payload = (await res.json()) as {
      data: Array<{ embedding: number[]; index: number }>;
    };

    const sorted = payload.data.sort((a, b) => a.index - b.index);
    for (const item of sorted) {
      allVectors.push(l2Normalize(item.embedding.slice(0, EMBEDDING_DIMENSION)));
    }
  }

  return allVectors;
}

export async function generateDocumentEmbeddings(
  texts: string[],
  config: EmbeddingConfig,
  titles?: string[]
): Promise<number[][]> {
  if (texts.length === 0) return [];
  if (config.provider === "openai") {
    return embedWithOpenAI(texts, config.apiKey, config.model);
  }
  return embedWithGemini(
    texts,
    config.apiKey,
    config.model || "gemini-embedding-001",
    "RETRIEVAL_DOCUMENT",
    titles
  );
}

export async function generateQueryEmbedding(
  query: string,
  config: EmbeddingConfig
): Promise<number[]> {
  if (config.provider === "openai") {
    const [vec] = await embedWithOpenAI([query], config.apiKey, config.model);
    return vec;
  }
  const [vec] = await embedWithGemini(
    [query],
    config.apiKey,
    config.model || "gemini-embedding-001",
    "RETRIEVAL_QUERY"
  );
  return vec;
}

export function toPgVectorLiteral(vec: number[]): string {
  return `[${vec.map((n) => (Number.isFinite(n) ? Number(n.toFixed(6)) : 0)).join(",")}]`;
}
