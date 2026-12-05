export type EducationLevel = 'TK' | 'SD' | 'SMP' | 'SMA / SMK' | 'Lulus / Umum';

export type SeaAvatarId = 'whale' | 'penguin' | 'octopus' | 'turtle' | 'jellyfish' | 'dolphin' | 'pufferfish' | 'seal' | 'crab' | 'starfish' | 'clownfish' | 'otter';

export interface UserProfile {
  name: string;
  age: number;
  educationLevel: EducationLevel;
  avatar?: SeaAvatarId;
  createdAt: string;
}

export interface MaterialSection {
  heading: string;
  body: string;
}

export interface LearningMaterial {
  title: string;
  summary: string;
  introduction: string;
  definition: string;
  explanation: MaterialSection[];
  howItWorks: string;
  analogy: string;
  examples: string[];
  keyPoints: string[];
  suggestedQuestions?: string[];
}

export type ExplainApproach = 'simpler' | 'analogy' | 'stepByStep' | 'realExample' | 'deeper';

export interface Explanation {
  id: string;
  approach: ExplainApproach;
  content: string;
  createdAt: string;
}

export type ChatRole = 'user' | 'model';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string;
}

export type QuestionType = 'function' | 'mechanism' | 'comparison' | 'analysis' | 'application';

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  concept: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  optionRationales: string[];
}

export interface Quiz {
  id: string;
  questions: QuizQuestion[];
  createdAt: string;
}

export interface Recommendation {
  id: string;
  concept: string;
  reason: string;
  topic: string;
  insight: string;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  questions: QuizQuestion[];
  answers: number[];
  score: number;
  correctCount: number;
  total: number;
  feedback: string;
  weakConcepts: string[];
  recommendations: Recommendation[];
  completedAt: string;
}

export interface LearningSession {
  id: string;
  input: string;
  material: LearningMaterial;
  explanations: Explanation[];
  messages: ChatMessage[];
  quiz: Quiz | null;
  attempts: QuizAttempt[];
  createdAt: string;
  updatedAt: string;
}
