import {
  buildGeminiRequestBody,
  extractTextFromCandidatePayload,
  getEnv,
  getStoreName,
  MODEL_CANDIDATES,
  type AskPayload,
} from './lib/rag.ts';

const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const CONNECT_TIMEOUT_MS = 14000;

async function openGeminiStream(
  apiKey: string,
  modelId: string,
  body: Record<string, unknown>
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CONNECT_TIMEOUT_MS);
  try {
    return await fetch(
      `${GEMINI_BASE}/${modelId}:streamGenerateContent?alt=sse`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      }
    );
  } finally {
    clearTimeout(timer);
  }
}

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
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      controller.enqueue(encoder.encode(': connected\n\n'));

      let lastError = 'No available Gemini model';

      for (const candidate of MODEL_CANDIDATES) {
        const attempts: Array<'MINIMAL' | 'LOW' | undefined> = [
          candidate.thinkingLevel,
          undefined,
        ];

        for (const thinking of attempts) {
          let upstream: Response;
          try {
            const reqBody = buildGeminiRequestBody(payload, storeName, thinking);
            upstream = await openGeminiStream(apiKey, candidate.id, reqBody);
          } catch (err) {
            lastError = err instanceof Error ? err.message : String(err);
            break;
          }

          if (!upstream.ok || !upstream.body) {
            const errBody = await upstream.text().catch(() => '');
            lastError = `${upstream.status} ${errBody.slice(0, 200)}`;
            if (
              thinking &&
              upstream.status === 400 &&
              errBody.toLowerCase().includes('thinking')
            ) {
              continue;
            }
            break;
          }

          const reader = upstream.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';
          let emitted = false;

          try {
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              buffer += decoder.decode(value, { stream: true });

              const lines = buffer.split(/\r?\n/);
              buffer = lines.pop() ?? '';

              for (const line of lines) {
                const trimmed = line.trim();
                if (!trimmed.startsWith('data:')) continue;
                const rawJson = trimmed.slice(5).trim();
                if (!rawJson || rawJson === '[DONE]') continue;

                try {
                  const parsed = JSON.parse(rawJson);
                  const text = extractTextFromCandidatePayload(parsed);
                  if (text) {
                    emitted = true;
                    controller.enqueue(
                      encoder.encode(`data: ${JSON.stringify({ text })}\n\n`)
                    );
                  }
                } catch {
                  // Ignore non-JSON SSE comments or keepalives.
                }
              }
            }

            if (buffer.trim().startsWith('data:')) {
              const rawJson = buffer.trim().slice(5).trim();
              if (rawJson && rawJson !== '[DONE]') {
                try {
                  const text = extractTextFromCandidatePayload(JSON.parse(rawJson));
                  if (text) {
                    emitted = true;
                    controller.enqueue(
                      encoder.encode(`data: ${JSON.stringify({ text })}\n\n`)
                    );
                  }
                } catch {
                  // Ignore trailing partial line.
                }
              }
            }

            if (emitted) {
              controller.enqueue(encoder.encode('event: done\ndata: {}\n\n'));
              controller.close();
              return;
            }
          } catch (streamErr) {
            lastError =
              streamErr instanceof Error ? streamErr.message : String(streamErr);
            if (emitted) {
              controller.enqueue(encoder.encode('event: done\ndata: {}\n\n'));
              controller.close();
              return;
            }
          }
          break;
        }
      }

      controller.enqueue(
        encoder.encode(
          `event: error\ndata: ${JSON.stringify({ error: lastError })}\n\n`
        )
      );
      controller.close();
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'X-Accel-Buffering': 'no',
    },
  });
};
