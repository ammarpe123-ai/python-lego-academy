import type { Stage } from '../../../types';

/** ترجمهٔ یک بلوک متن؛ برای بلوک کد/خروجی فقط می‌توان عنوان را ترجمه کرد. */
export type BlockTranslation =
  | { text: string }
  | { items: string[] }
  | { title: string; text: string }
  | { headers: string[]; rows: string[][] }
  | { items: { title: string; text: string }[] }
  | { caption: string }
  | null;

export interface ExerciseTranslation {
  title: string;
  prompt: string;
  hints?: string[];
  explanation?: string;
  solution?: string;
  options?: string[];
  optionExplanations?: string[];
  acceptedAnswers?: string[];
}

export interface GuideTranslation {
  analogy: string;
  keyTerms?: { term: string; definition: string }[];
  walkthroughDescription?: string;
  walkthroughExplanations?: string[];
  commonMistakes: { mistake: string; fix: string }[];
  recap: string[];
  nextSteps: string[];
  references?: { title: string; url: string; note?: string }[];
}

export interface LessonTranslation {
  title: string;
  summary: string;
  objectives: string[];
  skills?: string[];
  stages: Record<Stage, BlockTranslation[]>;
  perspectives: Record<'beginner' | 'intermediate' | 'advanced', string>;
  examples?: Record<string, { title?: string; description?: string }>;
  exercises: Record<string, ExerciseTranslation>;
  guide: GuideTranslation;
}
