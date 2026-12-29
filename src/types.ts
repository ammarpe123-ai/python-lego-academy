export type Level = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export type BookStatus = 'authored' | 'outline' | 'planned';

export type Stage = 'understand' | 'analyze' | 'build' | 'verify';

export const STAGES: Stage[] = ['understand', 'analyze', 'build', 'verify'];

export const STAGE_META: Record<Stage, { label: string; short: string; description: string }> = {
  understand: {
    label: 'Understand',
    short: '01',
    description: 'Build the mental model before touching syntax.',
  },
  analyze: {
    label: 'Analyze',
    short: '02',
    description: 'Read code closely, predict behaviour, and find weak spots.',
  },
  build: {
    label: 'Build',
    short: '03',
    description: 'Write working code with the concept you just learned.',
  },
  verify: {
    label: 'Verify',
    short: '04',
    description: 'Prove understanding with graded exercises, not by skimming.',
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
  status: BookStatus;
  summary: string;
  skills: string[];
  chapters: Chapter[];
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

export interface Lesson {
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
}
