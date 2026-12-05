import type {
  ChatMessage,
  ExplainApproach,
  LearningMaterial,
  LearningSession,
  QuestionType,
  QuizQuestion,
  Recommendation,
  UserProfile,
} from '../types';
import { AIServiceError, generateJson, generateText, type ChatTurn, type Schema } from '../lib/gemini';
import { QUESTION_TYPES } from '../lib/constants';
import { createId, shuffle } from '../lib/utils';
import {
  evaluationInput,
  evaluationPrompt,
  explainPrompt,
  materialPrompt,
  quizPrompt,
  tutorPrompt,
} from './prompts';

const MAX_CHAT_TURNS = 20;

const MATERIAL_SCHEMA: Schema = {
  type: 'OBJECT',
  properties: {
    title: { type: 'STRING', description: 'Judul topik yang rapi, maksimal 60 karakter' },
    summary: { type: 'STRING', description: 'Satu kalimat ringkas tentang isi materi' },
    introduction: { type: 'STRING', description: 'Pengenalan: apa yang dipelajari dan mengapa penting' },
    definition: { type: 'STRING', description: 'Pengertian dengan bahasa sederhana' },
    explanation: {
      type: 'ARRAY',
      description: 'Penjelasan bertahap, 3 sampai 5 subbagian',
      items: {
        type: 'OBJECT',
        properties: {
          heading: { type: 'STRING' },
          body: { type: 'STRING' },
        },
        required: ['heading', 'body'],
      },
    },
    howItWorks: { type: 'STRING', description: 'Cara kerja konsep atau teknologi' },
    analogy: { type: 'STRING', description: 'Analogi dari kehidupan sehari-hari' },
    examples: { type: 'ARRAY', items: { type: 'STRING' }, description: '2 sampai 4 contoh penerapan nyata' },
    keyPoints: { type: 'ARRAY', items: { type: 'STRING' }, description: '3 sampai 5 poin kesimpulan' },
    suggestedQuestions: {
      type: 'ARRAY',
      items: { type: 'STRING' },
      description: '3 pertanyaan lanjutan yang spesifik dan natural untuk topik ini',
    },
  },
  required: [
    'title',
    'summary',
    'introduction',
    'definition',
    'explanation',
    'howItWorks',
    'analogy',
    'examples',
    'keyPoints',
    'suggestedQuestions',
  ],
};

const QUIZ_SCHEMA: Schema = {
  type: 'OBJECT',
  properties: {
    questions: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          type: { type: 'STRING', enum: [...QUESTION_TYPES] },
          concept: { type: 'STRING' },
          question: { type: 'STRING' },
          options: { type: 'ARRAY', items: { type: 'STRING' } },
          answerIndex: { type: 'INTEGER', description: 'Indeks jawaban benar, 0 sampai 3' },
          optionRationales: { type: 'ARRAY', items: { type: 'STRING' } },
          explanation: { type: 'STRING' },
        },
        required: ['type', 'concept', 'question', 'options', 'answerIndex', 'optionRationales', 'explanation'],
      },
    },
  },
  required: ['questions'],
};

const EVALUATION_SCHEMA: Schema = {
  type: 'OBJECT',
  properties: {
    feedback: { type: 'STRING' },
    weakConcepts: { type: 'ARRAY', items: { type: 'STRING' } },
    recommendations: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          concept: { type: 'STRING' },
          reason: { type: 'STRING' },
          topic: { type: 'STRING' },
          insight: { type: 'STRING' },
        },
        required: ['concept', 'reason', 'topic', 'insight'],
      },
    },
  },
  required: ['feedback', 'weakConcepts', 'recommendations'],
};

function toText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function toTextList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map(toText).filter(Boolean);
}

function stripOptionPrefix(text: string): string {
  return text.replace(/^[A-Da-d1-4][.)]\s+/, '').trim();
}

export async function createMaterial(input: string, profile: UserProfile): Promise<LearningMaterial> {
  const raw = await generateJson<Partial<LearningMaterial>>(
    { system: materialPrompt(profile), turns: [{ role: 'user', text: input }], temperature: 0.65 },
    MATERIAL_SCHEMA,
  );

  const material: LearningMaterial = {
    title: toText(raw.title) || input,
    summary: toText(raw.summary),
    introduction: toText(raw.introduction),
    definition: toText(raw.definition),
    explanation: Array.isArray(raw.explanation)
      ? raw.explanation
          .map((section) => ({ heading: toText(section?.heading), body: toText(section?.body) }))
          .filter((section) => section.heading && section.body)
      : [],
    howItWorks: toText(raw.howItWorks),
    analogy: toText(raw.analogy),
    examples: toTextList(raw.examples),
    keyPoints: toTextList(raw.keyPoints),
    suggestedQuestions: toTextList(raw.suggestedQuestions).slice(0, 3),
  };

  if (!material.definition || material.explanation.length === 0) {
    throw new AIServiceError('Materi gagal disusun. Coba lagi.');
  }

  return material;
}

export function explainAgain(
  profile: UserProfile,
  session: LearningSession,
  approach: ExplainApproach,
): Promise<string> {
  return generateText({
    system: explainPrompt(profile, session, approach),
    turns: [{ role: 'user', text: `Jelaskan ulang materi "${session.material.title}".` }],
    temperature: 0.8,
  });
}

function toChatTurns(messages: readonly ChatMessage[]): ChatTurn[] {
  const recent = messages.slice(-MAX_CHAT_TURNS);
  const firstUserIndex = recent.findIndex((message) => message.role === 'user');
  return recent.slice(Math.max(firstUserIndex, 0)).map((message) => ({
    role: message.role,
    text: message.content,
  }));
}

export function replyAsTutor(
  profile: UserProfile,
  session: LearningSession,
  history: readonly ChatMessage[],
): Promise<string> {
  return generateText({
    system: tutorPrompt(profile, session),
    turns: toChatTurns(history),
    temperature: 0.7,
  });
}

interface RawQuestion {
  type?: string;
  concept?: string;
  question?: string;
  options?: unknown;
  answerIndex?: number;
  optionRationales?: unknown;
  explanation?: string;
}

function isQuestionType(value: unknown): value is QuestionType {
  return typeof value === 'string' && (QUESTION_TYPES as readonly string[]).includes(value);
}

function prepareQuestion(raw: RawQuestion, index: number, targetAnswerIndex: number): QuizQuestion | null {
  const options = toTextList(raw.options).map(stripOptionPrefix);
  const question = toText(raw.question);
  const rawAnswer = raw.answerIndex;

  if (!question || options.length !== 4) return null;
  if (typeof rawAnswer !== 'number' || !Number.isInteger(rawAnswer) || rawAnswer < 0 || rawAnswer > 3) {
    return null;
  }

  const rationales = toTextList(raw.optionRationales);
  const safeRationales = rationales.length === 4 ? rationales : ['', '', '', ''];

  const wrongIndices = shuffle([0, 1, 2, 3].filter((i) => i !== rawAnswer));
  const placedOrder = new Array<number>(4);
  placedOrder[targetAnswerIndex] = rawAnswer;

  let wrongCursor = 0;
  for (let slot = 0; slot < 4; slot += 1) {
    if (slot === targetAnswerIndex) continue;
    placedOrder[slot] = wrongIndices[wrongCursor];
    wrongCursor += 1;
  }

  return {
    id: createId('q'),
    type: isQuestionType(raw.type) ? raw.type : (QUESTION_TYPES[index] ?? 'function'),
    concept: toText(raw.concept) || 'Konsep utama',
    question,
    options: placedOrder.map((i) => options[i]),
    optionRationales: placedOrder.map((i) => safeRationales[i]),
    answerIndex: targetAnswerIndex,
    explanation: toText(raw.explanation),
  };
}

export async function createQuiz(
  profile: UserProfile,
  session: LearningSession,
): Promise<QuizQuestion[]> {
  const raw = await generateJson<{ questions?: RawQuestion[] }>(
    {
      system: quizPrompt(profile, session),
      turns: [{ role: 'user', text: `Buat 5 latihan soal pemahaman untuk materi "${session.material.title}".` }],
      temperature: 0.8,
    },
    QUIZ_SCHEMA,
  );

  const extraSlot = Math.floor(Math.random() * 4);
  const targetSlots = shuffle([0, 1, 2, 3, extraSlot]);

  const questions = (raw.questions ?? [])
    .slice(0, 5)
    .map((item, idx) => prepareQuestion(item, idx, targetSlots[idx] ?? idx % 4))
    .filter((question): question is QuizQuestion => question !== null);

  if (questions.length < 3) throw new AIServiceError('Soal gagal disusun. Coba lagi.');
  return questions;
}

export interface AttemptAnalysis {
  feedback: string;
  weakConcepts: string[];
  recommendations: Recommendation[];
}

export async function analyzeAttempt(
  profile: UserProfile,
  session: LearningSession,
  questions: QuizQuestion[],
  answers: number[],
): Promise<AttemptAnalysis> {
  const raw = await generateJson<{
    feedback?: string;
    weakConcepts?: unknown;
    recommendations?: Array<Partial<Omit<Recommendation, 'id'>>>;
  }>(
    {
      system: evaluationPrompt(profile, session),
      turns: [{ role: 'user', text: evaluationInput(session, { questions, answers }) }],
      temperature: 0.5,
    },
    EVALUATION_SCHEMA,
  );

  return {
    feedback: toText(raw.feedback),
    weakConcepts: toTextList(raw.weakConcepts).slice(0, 3),
    recommendations: (raw.recommendations ?? [])
      .map((item) => ({
        id: createId('rec'),
        concept: toText(item.concept),
        reason: toText(item.reason),
        topic: toText(item.topic),
        insight: toText(item.insight),
      }))
      .filter((item) => item.concept && item.topic)
      .slice(0, 3),
  };
}
