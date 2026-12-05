export type View =
  | { name: 'home' }
  | { name: 'write' }
  | { name: 'voice' }
  | { name: 'history' }
  | { name: 'profile' }
  | { name: 'session'; sessionId: string; startInQuiz?: boolean }
  | { name: 'creating'; input: string };
