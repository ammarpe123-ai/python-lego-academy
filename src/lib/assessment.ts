import type { Exercise, ExerciseType, Lesson } from '../types';
import { faNum } from '../i18n/fa';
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
    ? 'همهٔ تمرین‌ها پاس شده‌اند. ایدهٔ اصلی را با جمله‌های خودت دوباره توضیح بده، سپس به درس بعد برو.'
    : missed.length === 0
      ? 'هنوز تمرینی برای این درس در دسترس نیست.'
      : `اول «${missed[0]!.exercise.title}» را دوباره امتحان کن؛ این زودترین تمرین بدون پاس است.`;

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
    return 'خواندن و ارزیابی هر دو کامل‌اند. ایده را به کس دیگری آموزش بده تا تثبیت شود.';
  }
  if (summary.mastered) {
    return 'همهٔ تمرین‌ها پاس شده‌اند، اما همهٔ مراحل خواندن علامت‌گذاری نشده‌اند. مرحله‌ها را تمام کن و بعد به جمع‌بندی برگرد.';
  }
  if (progress.readingComplete) {
    return `${faNum(summary.missed.length)} تمرین هنوز به پاس نیاز دارد. راهنمای خط‌به‌خط را دوباره بخوان، سپس بدون باز کردن پاسخ تلاش کن.`;
  }
  return 'اول راهنمای خط‌به‌خط و اشتباه‌های رایج را بخوان، بعد تمرین‌ها را امتحان کن. حدس زدن پیش از خواندن، تلاش‌ها را هدر می‌دهد.';
}
