import type { LearningSession, QuizAttempt } from '../types';

export function getLatestAttempt(session: LearningSession): QuizAttempt | null {
  return session.attempts.at(-1) ?? null;
}

export interface AverageScore {
  value: number | null;
  materialCount: number;
}

export function getAverageScore(sessions: readonly LearningSession[]): AverageScore {
  const scores = sessions
    .map(getLatestAttempt)
    .filter((attempt): attempt is QuizAttempt => attempt !== null)
    .map((attempt) => attempt.score);

  if (scores.length === 0) return { value: null, materialCount: 0 };

  const total = scores.reduce((sum, score) => sum + score, 0);
  return { value: Math.round(total / scores.length), materialCount: scores.length };
}

export function getTotalAttempts(sessions: readonly LearningSession[]): number {
  return sessions.reduce((sum, session) => sum + session.attempts.length, 0);
}
