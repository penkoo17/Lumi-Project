import type { LearningSession, UserProfile } from '../types';

const KEYS = {
  profile: 'lumi.profile.v1',
  sessions: 'lumi.sessions.v1',
} as const;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    return;
  }
}

export const storage = {
  loadProfile: (): UserProfile | null => read<UserProfile | null>(KEYS.profile, null),
  saveProfile: (profile: UserProfile): void => write(KEYS.profile, profile),
  loadSessions: (): LearningSession[] => read<LearningSession[]>(KEYS.sessions, []),
  saveSessions: (sessions: LearningSession[]): void => write(KEYS.sessions, sessions),
};
