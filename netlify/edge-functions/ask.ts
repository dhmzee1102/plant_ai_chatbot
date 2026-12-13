import {
  buildGeminiRequestBody,
  extractTextFromCandidatePayload,
  getEnv,
  getStoreName,
  MODEL_CANDIDATES,
  type AskPayload,
} from './lib/rag.ts';

const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const REQUEST_TIMEOUT_MS = 18000;

export default async (request: Request): Promise<Response> => {
  if (request.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  const apiKey = getEnv('GEMINI_API_KEY');
  if (!apiKey) {
    return Response.json(
      { error: 'GEMINI_API_KEY is not configured on Netlify' },
      { status: 503 }
    );
  }

  let payload: AskPayload;
  try {
    payload = (await request.json()) as AskPayload;
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const query = String(payload?.query ?? '').trim();
  if (!query) {
    return Response.json({ error: 'No query' }, { status: 400 });
  }

  const storeName = getStoreName();
  let lastError = 'No available Gemini model';

  for (const candidate of MODEL_CANDIDATES) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const reqBody = buildGeminiRequestBody(
        payload,
        storeName,
        candidate.thinkingLevel
      );
      const res = await fetch(`${GEMINI_BASE}/${candidate.id}:generateContent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify(reqBody),
        signal: controller.signal,
      });

      if (!res.ok) {
        lastError = `${res.status} ${(await res.text().catch(() => '')).slice(0, 200)}`;
        continue;
      }

      const data = await res.json();
      const answer = extractTextFromCandidatePayload(data).trim();
      if (answer) {
        return Response.json({ answer, model: candidate.id });
      }
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
    } finally {
      clearTimeout(timer);
    }
  }

  return Response.json(
    { error: 'Plant RAG request failed', details: lastError },
    { status: 502 }
  );
};
