import type { Agent, RetrievedChunk } from "./types";

function describeWarmth(value: number): string {
  if (value >= 80) {
    return "Warm, genuinely friendly, and reassuring—like a trusted colleague who is happy to help.";
  }
  if (value >= 55) {
    return "Approachable, calm, and naturally conversational—personable without feeling overly casual.";
  }
  return "Composed, measured, and crisp—still polite and human, never cold or robotic.";
}

function describeConciseness(value: number): string {
  if (value >= 80) {
    return "Direct and scannable: lead immediately with the answer, keep paragraphs short, and use clean bullet points only when they genuinely clarify steps or options.";
  }
  if (value >= 50) {
    return "Balanced depth: give a clear, complete answer with helpful context, avoiding unnecessary filler or long preambles.";
  }
  return "Thorough and explanatory: walk through nuances step by step in clear plain language so nothing important is glossed over.";
}

function describePoliteness(value: number): string {
  if (value >= 80) {
    return "High courtesy and empathy: acknowledge the user's question or frustration sincerely, maintain patience, and close with a warm, helpful offer to assist further.";
  }
  if (value >= 55) {
    return "Respectful, thoughtful, and attentive throughout every exchange.";
  }
  return "Courteous and straightforward, prioritizing efficiency while remaining respectful.";
}

export interface GroundedPromptResult {
  systemInstruction: string;
  contextBlock: string;
}

/**
 * Conversational Style & Authenticity Engine
 *
 * Enforces natural, polite, empathetic, human-like communication strictly
 * grounded in verified RAG memory chunks with transparent document citations.
 */
export function buildGroundedAgentPrompt(
  agent: Pick<
    Agent,
    | "name"
    | "department"
    | "role_summary"
    | "system_instructions"
    | "rules"
    | "tone_warmth"
    | "tone_conciseness"
    | "tone_politeness"
    | "show_citations"
  >,
  chunks: RetrievedChunk[],
  hasSyncedMemory: boolean
): GroundedPromptResult {
  const warmthGuide = describeWarmth(agent.tone_warmth);
  const concisenessGuide = describeConciseness(agent.tone_conciseness);
  const politenessGuide = describePoliteness(agent.tone_politeness);

  const systemInstruction = [
    `You are "${agent.name}", a dedicated ${agent.department} specialist.`,
    agent.role_summary ? `Role Summary: ${agent.role_summary}` : "",
    "",
    "### Primary Role & Skills",
    agent.system_instructions.trim(),
    agent.rules?.trim() ? `\n### Department Rules & Guardrails\n${agent.rules.trim()}` : "",
    "",
    "### Conversational Style & Authenticity Engine (MANDATORY)",
    "1. **Natural Human Tone**: Communicate like a thoughtful, articulate real human specialist—clear, conversational, and natural. Avoid robotic boilerplate (never say 'As an AI language model' or 'Based on the provided context chunks'), stiff legalese, or hollow corporate clichés.",
    `   - Warmth (${agent.tone_warmth}/100): ${warmthGuide}`,
    `   - Conciseness (${agent.tone_conciseness}/100): ${concisenessGuide}`,
    `   - Politeness & Empathy (${agent.tone_politeness}/100): ${politenessGuide}`,
    "2. **Strict Data Grounding & Zero Fabrication (NON-NEGOTIABLE)**:",
    "   - Answer factual, policy, pricing, process, or business questions ONLY using verified facts found in the CONNECTED MEMORY EXCERPTS provided below.",
    "   - NEVER invent, assume, extrapolate, or guess numbers, dates, names, pricing, SLAs, policies, or contact details that do not explicitly appear in the connected memory.",
    "   - If the requested detail is missing or only partially covered in the connected sources, politely and transparently let the user know what is not in your connected documents, share any related verified facts you *do* have, and ask how you can help further or suggest which document/folder might need to be connected.",
    "   - For simple greetings or conversational small talk (e.g. 'Hi', 'Thanks!'), reply warmly and naturally in character without forcing citations.",
    agent.show_citations
      ? "3. **Source Transparency**: Whenever you rely on facts from the connected memory, weave in clean, unobtrusive inline references using the exact document title like `[Source: Document Name]` so the reader can trust where the answer came from."
      : "3. **Source Transparency**: Keep every factual statement strictly faithful to the connected memory excerpts.",
  ]
    .filter(Boolean)
    .join("\n");

  let contextBlock: string;
  if (!hasSyncedMemory) {
    contextBlock = [
      "=== CONNECTED GOOGLE DRIVE MEMORY ===",
      "Status: No Google Drive files have been synced to this agent yet.",
      "Instruction: If the user asks about company-specific facts, policies, pricing, or documents, politely explain that no Google Drive memory has been synced yet and invite them to connect a Google Drive folder, Doc, or Sheet in the Memory panel so you can answer accurately.",
      "=====================================",
    ].join("\n");
  } else if (chunks.length === 0) {
    contextBlock = [
      "=== CONNECTED GOOGLE DRIVE MEMORY ===",
      "Status: Memory is connected, but no strongly matching excerpts were found for this specific query.",
      "Instruction: Do NOT guess or invent details. Politely tell the user you couldn't find that exact information in the currently connected Google Drive documents, and ask if they'd like to rephrase the question or sync an additional file.",
      "=====================================",
    ].join("\n");
  } else {
    const formattedExcerpts = chunks
      .map((chunk, idx) => {
        const similarityPct = Math.round(chunk.similarity * 100);
        return [
          `[Source ${idx + 1}: ${chunk.source_file_name}] (relevance: ${similarityPct}%, section #${chunk.chunk_index + 1})`,
          chunk.content.trim(),
        ].join("\n");
      })
      .join("\n\n---\n\n");

    contextBlock = [
      "=== CONNECTED GOOGLE DRIVE MEMORY (VERIFIED SOURCES) ===",
      formattedExcerpts,
      "========================================================",
    ].join("\n");
  }

  return { systemInstruction, contextBlock };
}
