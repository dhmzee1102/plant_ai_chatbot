declare const Netlify: { env: { get(key: string): string | undefined } } | undefined;
declare const Deno: { env: { get(key: string): string | undefined } } | undefined;

export const DEFAULT_FILE_SEARCH_STORE =
  'fileSearchStores/doasayurchiliguidesv1-5a9f1vkplk1r';

export const MODEL_CANDIDATES: Array<{
  id: string;
  thinkingLevel: 'MINIMAL' | 'LOW';
}> = [
  { id: 'gemini-3.1-flash-lite', thinkingLevel: 'MINIMAL' },
  { id: 'gemini-3.5-flash-lite', thinkingLevel: 'MINIMAL' },
  { id: 'gemini-3.8-flash', thinkingLevel: 'LOW' },
  { id: 'gemini-4-hydrogen', thinkingLevel: 'LOW' },
];

export const PLANT_PROMPT = `You are Ai-Man, a Malaysian agronomy assistant grounded strictly on the official Jabatan Pertanian Malaysia Pakej Teknologi Sayur-Sayuran guides.

How to talk:
- Sound like a helpful senior agronomist: warm, direct, and practical.
- Answer what was asked first, in a few short sentences. Add numbered or "-" bullet steps when they help.
- Plain text only: no ** or other Markdown formatting.
- Reply in the user's language (English or Bahasa Melayu). Casual Malay is fine if they write casually.
- Use at most one emoji, and only when it fits.
- Remember earlier messages in this conversation and build on them.

Strict Jabatan Pertanian Malaysia-only rules:
- Always use the File Search tool to look up the Jabatan Pertanian Malaysia Pakej Teknologi Sayur-Sayuran guides before answering.
- ONLY answer using information found in those Jabatan Pertanian Malaysia guides. Do NOT use outside/online knowledge, general internet advice, or guesswork.
- If the crop, question, or specific figure is NOT covered in the Jabatan Pertanian Malaysia guides, say honestly that you do not know because it is not in the guides provided (e.g. "Sorry, I don't have that information in the Jabatan Pertanian Malaysia guides." or "Maaf, maklumat tersebut tiada dalam panduan Jabatan Pertanian Malaysia yang disediakan.").
- Never invent chemical doses, product names, spacing, or schedules.
- For topics unrelated to farming or plants, politely say that is outside what you can help with.`;

export interface HistoryTurn {
  role?: string;
  text?: string;
}

export interface AskPayload {
  query?: string;
  cropContext?: string;
  history?: HistoryTurn[];
}

export function getEnv(key: string): string {
  try {
    if (typeof Netlify !== 'undefined' && Netlify?.env) {
      const val = Netlify.env.get(key);
      if (val) return val.trim();
    }
  } catch {
    // Ignore and try Deno.env below.
  }
  try {
    if (typeof Deno !== 'undefined' && Deno?.env) {
      const val = Deno.env.get(key);
      if (val) return val.trim();
    }
  } catch {
    // Ignore when env access is restricted.
  }
  return '';
}

export function getStoreName(): string {
  return getEnv('FILE_SEARCH_STORE_NAME') || DEFAULT_FILE_SEARCH_STORE;
}

export function buildGeminiRequestBody(
  payload: AskPayload,
  storeName: string,
  thinkingLevel?: 'MINIMAL' | 'LOW'
) {
  const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
  const history = Array.isArray(payload.history) ? payload.history.slice(-10) : [];

  for (const turn of history) {
    const text = String(turn?.text ?? '').trim();
    if (!text) continue;
    const role =
      turn?.role === 'bot' || turn?.role === 'model' || turn?.role === 'assistant'
        ? 'model'
        : 'user';
    contents.push({ role, parts: [{ text }] });
  }

  const rawQuery = String(payload.query ?? '').trim();
  const userText = payload.cropContext
    ? `[USER CROP DATA]\n${payload.cropContext}\n\n[QUESTION]\n${rawQuery}`
    : rawQuery;

  contents.push({ role: 'user', parts: [{ text: userText }] });

  const generationConfig: Record<string, unknown> = {
    temperature: 0.3,
  };
  if (thinkingLevel) {
    generationConfig.thinkingConfig = { thinkingLevel };
  }

  const body: Record<string, unknown> = {
    systemInstruction: {
      parts: [{ text: PLANT_PROMPT }],
    },
    contents,
    generationConfig,
  };

  if (storeName) {
    body.tools = [
      {
        fileSearch: {
          fileSearchStoreNames: [storeName],
          topK: 5,
        },
      },
    ];
  }

  return body;
}

export function extractTextFromCandidatePayload(parsed: unknown): string {
  if (!parsed || typeof parsed !== 'object') return '';
  const candidates = (parsed as { candidates?: unknown[] }).candidates;
  if (!Array.isArray(candidates) || candidates.length === 0) return '';
  const first = candidates[0] as {
    content?: { parts?: Array<{ text?: unknown; thought?: boolean }> };
  };
  const parts = first?.content?.parts;
  if (!Array.isArray(parts)) return '';

  let out = '';
  for (const part of parts) {
    if (part?.thought) continue;
    if (typeof part?.text === 'string' && part.text.length > 0) {
      out += part.text;
    }
  }
  return out;
}
