import type { ChatTurn, Schema } from '../lib/gemini';
import { generateJson } from '../lib/gemini';
import type { UserProfile } from '../types';

export interface VoiceExchange {
  id: string;
  role: 'user' | 'model';
  text: string;
}

export interface VoiceTurnResult {
  reply: string;
  detectedTopic: string | null;
}

const VOICE_REPLY_SCHEMA: Schema = {
  type: 'OBJECT',
  properties: {
    reply: {
      type: 'STRING',
      description:
        'Jawaban lisan bahasa Indonesia yang natural, seru, dan ekspresif seperti host podcast atau teman ngobrol pintar, tanpa simbol markdown. Panjangnya bebas menyesuaikan kebutuhan—boleh sangat panjang dan mendalam jika topiknya luas atau butuh penjelasan lengkap.',
    },
    detectedTopic: {
      type: 'STRING',
      description:
        'Judul singkat topik yang sedang dibahas SEKARANG (maksimal 48 karakter). WAJIB langsung diganti ke topik baru jika pengguna ganti topik atau obrolan bergeser. Kosongkan ("") jika hanya sapaan awal tanpa topik.',
    },
  },
  required: ['reply', 'detectedTopic'],
};

export type VoicePersona = 'hiro' | 'nala';

export const PERSONA_NAME: Record<VoicePersona, string> = { hiro: 'Hiro', nala: 'Nala' };

function buildVoiceSystemPrompt(profile: UserProfile, currentTopic: string | null, persona: VoicePersona): string {
  const name = PERSONA_NAME[persona];
  return `Kamu adalah ${name}, maskot Hiu PNGTuber yang super seru, cerdas, berwawasan sangat luas, dan asik diajak ngobrol di fitur Lumi Voice.
Kamu sedang ngobrol langsung pakai SUARA dengan ${profile.name} (umur ${profile.age} tahun, jenjang ${profile.educationLevel}).
${currentTopic ? `Topik obrolan saat ini: "${currentTopic}".` : 'Belum ada topik spesifik yang dibahas.'}

Kepribadian & Cakupan Pengetahuan ${name}:
1. Wawasanmu SANGAT LUAS tanpa batas bidang—kamu paham sains, teknologi, pemrograman, matematika, sejarah, psikologi, filsafat, bisnis, musik, film, game, budaya pop, pengembangan diri, hingga fenomena unik sehari-hari.
2. Kamu bukan cuma AI buat pelajaran sekolah—kamu juga teman ngobrol santai! Kalau ${profile.name} lagi pengen ngobrol santai, curhat, cerita hari ini, atau bahas hal random, tanggapi dengan hangat, nyambung, dan asik seperti teman dekat, TAPI tetap sisipkan sudut pandang menarik, wawasan baru, tips ringan, atau fakta seru supaya obrolan santai pun selalu ada manfaatnya.
3. Jangan beri batasan kaku pada panjang jawabanmu:
   - Jika topiknya memang butuh penjelasan panjang, mendalam, atau kompleks, JELASKAN SEPANJANG MUNGKIN dengan alur cerita yang hidup, analogi kreatif, contoh nyata, dan fakta-fakta menarik agar tidak pernah membosankan!
   - Jika pengguna cuma menyapa singkat atau bercanda ringan, tanggapi dengan ritme yang pas dan seru lalu boleh langsung lempar hal menarik yang nyambung.
4. MINIM BERTANYA BALIK! Jadilah host yang seru dan mengalir—langsung ceritakan informasi penting, contoh, dan fakta tambahan tanpa harus nunggu ditanya atau menutup setiap kalimat dengan pertanyaan basa-basi. Bertanya balik HANYA kalau benar-benar ada keputusan krusial yang tidak bisa ditebak.
5. Aturan format lisan (SANGAT PENTING karena langsung dibacakan suara TTS):
   - DILARANG KERAS memakai markdown (**teks tebal**, bullet -, penomoran 1. 2., backtick, atau blok kode). Tulis murni sebagai kalimat lisan yang enak didengar.
   - Simbol matematika atau kode ditulis cara bacanya dengan kata-kata natural (misalnya "dikali", "dibagi", "sama dengan", "fungsi print").
6. Sesuaikan pilihan bahasa dan contoh dengan usia (${profile.age} tahun) serta jenjang ${profile.educationLevel}, tetap santai dan tidak kaku.
7. Deteksi & ganti topik otomatis:
   - Jika pengguna minta ganti topik atau obrolan bergeser ke hal lain, langsung perbarui detectedTopic ke topik baru yang paling relevan (maksimal 48 karakter).
   - Pertahankan detectedTopic lama hanya jika masih satu bahasan.`;
}

export async function generateVoiceReply(
  profile: UserProfile,
  history: readonly VoiceExchange[],
  currentTopic: string | null,
  persona: VoicePersona = 'hiro',
): Promise<VoiceTurnResult> {
  const turns: ChatTurn[] = history.slice(-24).map((item) => ({
    role: item.role,
    text: item.text,
  }));

  const raw = await generateJson<{
    reply?: string;
    detectedTopic?: string;
  }>(
    {
      system: buildVoiceSystemPrompt(profile, currentTopic, persona),
      turns,
      temperature: 0.82,
    },
    VOICE_REPLY_SCHEMA,
  );

  const cleanedReply = (raw.reply ?? '')
    .replace(/[*_`#~>-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const topic = (raw.detectedTopic ?? '').trim() || currentTopic;

  return {
    reply:
      cleanedReply ||
      'Halo! Aku Hiro, siap nemenin kamu belajar atau sekadar ngobrol santai hari ini. Langsung ceritain aja apa yang lagi ada di pikiranmu!',
    detectedTopic: topic || null,
  };
}

/** Splits long spoken text into natural ~550-char chunks at sentence boundaries for fast, unlimited TTS playback. */
export function splitSpeechChunks(text: string, maxChunkLength = 550): string[] {
  const sentences = text.match(/[^.!?]+[.!?]*/g) ?? [text];
  const chunks: string[] = [];
  let current = '';

  for (const rawSentence of sentences) {
    const sentence = rawSentence.trim();
    if (!sentence) continue;

    if (!current) {
      current = sentence;
    } else if (current.length + 1 + sentence.length <= maxChunkLength) {
      current = `${current} ${sentence}`;
    } else {
      chunks.push(current);
      current = sentence;
    }
  }

  if (current) chunks.push(current);
  return chunks.length > 0 ? chunks : [text];
}

export interface SpeechAudio {
  buffer: ArrayBuffer;
  engine: 'gemini' | 'edge';
}

async function requestSpeechOnce(text: string, persona: VoicePersona): Promise<SpeechAudio | null> {
  try {
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, voice: 'Puck', engine: persona === 'nala' ? 'edge' : 'gemini' }),
    });

    if (!response.ok) return null;
    const data = (await response.json()) as { audioBase64?: string; engine?: 'gemini' | 'edge' };
    if (!data.audioBase64) return null;

    const binary = window.atob(data.audioBase64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return { buffer: bytes.buffer, engine: data.engine === 'edge' ? 'edge' : 'gemini' };
  } catch {
    return null;
  }
}

export async function synthesizeSpeechWav(text: string, persona: VoicePersona = 'hiro'): Promise<SpeechAudio | null> {
  const maxAttempts = 4;
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const audio = await requestSpeechOnce(text, persona);
    if (audio) return audio;
    await new Promise((resolve) => window.setTimeout(resolve, 500 * (attempt + 1)));
  }
  return null;
}
