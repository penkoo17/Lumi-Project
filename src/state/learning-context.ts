import { createContext, useContext } from 'react';
import type { ExplainApproach, LearningSession, UserProfile } from '../types';

export interface LearningContextValue {
  profile: UserProfile | null;
  sessions: LearningSession[];
  saveProfile: (profile: UserProfile) => void;
  createSession: (input: string) => Promise<LearningSession>;
  deleteSession: (sessionId: string) => void;
  clearSessions: () => void;
  clearMessages: (sessionId: string) => void;
  explainAgain: (sessionId: string, approach: ExplainApproach) => Promise<void>;
  sendMessage: (sessionId: string, text: string) => Promise<void>;
  generateQuiz: (sessionId: string) => Promise<void>;
  submitQuiz: (sessionId: string, answers: number[]) => Promise<void>;
}

export const LearningContext = createContext<LearningContextValue | null>(null);

export function useLearning(): LearningContextValue {
  const context = useContext(LearningContext);
  if (!context) throw new Error('useLearning must be used within LearningProvider');
  return context;
}
