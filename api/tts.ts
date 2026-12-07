import type { IncomingMessage, ServerResponse } from 'node:http';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

interface TTSPayload {
  text?: string;
  voice?: string;
  engine?: 'gemini' | 'edge';
}

interface GeminiTTSResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        inlineData?: {
          mimeType?: string;
          data?: string;
        };
      }>;
    };
  }>;
}

const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';
const TTS_MODELS = [
  'gemini-3.8-flash-lite-tts',
  'gemini-3.8-flash-tts',
  'gemini-2.5-flash-preview-tts',
];
const REQUEST_TIMEOUT_MS = 45_000;

function pcm16ToWavBase64(pcmBase64: string, sampleRate = 24_000): string {
  const pcm = Buffer.from(pcmBase64, 'base64');
  const header = Buffer.alloc(44);
  const dataSize = pcm.length;

  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcm]).toString('base64');
}

interface TTSModelResult {
  ok: boolean;
  dailyExhausted?: boolean;
  audioBase64: string;
  status: number;
}

async function callTTSModel(model: string, apiKey: string, text: string, voiceName: string): Promise<TTSModelResult> {
  const url = `${BASE_URL}/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text }] }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      let dailyExhausted = false;
      if (response.status === 429) {
        const body = await response.text().catch(() => '');
        dailyExhausted = /perday|per day|daily/i.test(body);
      }
      return { ok: false, audioBase64: '', status: response.status, dailyExhausted };
    }

    const parsed = (await response.json()) as GeminiTTSResponse;
    const inline = parsed.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    if (!inline?.data) {
      return { ok: false, audioBase64: '', status: 422 };
    }

    const mime = inline.mimeType ?? '';
    const wavBase64 = mime.includes('wav') ? inline.data : pcm16ToWavBase64(inline.data, 24_000);
    return { ok: true, audioBase64: wavBase64, status: 200 };
  } catch {
    return { ok: false, audioBase64: '', status: 504 };
  } finally {
    clearTimeout(timer);
  }
}

const EDGE_VOICE = 'id-ID-GadisNeural';
const GEMINI_COOLDOWN_MS = 15 * 60_000;
let geminiBlockedUntil = 0;

async function synthesizeWithEdge(text: string): Promise<string | null> {
  try {
    const tts = new MsEdgeTTS();
    await tts.setMetadata(EDGE_VOICE, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(text);
    const chunks: Buffer[] = [];
    for await (const chunk of audioStream) {
      chunks.push(Buffer.from(chunk as Buffer));
    }
    tts.close();
    const audio = Buffer.concat(chunks);
    return audio.length > 0 ? audio.toString('base64') : null;
  } catch {
    return null;
  }
}

export type TTSEngine = 'gemini' | 'edge';

export async function executeTTSRequest(
  payload: TTSPayload,
  apiKey: string,
): Promise<{ status: number; data: { audioBase64?: string; engine?: TTSEngine; error?: string } }> {
  const text = typeof payload.text === 'string' ? payload.text.trim().slice(0, 3000) : '';
  if (!text) {
    return { status: 400, data: { error: 'Teks suara kosong.' } };
  }

  const voice = payload.voice || 'Puck';
  const forceEdge = payload.engine === 'edge';
  let quotaExhausted = forceEdge || !apiKey ? true : Date.now() < geminiBlockedUntil;

  if (!quotaExhausted) {
    let exhaustedModels = 0;
    let triedModels = 0;

    for (const model of TTS_MODELS) {
      let modelExhausted = false;
      let modelMissing = false;
      for (let attempt = 0; attempt < 2; attempt += 1) {
        const res = await callTTSModel(model, apiKey, text, voice);
        if (res.ok) {
          return { status: 200, data: { audioBase64: res.audioBase64, engine: 'gemini' } };
        }
        if (res.status === 401 || res.status === 403) {
          return { status: res.status, data: { error: 'Akses ke layanan suara ditolak.' } };
        }
        if (res.status === 404) {
          modelMissing = true;
          break;
        }
        if (res.dailyExhausted) {
          modelExhausted = true;
          break;
        }
      }
      if (!modelMissing) {
        triedModels += 1;
        if (modelExhausted) exhaustedModels += 1;
      }
    }

    quotaExhausted = triedModels > 0 && exhaustedModels === triedModels;
    if (quotaExhausted) {
      geminiBlockedUntil = Date.now() + GEMINI_COOLDOWN_MS;
    }
  }

  if (quotaExhausted) {
    const edgeAudio = await synthesizeWithEdge(text);
    if (edgeAudio) {
      return { status: 200, data: { audioBase64: edgeAudio, engine: 'edge' } };
    }
  }

  return { status: 503, data: { error: 'Layanan suara sedang sibuk.' } };
}
function readJsonBody(req: IncomingMessage): Promise<TTSPayload> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? (JSON.parse(raw) as TTSPayload) : {});
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

export default async function handler(req: IncomingMessage & { body?: TTSPayload | string }, res: ServerResponse) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  try {
    let payload: TTSPayload;
    if (typeof req.body === 'string') {
      payload = req.body ? (JSON.parse(req.body) as TTSPayload) : {};
    } else if (req.body && typeof req.body === 'object') {
      payload = req.body;
    } else {
      payload = await readJsonBody(req);
    }
    const result = await executeTTSRequest(payload, process.env.GEMINI_API_KEY ?? '');
    res.statusCode = result.status;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(result.data));
  } catch {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Permintaan suara tidak valid.' }));
  }
}
