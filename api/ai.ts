import type { IncomingMessage, ServerResponse } from 'node:http';

interface AIRequestPayload {
  system?: string;
  turns?: Array<{ role: 'user' | 'model'; text: string }>;
  temperature?: number;
  schema?: Record<string, unknown>;
}

interface GeminiResponse {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string; thought?: boolean }> };
  }>;
  promptFeedback?: { blockReason?: string };
}

interface ModelCallResult {
  ok: boolean;
  text: string;
  status: number;
  message?: string;
  retryable: boolean;
}

const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';
const FAST_MODELS = [
  'gemini-3.1-flash-lite',
  'gemini-3.5-flash-lite',
  'gemini-flash-lite-latest',
];
const LEGACY_SLOWER_DEFAULTS = new Set(['gemini-flash-lite-latest', 'gemini-2.5-flash', 'gemini-flash-latest']);
const REQUEST_TIMEOUT_MS = 20_000;
const FALLBACK_STATUS = new Set([404, 429, 500, 502, 503, 504]);

function describeStatus(status: number): string {
  if (status === 400) return 'Permintaan tidak dapat diproses oleh layanan AI.';
  if (status === 401 || status === 403) return 'Akses ke layanan AI ditolak.';
  if (status === 404) return 'Model AI tidak ditemukan atau sudah tidak tersedia.';
  if (status === 429) return 'Layanan AI sedang sibuk. Coba lagi dalam beberapa saat.';
  return 'Layanan AI sedang mengalami gangguan. Coba lagi nanti.';
}

function normalizeTurns(turns: Array<{ role: 'user' | 'model'; text: string }>) {
  const merged: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
  for (const turn of turns) {
    const text = typeof turn.text === 'string' ? turn.text.trim() : '';
    if (!text) continue;
    const role = turn.role === 'model' ? 'model' : 'user';
    const prev = merged[merged.length - 1];
    if (prev && prev.role === role) {
      prev.parts.push({ text });
    } else {
      merged.push({ role, parts: [{ text }] });
    }
  }
  while (merged.length > 0 && merged[0].role === 'model') {
    merged.shift();
  }
  return merged;
}

function extractText(data: GeminiResponse): { text?: string; error?: string } {
  if (data.promptFeedback?.blockReason) {
    return { error: 'Permintaan ini tidak dapat diproses.' };
  }

  const parts = data.candidates?.[0]?.content?.parts ?? [];
  const text = parts
    .filter((part) => !part.thought)
    .map((part) => part.text ?? '')
    .join('')
    .trim();

  if (!text) return { error: 'AI tidak memberikan jawaban. Coba lagi.' };
  return { text };
}

async function callModel(
  model: string,
  apiKey: string,
  body: string,
): Promise<ModelCallResult> {
  const url = `${BASE_URL}/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      signal: controller.signal,
    });

    if (response.ok) {
      const parsed = extractText((await response.json()) as GeminiResponse);
      if (parsed.error) {
        return { ok: false, text: '', status: 422, message: parsed.error, retryable: true };
      }
      return { ok: true, text: parsed.text ?? '', status: 200, retryable: false };
    }

    return { ok: false, text: '', status: response.status, retryable: FALLBACK_STATUS.has(response.status) };
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return { ok: false, text: '', status: 504, retryable: true };
    }
    return {
      ok: false,
      text: '',
      status: 502,
      message: 'Tidak dapat terhubung ke layanan AI.',
      retryable: true,
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function executeAIRequest(
  payload: AIRequestPayload,
  apiKey: string,
  primaryModel?: string,
): Promise<{ status: number; data: { text?: string; error?: string } }> {
  if (!apiKey) {
    return { status: 500, data: { error: 'Layanan AI belum dikonfigurasi di server.' } };
  }

  if (!payload.system || !Array.isArray(payload.turns) || payload.turns.length === 0) {
    return { status: 400, data: { error: 'Format permintaan tidak valid.' } };
  }

  const contents = normalizeTurns(payload.turns);
  if (contents.length === 0) {
    return { status: 400, data: { error: 'Pesan tidak boleh kosong.' } };
  }

  const customPrimary = primaryModel && !LEGACY_SLOWER_DEFAULTS.has(primaryModel) ? primaryModel : '';
  const models = Array.from(new Set([customPrimary, ...FAST_MODELS].filter(Boolean)));

  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: payload.system }] },
    contents,
    generationConfig: {
      temperature: payload.temperature ?? 0.7,
      ...(payload.schema && { responseMimeType: 'application/json', responseSchema: payload.schema }),
    },
  });

  let lastStatus = 503;
  let lastMessage: string | undefined;

  for (const model of models) {
    const result = await callModel(model, apiKey, body);
    if (result.ok) return { status: 200, data: { text: result.text } };

    lastStatus = result.status;
    lastMessage = result.message;
    if (!result.retryable) break;
  }

  return { status: lastStatus, data: { error: lastMessage ?? describeStatus(lastStatus) } };
}

function readJsonBody(req: IncomingMessage): Promise<AIRequestPayload> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? (JSON.parse(raw) as AIRequestPayload) : {});
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

export default async function handler(req: IncomingMessage & { body?: AIRequestPayload | string }, res: ServerResponse) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  try {
    let payload: AIRequestPayload;
    if (typeof req.body === 'string') {
      payload = req.body ? (JSON.parse(req.body) as AIRequestPayload) : {};
    } else if (req.body && typeof req.body === 'object') {
      payload = req.body;
    } else {
      payload = await readJsonBody(req);
    }

    const result = await executeAIRequest(payload, process.env.GEMINI_API_KEY ?? '', process.env.GEMINI_MODEL);
    res.statusCode = result.status;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(result.data));
  } catch {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Permintaan tidak valid.' }));
  }
}
