export type Level = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export const LEVEL_BAND_LABELS: Record<Level, string> = {
  beginner: 'مقدماتی',
  intermediate: 'میانی',
  advanced: 'پیشرفته',
  expert: 'تخصصی',
};

export type LevelId = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type BookStatus = 'authored' | 'outline' | 'planned';

export type Stage = 'understand' | 'analyze' | 'build' | 'verify';

export const STAGES: Stage[] = ['understand', 'analyze', 'build', 'verify'];

export const STAGE_META: Record<Stage, { label: string; short: string; description: string }> = {
  understand: {
    label: 'فهمیدن',
    short: '۰۱',
    description: 'پیش از دست زدن به نحو زبان، مدل ذهنی را بساز.',
  },
  analyze: {
    label: 'تحلیل',
    short: '۰۲',
    description: 'کد را دقیق بخوان، رفتارش را پیش‌بینی کن و نقطه‌های ضعف را پیدا کن.',
  },
  build: {
    label: 'ساختن',
    short: '۰۳',
    description: 'با مفهومی که تازه یاد گرفتی، کد کارکننده بنویس.',
  },
  verify: {
    label: 'اثبات',
    short: '۰۴',
    description: 'فهم را با تمرین‌های نمره‌دار ثابت کن، نه با رد کردن سریع متن.',
  },
};

export type Block =
  | { kind: 'p'; text: string }
  | { kind: 'h'; text: string }
  | { kind: 'list'; ordered?: boolean; items: string[] }
  | { kind: 'code'; code: string; caption?: string }
  | { kind: 'output'; text: string; caption?: string }
  | { kind: 'callout'; tone: 'info' | 'warning' | 'tip' | 'danger'; title: string; text: string }
  | { kind: 'table'; headers: string[]; rows: string[][] }
  | { kind: 'steps'; items: { title: string; text: string }[] };

export interface Chapter {
  id: string;
  number: number;
  title: string;
  summary: string;
  lessonIds: string[];
}

export interface Book {
  id: string;
  number: number;
  title: string;
  tagline: string;
  level: Level;
  levelId: LevelId;
  status: BookStatus;
  summary: string;
  skills: string[];
  chapters: Chapter[];
}

export interface KeyTerm {
  term: string;
  definition: string;
}

export interface WalkthroughLine {
  code: string;
  explanation: string;
}

export interface Walkthrough {
  description: string;
  lines: WalkthroughLine[];
}

export interface CommonMistake {
  mistake: string;
  fix: string;
}

export interface Reference {
  title: string;
  url: string;
  note?: string;
}

export interface CodeExample {
  id: string;
  title: string;
  description?: string;
  code: string;
  expectedOutput?: string;
  editable?: boolean;
}

export interface ExerciseBase {
  id: string;
  type: ExerciseType;
  title: string;
  prompt: string;
  hints: string[];
  solution: string;
  explanation: string;
  /** Independent practice that is not a near-copy of a worked example. */
  independent?: boolean;
}

export type ExerciseType =
  | 'multiple-choice'
  | 'predict-output'
  | 'short-answer'
  | 'code'
  | 'debug';

export type Exercise =
  | (ExerciseBase & {
      type: 'multiple-choice';
      options: string[];
      correctIndex: number;
      /** One explanation per option, including why each distractor is wrong. */
      optionExplanations?: string[];
    })
  | (ExerciseBase & {
      type: 'predict-output';
      code: string;
      expectedOutput: string;
    })
  | (ExerciseBase & {
      type: 'short-answer';
      acceptedAnswers: string[];
    })
  | (ExerciseBase & {
      type: 'code' | 'debug';
      starterCode: string;
      tests: string;
      expectedOutput?: string;
    });

export interface LessonGuide {
  /** A familiar, everyday comparison that carries the core idea. */
  analogy: string;
  keyTerms: KeyTerm[];
  /** Every line of a short program, explained in plain language. */
  walkthrough: Walkthrough;
  commonMistakes: CommonMistake[];
  recap: string[];
  nextSteps: string[];
  references: Reference[];
}

export interface LessonCore {
  id: string;
  bookId: string;
  chapterId: string;
  number: number;
  title: string;
  summary: string;
  level: Level;
  durationMinutes: number;
  objectives: string[];
  prerequisites: string[];
  skills: string[];
  stages: Record<Stage, Block[]>;
  perspectives: {
    beginner: string;
    intermediate: string;
    advanced: string;
  };
  examples: CodeExample[];
  exercises: Exercise[];
  /** زبان محتوای درس؛ متن انگلیسی با lang="en" و جهت LTR ارائه می‌شود. */
  contentLocale?: 'fa' | 'en';
}

export interface Lesson extends LessonCore, LessonGuide {}
