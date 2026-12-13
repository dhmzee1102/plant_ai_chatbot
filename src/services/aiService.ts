export type ReplySource = 'render' | 'fallback';

export type ServerStatus = 'checking' | 'online' | 'offline';

export interface ChatMessage {
  id: string;
  role: 'user' | 'bot';
  text: string;
  createdAt: number;
  source?: ReplySource;
}

const RENDER_BACKUP_URL = 'https://plant-ai-chatbot-server.onrender.com';
const EDGE_TIMEOUT_MS = 22000;
const RENDER_TIMEOUT_MS = 60000;

let edgeUnavailable = false;
let renderStreamingUnavailable = false;

function isBackendErrorPayload(answer: string): boolean {
  const lower = answer.toLowerCase();
  return (
    lower.includes('i ran into an issue:') ||
    lower.includes('404 not_found') ||
    lower.includes('no longer available to new users') ||
    lower.includes('resource_exhausted')
  );
}

function isMalay(text: string): boolean {
  const lower = text.toLowerCase();
  const malayWords = [
    'saya', 'pokok', 'daun', 'baja', 'air', 'kuning', 'layu',
    'perosak', 'serangga', 'apa', 'kenapa', 'bagaimana', 'macam',
    'boleh', 'tolong', 'hai', 'assalamualaikum', 'cili', 'tanam',
  ];
  return malayWords.some((w) => new RegExp(`\\b${w}\\b`).test(lower));
}

export function buildLocalFallbackReply(
  message: string,
  history: ChatMessage[] = []
): string {
  const q = message.trim();
  const lower = q.toLowerCase();
  const isMs =
    isMalay(q) ||
    (history.length > 0 && isMalay(history[history.length - 1].text));

  if (
    /^(hi|hello|hey|salam|assalamualaikum|hai|apa khabar|good morning|good afternoon|good evening|morning)\b/.test(
      lower
    )
  ) {
    return isMs
      ? 'Hai! Saya AI-Man, pembantu agronomi anda. Tanya tentang panduan sayur-sayuran Jabatan Pertanian Malaysia, simptom daun, jadual baja, atau kawalan perosak.'
      : "Hi! I'm AI-Man, your agronomy assistant. Ask me about Jabatan Pertanian Malaysia vegetable guides, leaf symptoms, fertilizer schedules, or pest control.";
  }

  if (
    ['yellow', 'kuning', 'chlorosis', 'pale leaf', 'daun pucat'].some((t) =>
      lower.includes(t)
    )
  ) {
    return isMs
      ? 'Daun bertukar kuning biasanya berpunca daripada beberapa faktor utama. Perhatikan bahagian daun mana yang kuning dahulu:\n\n' +
          '- Daun bawah atau daun tua kuning dahulu: selalunya kekurangan Nitrogen atau Magnesium, atau media terlalu basah sehingga akar lemas.\n' +
          '- Daun muda atau pucuk kuning pucat: biasanya kekurangan Zat Besi (Fe) apabila pH media terlalu tinggi (melebihi 6.5).\n' +
          '- Kuning bertompok bersama bintik coklat: tanda awal serangan hama, kutu daun, atau kulat.\n\n' +
          'Pada pokok anda sekarang, adakah kekuningan bermula di pucuk atas atau daun bawah?'
      : 'Yellowing leaves usually trace back to three distinct causes, depending on where yellowing begins:\n\n' +
          '- Older, lower leaves yellowing first: commonly a Nitrogen or Magnesium deficiency, or waterlogged media suffocating the roots.\n' +
          '- New top shoots turning pale yellow with green veins: typically an Iron (Fe) lock-out caused by media pH rising above 6.5.\n' +
          '- Mottled yellow patches or brown specks: check under the leaves for spider mites, aphids, or early fungal leaf spot.\n\n' +
          'Is the yellowing starting on the top shoots or the older bottom leaves?';
  }

  if (
    ['pest', 'bug', 'aphid', 'mite', 'thrip', 'whitefly', 'perosak', 'serangga', 'ulat', 'kutu', 'kerinting', 'curl'].some(
      (t) => lower.includes(t)
    )
  ) {
    return isMs
      ? 'Langkah kawalan awal untuk perosak atau daun kerinting:\n\n' +
          '- Periksa bahagian bawah daun dan pucuk muda untuk kesan kutu daun (aphids), thrips (daun melengkung ke atas), atau hama (melengkung ke bawah).\n' +
          '- Sembur minyak neem atau sabun kalium organik pada lewat petang supaya daun tidak melecur.\n' +
          '- Pangkas dan buang pucuk yang rosak teruk jauh dari kawasan tanaman.'
      : 'First-response steps for pests or curling leaves:\n\n' +
          '- Inspect leaf undersides and new shoots: upward boat-curling often points to thrips, while downward cupping suggests broad mites or aphids.\n' +
          '- Apply diluted neem oil or insecticidal soap in the late afternoon, coating the undersides thoroughly.\n' +
          '- Prune heavily infested shoots and dispose of them away from healthy pots or polybags.';
  }

  if (
    ['water', 'siraman', 'siram', 'wilt', 'layu', 'dry', 'kering', 'baja', 'fertilizer', 'ec', 'ph', 'cili', 'chili'].some(
      (t) => lower.includes(t)
    )
  ) {
    return isMs
      ? 'Panduan asas siraman, EC, dan pH tanaman:\n\n' +
          '- Pastikan lubang saliran pasu atau polibeg tidak tersumbat supaya air tidak bertakung di zon akar.\n' +
          '- Untuk fertigasi cili Jabatan Pertanian Malaysia, sasarkan pH larutan sekitar 5.5 hingga 6.5 dan laraskan EC mengikut umur pokok (sekitar 1.2 hingga 1.5 mS/cm pada peringkat awal vegetatif, meningkat ke 2.0 hingga 2.5 mS/cm semasa berbuah).\n' +
          '- Siram pada waktu pagi sebelum cuaca panas terik.'
      : 'Core watering, EC, and pH checks:\n\n' +
          '- Keep pot or polybag drainage clear so roots have oxygen between watering cycles.\n' +
          '- For Jabatan Pertanian Malaysia chili fertigation, hold nutrient solution pH between 5.5 and 6.5, stepping EC from roughly 1.2 to 1.5 mS/cm in early vegetative growth up to 2.0 to 2.5 mS/cm during fruiting.\n' +
          '- Water early in the morning and check the top inch of media before adding extra water.';
  }

  return isMs
    ? 'Pelayan AI utama tidak dapat dihubungi buat masa ini. Kongsikan jenis tanaman, keadaan daun atau batang, serta jadual siraman anda, kemudian tekan Cuba Semula sebentar lagi.'
    : 'The live AI server could not be reached right now. Share your plant type, leaf or stem symptoms, and watering schedule, then click Retry in a moment.';
}

export async function pingServerHealth(): Promise<boolean> {
  if (!edgeUnavailable) {
    try {
      const edgeRes = await fetch('/api/health', { method: 'GET' });
      const contentType = edgeRes.headers.get('content-type') ?? '';
      if (edgeRes.ok && contentType.includes('application/json')) {
        const data = (await edgeRes.json()) as { status?: string; configured?: boolean };
        if (data?.status === 'ok' && data?.configured !== false) {
          return true;
        }
      }
      // Vite local dev returns text/html for /api/health; unconfigured Netlify returns 503.
      if (!contentType.includes('application/json') || edgeRes.status === 404 || edgeRes.status === 503) {
        edgeUnavailable = true;
      }
    } catch {
      edgeUnavailable = true;
    }
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 45000);
  try {
    const res = await fetch(`${RENDER_BACKUP_URL}/health`, {
      method: 'GET',
      signal: controller.signal,
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    window.clearTimeout(timer);
  }
}

export function warmUpServer(
  onStatusChange?: (status: ServerStatus) => void
): () => void {
  let cancelled = false;

  const check = async () => {
    if (document.visibilityState !== 'visible') return;
    const ok = await pingServerHealth();
    if (!cancelled) {
      onStatusChange?.(ok ? 'online' : 'offline');
    }
  };

  onStatusChange?.('checking');
  void check();
  const id = window.setInterval(() => {
    void check();
  }, 10 * 60 * 1000);

  return () => {
    cancelled = true;
    window.clearInterval(id);
  };
}

interface AskOptions {
  onToken: (text: string) => void;
  signal?: AbortSignal;
}

function buildBody(message: string, history: ChatMessage[]) {
  return JSON.stringify({
    query: message,
    role: 'Public',
    history: history.slice(-10).map((m) => ({
      role: m.role === 'user' ? 'user' : 'model',
      text: m.text,
    })),
  });
}

function withTimeout(timeoutMs: number, signal?: AbortSignal) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  signal?.addEventListener('abort', () => controller.abort());
  return { signal: controller.signal, clear: () => window.clearTimeout(timer) };
}

async function askStreamingUrl(
  url: string,
  timeoutMs: number,
  message: string,
  history: ChatMessage[],
  { onToken, signal }: AskOptions
): Promise<string | null> {
  const timeout = withTimeout(timeoutMs, signal);
  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: buildBody(message, history),
      signal: timeout.signal,
    });
  } finally {
    timeout.clear();
  }

  const contentType = response.headers.get('content-type') ?? '';
  if (
    response.status === 404 ||
    response.status === 405 ||
    response.status === 503 ||
    !contentType.includes('text/event-stream')
  ) {
    return null;
  }
  if (!response.ok || !response.body) {
    throw new Error(`Server error ${response.status}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let full = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let boundary: number;
    while ((boundary = buffer.indexOf('\n\n')) !== -1) {
      const rawEvent = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 2);

      let eventName = 'message';
      let data = '';
      for (const line of rawEvent.split('\n')) {
        if (line.startsWith('event:')) eventName = line.slice(6).trim();
        else if (line.startsWith('data:')) data += line.slice(5).trim();
      }

      if (eventName === 'done') return full;
      if (eventName === 'error') {
        throw new Error(JSON.parse(data || '{}').error ?? 'Stream error');
      }
      if (data) {
        const text: string = JSON.parse(data).text ?? '';
        full += text;
        onToken(text);
      }
    }
  }
  return full;
}

async function askClassicUrl(
  url: string,
  timeoutMs: number,
  message: string,
  history: ChatMessage[],
  signal?: AbortSignal
): Promise<string | null> {
  const timeout = withTimeout(timeoutMs, signal);
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: buildBody(message, history),
      signal: timeout.signal,
    });
    const contentType = response.headers.get('content-type') ?? '';
    if (!response.ok || !contentType.includes('application/json')) return null;
    const data = await response.json();
    const answer = typeof data?.answer === 'string' ? data.answer.trim() : '';
    return answer && !isBackendErrorPayload(answer) ? answer : null;
  } finally {
    timeout.clear();
  }
}

export async function askPlantExpert(
  message: string,
  history: ChatMessage[],
  options: AskOptions
): Promise<{ answer: string; source: ReplySource }> {
  let partial = '';
  const tracked: AskOptions = {
    ...options,
    onToken: (text) => {
      partial += text;
      options.onToken(text);
    },
  };

  try {
    // 1. Same-origin Netlify Edge Function (zero cold start, no CORS preflight).
    if (!edgeUnavailable) {
      try {
        const edgeStreamed = await askStreamingUrl(
          '/api/ask/stream',
          EDGE_TIMEOUT_MS,
          message,
          history,
          tracked
        );
        if (edgeStreamed && edgeStreamed.trim()) {
          return { answer: edgeStreamed, source: 'render' };
        }
        const edgeClassic = await askClassicUrl(
          '/api/ask',
          EDGE_TIMEOUT_MS,
          message,
          history,
          options.signal
        );
        if (edgeClassic) {
          options.onToken(edgeClassic);
          return { answer: edgeClassic, source: 'render' };
        }
        edgeUnavailable = true;
      } catch (edgeErr) {
        if (options.signal?.aborted) throw edgeErr;
        if (partial.trim()) return { answer: partial, source: 'render' };
        edgeUnavailable = true;
      }
    }

    // 2. Backup Render Python RAG server (used during local `npm run dev` or if Edge key is unset).
    if (!renderStreamingUnavailable) {
      try {
        const streamed = await askStreamingUrl(
          `${RENDER_BACKUP_URL}/ask/stream`,
          RENDER_TIMEOUT_MS,
          message,
          history,
          tracked
        );
        if (streamed && streamed.trim()) {
          return { answer: streamed, source: 'render' };
        }
        if (streamed !== null) throw new Error('Empty answer');
        renderStreamingUnavailable = true;
      } catch (error) {
        if (!(error instanceof TypeError) || partial) throw error;
        renderStreamingUnavailable = true;
      }
    }

    const classic = await askClassicUrl(
      `${RENDER_BACKUP_URL}/ask`,
      RENDER_TIMEOUT_MS,
      message,
      history,
      options.signal
    );
    if (classic) {
      options.onToken(classic);
      return { answer: classic, source: 'render' };
    }
  } catch (error) {
    if (options.signal?.aborted) throw error;
    if (partial.trim()) return { answer: partial, source: 'render' };
  }

  const fallback = buildLocalFallbackReply(message, history);
  options.onToken(fallback);
  return { answer: fallback, source: 'fallback' };
}
