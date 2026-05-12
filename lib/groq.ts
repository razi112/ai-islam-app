import { GROQ_API_KEY, GROQ_BASE_URL, AI_MODEL, ISLAMIC_SYSTEM_PROMPT } from '../constants';
import { ChatMessage } from '../types';

export interface StreamChunk {
  content: string;
  done: boolean;
}

// Groq API headers
const BASE_HEADERS = {
  'Content-Type': 'application/json',
  Authorization: `Bearer ${GROQ_API_KEY}`,
};

function parseError(status: number, errorText: string): string {
  let errorMsg = `Groq API error (${status})`;
  try {
    const j = JSON.parse(errorText);
    errorMsg = j.error?.message ?? j.message ?? errorMsg;
  } catch {
    errorMsg = errorText || errorMsg;
  }
  if (status === 429) return 'Rate limit exceeded. Please wait a moment and try again.';
  if (status === 401) return 'Invalid Groq API key. Please check your key in .env';
  if (status === 400) return `Bad request: ${errorMsg}`;
  if (status === 503) return 'Groq service temporarily unavailable. Please try again.';
  return errorMsg;
}

/**
 * Fetch full response from Groq, then reveal it in fast word-sized batches.
 *
 * React Native fetch has no ReadableStream support, so true SSE is impossible.
 * Instead we batch the text into ~8-word chunks and yield them with a 1ms
 * yield (just enough to let React re-render between batches), giving a fast
 * "appearing text" effect without the sluggishness of char-by-char typing.
 */
export async function streamChatCompletion(
  messages: ChatMessage[],
  onChunk: (chunk: StreamChunk) => void,
  signal?: AbortSignal,
): Promise<void> {
  const payload = {
    model: AI_MODEL,
    stream: false,
    messages: [
      { role: 'system', content: ISLAMIC_SYSTEM_PROMPT },
      ...messages.map((m) => ({ role: m.role, content: m.content })),
    ],
    max_tokens: 2048,
    temperature: 0.7,
  };

  const response = await fetch(`${GROQ_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: BASE_HEADERS,
    body: JSON.stringify(payload),
    signal,
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(parseError(response.status, error));
  }

  const data = await response.json();
  const fullText: string = data.choices?.[0]?.message?.content ?? '';

  if (!fullText) {
    onChunk({ content: '', done: true });
    return;
  }

  // Split into word-level tokens (preserving spaces/newlines)
  // Batch every 10 words per frame — at 120Hz each frame is ~8ms,
  // so this renders the full response in smooth, fast bursts
  const tokens = fullText.match(/\S+\s*/g) ?? [fullText];
  const WORDS_PER_BATCH = 10;

  for (let i = 0; i < tokens.length; i += WORDS_PER_BATCH) {
    if (signal?.aborted) break;
    const batch = tokens.slice(i, i + WORDS_PER_BATCH).join('');
    onChunk({ content: batch, done: false });
    // Yield one frame to React's render loop (aligns with 120Hz = ~8ms)
    await new Promise<void>((resolve) => setTimeout(resolve, 8));
  }

  onChunk({ content: '', done: true });
}

/**
 * Non-streaming single completion — used for one-off calls.
 */
export async function chatCompletion(messages: ChatMessage[]): Promise<string> {
  const payload = {
    model: AI_MODEL,
    stream: false,
    messages: [
      { role: 'system', content: ISLAMIC_SYSTEM_PROMPT },
      ...messages.map((m) => ({ role: m.role, content: m.content })),
    ],
    max_tokens: 2048,
    temperature: 0.7,
  };

  const response = await fetch(`${GROQ_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: BASE_HEADERS,
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(parseError(response.status, error));
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content ?? '';
}
