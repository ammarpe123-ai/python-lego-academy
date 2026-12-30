import type { Exercise, ExerciseType, Lesson } from '../types';
import {
  getExerciseAttempts,
  getLessonProgress,
  isExercisePassed,
  type ProgressState,
} from './progress';

export const MASTERY_PASS_MARK = 100;

export interface AssessmentItem {
  exercise: Exercise;
  passed: boolean;
  attempts: number;
  status: 'not-attempted' | 'attempted' | 'passed';
  independent: boolean;
}

export interface AssessmentTypeSummary {
  type: ExerciseType;
  total: number;
  passed: number;
}

export interface AssessmentSummary {
  lessonId: string;
  items: AssessmentItem[];
  total: number;
  passed: number;
  attempted: number;
  percent: number;
  passMark: number;
  mastered: boolean;
  byType: AssessmentTypeSummary[];
  missed: AssessmentItem[];
  nextAction: string;
}

const EXERCISE_TYPES: ExerciseType[] = [
  'multiple-choice',
  'predict-output',
  'short-answer',
  'code',
  'debug',
];

export function getAssessment(lesson: Lesson, state: ProgressState): AssessmentSummary {
  const items: AssessmentItem[] = lesson.exercises.map((exercise) => {
    const passed = isExercisePassed(state, lesson.id, exercise.id);
    const attempts = getExerciseAttempts(state, lesson.id, exercise.id);
    return {
      exercise,
      passed,
      attempts,
      status: passed ? 'passed' : attempts > 0 ? 'attempted' : 'not-attempted',
      independent: exercise.independent === true,
    };
  });

  const total = items.length;
  const passed = items.filter((item) => item.passed).length;
  const attempted = items.filter((item) => item.attempts > 0).length;
  const percent = total === 0 ? 0 : Math.round((passed / total) * 100);
  const mastered = total > 0 && passed === total;
  const missed = items.filter((item) => !item.passed);

  const byType = EXERCISE_TYPES.map((type) => {
    const ofType = items.filter((item) => item.exercise.type === type);
    return {
      type,
      total: ofType.length,
      passed: ofType.filter((item) => item.passed).length,
    };
  }).filter((entry) => entry.total > 0);

  const nextAction = mastered
    ? 'Every exercise has passed. Re-explain the key idea in your own words, then continue to the next lesson.'
    : missed.length === 0
      ? 'No exercises are available for this lesson yet.'
      : `Retry "${missed[0]!.exercise.title}" first. It is the earliest exercise without a pass.`;

  return {
    lessonId: lesson.id,
    items,
    total,
    passed,
    attempted,
    percent,
    passMark: MASTERY_PASS_MARK,
    mastered,
    byType,
    missed,
    nextAction,
  };
}

export function isAssessmentPassed(summary: AssessmentSummary): boolean {
  return summary.total > 0 && summary.percent >= summary.passMark;
}

/** Reading progress is separate from assessment evidence. */
export function getRevisionAdvice(lesson: Lesson, state: ProgressState): string {
  const summary = getAssessment(lesson, state);
  const progress = getLessonProgress(state, lesson.id);

  if (summary.mastered && progress.readingComplete) {
    return 'Reading and assessment are both complete. Teach the idea to someone else to lock it in.';
  }
  if (summary.mastered) {
    return 'All exercises pass, but not every reading stage is marked complete. Finish the stages, then revisit the recap.';
  }
  if (progress.readingComplete) {
    return `${summary.missed.length} exercise${summary.missed.length === 1 ? '' : 's'} still need a pass. Re-read the line-by-line walkthrough, then retry without opening the solution.`;
  }
  return 'Read the walkthrough and common mistakes first, then attempt the exercises. Guessing before reading wastes attempts.';
}
