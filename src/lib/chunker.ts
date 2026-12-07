export interface TextChunk {
  chunkIndex: number;
  content: string;
  tokenEstimate: number;
}

const DEFAULT_MAX_CHARS = 1000;
const DEFAULT_OVERLAP_CHARS = 160;

/**
 * Splits extracted document text into overlapping, semantically coherent chunks
 * preferring paragraph boundaries, then newlines, then sentence boundaries.
 */
export function chunkText(
  rawText: string,
  maxChars = DEFAULT_MAX_CHARS,
  overlapChars = DEFAULT_OVERLAP_CHARS
): TextChunk[] {
  const cleaned = rawText
    .replace(/\r\n/g, "\n")
    .replace(/\u0000/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (!cleaned) return [];

  if (cleaned.length <= maxChars) {
    return [
      {
        chunkIndex: 0,
        content: cleaned,
        tokenEstimate: Math.ceil(cleaned.length / 4),
      },
    ];
  }

  const chunks: TextChunk[] = [];
  let start = 0;

  while (start < cleaned.length) {
    let end = Math.min(start + maxChars, cleaned.length);

    if (end < cleaned.length) {
      const windowSlice = cleaned.slice(start, end);
      // Prefer splitting on double newline, single newline, or sentence end
      const breakCandidates = [
        windowSlice.lastIndexOf("\n\n"),
        windowSlice.lastIndexOf("\n"),
        windowSlice.lastIndexOf(". "),
        windowSlice.lastIndexOf("? "),
        windowSlice.lastIndexOf("! "),
        windowSlice.lastIndexOf(" "),
      ];

      const minBreakPos = Math.floor(maxChars * 0.45);
      for (const pos of breakCandidates) {
        if (pos >= minBreakPos) {
          end = start + pos + 1;
          break;
        }
      }
    }

    const slice = cleaned.slice(start, end).trim();
    if (slice.length > 0) {
      chunks.push({
        chunkIndex: chunks.length,
        content: slice,
        tokenEstimate: Math.ceil(slice.length / 4),
      });
    }

    if (end >= cleaned.length) break;

    const nextStart = Math.max(end - overlapChars, start + 1);
    start = nextStart;
  }

  return chunks;
}
