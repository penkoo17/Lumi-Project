import type { EducationLevel, ExplainApproach, QuestionType } from '../types';

export const EDUCATION_LEVELS: ReadonlyArray<{ value: EducationLevel; description: string }> = [
  { value: 'TK', description: 'Taman kanak-kanak' },
  { value: 'SD', description: 'Sekolah dasar' },
  { value: 'SMP', description: 'Sekolah menengah pertama' },
  { value: 'SMA / SMK', description: 'Sekolah menengah atas atau kejuruan' },
  { value: 'Lulus / Umum', description: 'Mahasiswa, pekerja, atau umum' },
];

export const EXPLAIN_APPROACHES: ReadonlyArray<{ value: ExplainApproach; label: string }> = [
  { value: 'simpler', label: 'Lebih simpel' },
  { value: 'analogy', label: 'Pakai analogi' },
  { value: 'stepByStep', label: 'Pelan-pelan bertahap' },
  { value: 'realExample', label: 'Contoh nyata' },
  { value: 'deeper', label: 'Bahas lebih dalam' },
];

export const QUESTION_TYPES: readonly QuestionType[] = [
  'function',
  'mechanism',
  'comparison',
  'analysis',
  'application',
];

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  function: 'Fungsi',
  mechanism: 'Cara kerja',
  comparison: 'Perbedaan konsep',
  analysis: 'Analisis masalah',
  application: 'Penerapan',
};
