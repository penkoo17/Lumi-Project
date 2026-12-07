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

const TRANSIENT_STATUS = new Set([429, 500, 502, 503, 504]);

async function generateOnce(request: GenerateRequest, schema?: Schema): Promise<{ text?: string; error: string; retryable: boolean }> {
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
    });
  } catch {
    return {
      error: 'Tidak dapat terhubung ke server. Periksa koneksi internet kamu.',
      retryable: true,
    };
  }

  let data: ProxyResponse;
  try {
    data = (await response.json()) as ProxyResponse;
  } catch {
    return {
      error: 'Layanan AI sedang mengalami gangguan. Coba lagi nanti.',
      retryable: true,
    };
  }

  if (!response.ok || !data.text) {
    return {
      error: data.error ?? 'Layanan AI sedang mengalami gangguan. Coba lagi nanti.',
      retryable: TRANSIENT_STATUS.has(response.status),
    };
  }

  return { text: data.text, error: '', retryable: false };
}

async function generate(request: GenerateRequest, schema?: Schema): Promise<string> {
  const maxAttempts = 2;
  let lastError = 'Layanan AI sedang mengalami gangguan. Coba lagi nanti.';

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const result = await generateOnce(request, schema);
    if (result.text) return result.text;
    lastError = result.error;
    if (!result.retryable) break;
    await new Promise((resolve) => window.setTimeout(resolve, 650 * (attempt + 1)));
  }

  throw new AIServiceError(lastError);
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
