import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { ChatMessage, LearningSession, QuizAttempt, UserProfile } from '../types';
import { storage } from '../lib/storage';
import { createId, nowIso } from '../lib/utils';
import {
  analyzeAttempt,
  createMaterial,
  createQuiz,
  explainAgain as requestExplanation,
  replyAsTutor,
  type AttemptAnalysis,
} from '../services/learning';
import { LearningContext, type LearningContextValue } from './learning-context';

export function LearningProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(storage.loadProfile);
  const [sessions, setSessions] = useState<LearningSession[]>(storage.loadSessions);

  const profileRef = useRef(profile);
  const sessionsRef = useRef(sessions);

  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);

  useEffect(() => {
    sessionsRef.current = sessions;
    storage.saveSessions(sessions);
  }, [sessions]);

  const requireProfile = (): UserProfile => {
    if (!profileRef.current) throw new Error('Profile is not set');
    return profileRef.current;
  };

  const requireSession = (sessionId: string): LearningSession => {
    const session = sessionsRef.current.find((item) => item.id === sessionId);
    if (!session) throw new Error('Session not found');
    return session;
  };

  const updateSession = (sessionId: string, updater: (session: LearningSession) => LearningSession) => {
    setSessions((prev) =>
      prev.map((session) =>
        session.id === sessionId ? { ...updater(session), updatedAt: nowIso() } : session,
      ),
    );
  };

  const value: LearningContextValue = {
    profile,
    sessions,

    saveProfile(nextProfile) {
      profileRef.current = nextProfile;
      setProfile(nextProfile);
      storage.saveProfile(nextProfile);
    },

    async createSession(input) {
      const material = await createMaterial(input, requireProfile());
      const timestamp = nowIso();
      const session: LearningSession = {
        id: createId('session'),
        input,
        material,
        explanations: [],
        messages: [],
        quiz: null,
        attempts: [],
        createdAt: timestamp,
        updatedAt: timestamp,
      };
      sessionsRef.current = [session, ...sessionsRef.current];
      setSessions((prev) => [session, ...prev]);
      return session;
    },

    deleteSession(sessionId) {
      setSessions((prev) => prev.filter((session) => session.id !== sessionId));
    },

    clearSessions() {
      setSessions([]);
    },

    clearMessages(sessionId) {
      updateSession(sessionId, (session) => ({ ...session, messages: [] }));
    },

    async explainAgain(sessionId, approach) {
      const content = await requestExplanation(requireProfile(), requireSession(sessionId), approach);
      updateSession(sessionId, (session) => ({
        ...session,
        explanations: [
          { id: createId('exp'), approach, content, createdAt: nowIso() },
          ...session.explanations,
        ],
      }));
    },

    async sendMessage(sessionId, text) {
      const session = requireSession(sessionId);
      const userMessage: ChatMessage = {
        id: createId('msg'),
        role: 'user',
        content: text,
        createdAt: nowIso(),
      };
      const history = [...session.messages, userMessage];

      updateSession(sessionId, (current) => ({ ...current, messages: [...current.messages, userMessage] }));

      try {
        const reply = await replyAsTutor(requireProfile(), session, history);
        const modelMessage: ChatMessage = {
          id: createId('msg'),
          role: 'model',
          content: reply,
          createdAt: nowIso(),
        };
        updateSession(sessionId, (current) => ({ ...current, messages: [...current.messages, modelMessage] }));
      } catch (error) {
        updateSession(sessionId, (current) => ({
          ...current,
          messages: current.messages.filter((message) => message.id !== userMessage.id),
        }));
        throw error;
      }
    },

    async generateQuiz(sessionId) {
      const questions = await createQuiz(requireProfile(), requireSession(sessionId));
      updateSession(sessionId, (session) => ({
        ...session,
        quiz: { id: createId('quiz'), questions, createdAt: nowIso() },
      }));
    },

    async submitQuiz(sessionId, answers) {
      const session = requireSession(sessionId);
      const quiz = session.quiz;
      if (!quiz) throw new Error('No active quiz');

      const correctCount = quiz.questions.filter((question, index) => answers[index] === question.answerIndex).length;
      const total = quiz.questions.length;

      let analysis: AttemptAnalysis;
      try {
        analysis = await analyzeAttempt(requireProfile(), session, quiz.questions, answers);
      } catch {
        analysis = {
          feedback: '',
          weakConcepts: quiz.questions
            .filter((question, index) => answers[index] !== question.answerIndex)
            .map((question) => question.concept),
          recommendations: [],
        };
      }

      const attempt: QuizAttempt = {
        id: createId('attempt'),
        quizId: quiz.id,
        questions: quiz.questions,
        answers,
        score: Math.round((correctCount / total) * 100),
        correctCount,
        total,
        ...analysis,
        completedAt: nowIso(),
      };

      updateSession(sessionId, (current) => ({
        ...current,
        quiz: null,
        attempts: [...current.attempts, attempt],
      }));
    },
  };

  return <LearningContext.Provider value={value}>{children}</LearningContext.Provider>;
}
