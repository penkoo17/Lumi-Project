import type { ChatRole } from '../types';

export type SchemaType = 'OBJECT' | 'ARRAY' | 'STRING' | 'INTEGER' | 'NUMBER' | 'BOOLEAN';

export interface Schema {
  type: SchemaType;
  description?: string;
  properties?: Record<string, Schema>;
  required?: string[];
  items?: Schema;
  enum?: string[];
}

export interface ChatTurn {
  role: ChatRole;
  text: string;
}

export interface GenerateRequest {
  system: string;
  turns: ChatTurn[];
  temperature?: number;
}

export class AIServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AIServiceError';
  }
}

interface ProxyResponse {
  text?: string;
  error?: string;
}

const CLIENT_TIMEOUT_MS = 38_000;

async function generate(request: GenerateRequest, schema?: Schema): Promise<string> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system: request.system,
        turns: request.turns,
        temperature: request.temperature,
        ...(schema && { schema }),
      }),
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new AIServiceError('Penyusunan terlalu lama. Silakan coba lagi.');
    }
    throw new AIServiceError('Tidak dapat terhubung ke server. Periksa koneksi internet kamu.');
  } finally {
    window.clearTimeout(timer);
  }

  let data: ProxyResponse;
  try {
    data = (await response.json()) as ProxyResponse;
  } catch {
    throw new AIServiceError('Layanan AI sedang mengalami gangguan. Coba lagi nanti.');
  }

  if (!response.ok || !data.text) {
    throw new AIServiceError(data.error ?? 'Layanan AI sedang mengalami gangguan. Coba lagi nanti.');
  }

  return data.text;
}

export function generateText(request: GenerateRequest): Promise<string> {
  return generate(request);
}

export async function generateJson<T>(request: GenerateRequest, schema: Schema): Promise<T> {
  const raw = await generate(request, schema);
  const cleaned = raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as T;
      } catch {
        // fall through
      }
    }
    throw new AIServiceError('Format jawaban AI tidak valid. Coba lagi.');
  }
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof AIServiceError) return error.message;
  return 'Terjadi kesalahan. Coba lagi.';
}
