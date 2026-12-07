import { GoogleGenAI } from "@google/genai";
import type { ModelProvider } from "./types";

export interface ProviderPreset {
  id: ModelProvider;
  label: string;
  badge: string;
  freeTierNote: string;
  defaultBaseUrl: string | null;
  models: Array<{ id: string; label: string; note: string }>;
}

export const PROVIDER_PRESETS: ProviderPreset[] = [
  {
    id: "gemini",
    label: "Google Gemini",
    badge: "Free Tier Ready",
    freeTierNote: "Free API key at aistudio.google.com — also powers RAG embeddings natively.",
    defaultBaseUrl: null,
    models: [
      { id: "gemini-4-hydrogen", label: "Gemini 4 Hydrogen", note: "Fast, balanced default" },
      { id: "gemini-4-argon", label: "Gemini 4 Argon", note: "Efficient frontier reasoning" },
      { id: "gemini-4-neon", label: "Gemini 4 Neon", note: "Frontier intelligence" },
      { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash-Lite", note: "Ultra-fast high throughput" },
      { id: "gemma-4-31b-it", label: "Gemma 4 31B IT", note: "Open-weight dense model" },
    ],
  },
  {
    id: "groq",
    label: "Groq Cloud",
    badge: "Free Tier Ready",
    freeTierNote: "Ultra-low-latency free tier at console.groq.com.",
    defaultBaseUrl: "https://api.groq.com/openai/v1",
    models: [
      { id: "llama-3.3-70b-versatile", label: "Llama 3.3 70B Versatile", note: "Warm & articulate" },
      { id: "llama-3.1-8b-instant", label: "Llama 3.1 8B Instant", note: "Fastest free tier" },
      { id: "qwen/qwen3-32b", label: "Qwen 3 32B", note: "Strong structured reasoning" },
    ],
  },
  {
    id: "openai",
    label: "OpenAI",
    badge: "BYOK",
    freeTierNote: "Use your own OpenAI API key for chat and optional text-embedding-3-small.",
    defaultBaseUrl: "https://api.openai.com/v1",
    models: [
      { id: "gpt-4o-mini", label: "GPT-4o mini", note: "Fast & cost-efficient" },
      { id: "gpt-4.1-mini", label: "GPT-4.1 mini", note: "Strong instruction following" },
      { id: "gpt-4o", label: "GPT-4o", note: "Flagship conversational model" },
    ],
  },
  {
    id: "openai_compatible",
    label: "OpenAI-Compatible Endpoint",
    badge: "Universal BYOM",
    freeTierNote: "Connect OpenRouter, Together, Mistral, HuggingFace, or self-hosted Ollama.",
    defaultBaseUrl: "https://openrouter.ai/api/v1",
    models: [
      { id: "meta-llama/llama-3.3-70b-instruct:free", label: "OpenRouter Llama 3.3 70B (Free)", note: "Free route" },
      { id: "google/gemma-3-27b-it:free", label: "OpenRouter Gemma 3 27B (Free)", note: "Free route" },
    ],
  },
];

export interface LlmMessage {
  role: "user" | "assistant";
  content: string;
}

export interface StreamChatParams {
  provider: ModelProvider;
  model: string;
  apiKey: string;
  baseUrl?: string | null;
  systemInstruction: string;
  ragContextBlock: string;
  history: LlmMessage[];
  userMessage: string;
}

/**
 * Streams response text chunks from the user's configured BYOM provider.
 * Uses the official @google/genai Interactions API for Google Gemini and
 * standard SSE chat completions for Groq, OpenAI, and OpenAI-compatible APIs.
 */
export async function* streamLlmResponse(params: StreamChatParams): AsyncGenerator<string> {
  const {
    provider,
    model,
    apiKey,
    baseUrl,
    systemInstruction,
    ragContextBlock,
    history,
    userMessage,
  } = params;

  const fullSystemPrompt = `${systemInstruction}\n\n${ragContextBlock}`;

  if (provider === "gemini") {
    const ai = new GoogleGenAI({ apiKey });

    // Format recent conversation history + current user message cleanly for Interactions API
    const recentHistory = history.slice(-10);
    const inputPrompt =
      recentHistory.length > 0
        ? [
            "Recent conversation for context:",
            ...recentHistory.map(
              (m) => `${m.role === "user" ? "User" : "Specialist"}: ${m.content}`
            ),
            "",
            `Current User Message: ${userMessage}`,
          ].join("\n")
        : userMessage;

    const stream = await ai.interactions.create({
      model: model || "gemini-4-hydrogen",
      system_instruction: fullSystemPrompt,
      input: inputPrompt,
      stream: true,
      store: false,
    });

    for await (const event of stream) {
      if (event.event_type === "step.delta" && event.delta?.type === "text" && event.delta.text) {
        yield event.delta.text;
      }
    }
    return;
  }

  // Groq, OpenAI, or Custom OpenAI-Compatible Endpoint
  const resolvedBaseUrl = (
    baseUrl ||
    (provider === "groq"
      ? "https://api.groq.com/openai/v1"
      : "https://api.openai.com/v1")
  ).replace(/\/+$/, "");

  const messages = [
    { role: "system", content: fullSystemPrompt },
    ...history.slice(-10).map((m) => ({ role: m.role, content: m.content })),
    { role: "user", content: userMessage },
  ];

  const response = await fetch(`${resolvedBaseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      stream: true,
      temperature: 0.35,
    }),
  });

  if (!response.ok || !response.body) {
    const errText = await response.text().catch(() => "Unknown provider error");
    throw new Error(`Model provider error (${response.status}): ${errText}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const dataStr = trimmed.slice(5).trim();
      if (dataStr === "[DONE]") return;
      try {
        const parsed = JSON.parse(dataStr) as {
          choices?: Array<{ delta?: { content?: string } }>;
        };
        const delta = parsed.choices?.[0]?.delta?.content;
        if (delta) {
          yield delta;
        }
      } catch {
        // Ignore keepalive or partial SSE JSON frames
      }
    }
  }
}

/**
 * Live credential check for BYOM API keys before saving.
 */
export async function testModelConnection(params: {
  provider: ModelProvider;
  model: string;
  apiKey: string;
  baseUrl?: string | null;
}): Promise<{ ok: true; replyPreview: string }> {
  const { provider, model, apiKey, baseUrl } = params;

  if (provider === "gemini") {
    const ai = new GoogleGenAI({ apiKey });
    const interaction = await ai.interactions.create({
      model: model || "gemini-4-hydrogen",
      input: "Reply with exactly: Connection verified.",
      store: false,
      generation_config: { max_output_tokens: 32 },
    });
    return { ok: true, replyPreview: interaction.output_text || "Connection verified." };
  }

  const resolvedBaseUrl = (
    baseUrl ||
    (provider === "groq" ? "https://api.groq.com/openai/v1" : "https://api.openai.com/v1")
  ).replace(/\/+$/, "");

  const response = await fetch(`${resolvedBaseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: "Reply with exactly: Connection verified." }],
      max_tokens: 32,
      temperature: 0,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "Failed to reach provider");
    throw new Error(`Provider returned ${response.status}: ${errText}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  return {
    ok: true,
    replyPreview: data.choices?.[0]?.message?.content?.trim() || "Connection verified.",
  };
}
