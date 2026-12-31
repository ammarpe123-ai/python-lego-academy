import { STAGES, type Lesson, type Stage } from '../types';
import type { StorageLike } from './storage';

export const PROGRESS_KEY = 'python-bricks.progress.v1';
export const PROGRESS_VERSION = 1;

export interface LessonProgress {
  stages: Stage[];
  attempts: Record<string, number>;
  passed: Record<string, boolean>;
  mastery: boolean;
  readingComplete: boolean;
  lastOpenedAt?: string;
  masteredAt?: string;
}

export interface ProgressState {
  version: number;
  lessons: Record<string, LessonProgress>;
  createdAt: string;
  updatedAt: string;
}

export type LessonStatus = 'not-started' | 'reading' | 'practiced' | 'mastered';

export function emptyLessonProgress(): LessonProgress {
  return {
    stages: [],
    attempts: {},
    passed: {},
    mastery: false,
    readingComplete: false,
  };
}

export function emptyProgress(now = new Date().toISOString()): ProgressState {
  return {
    version: PROGRESS_VERSION,
    lessons: {},
    createdAt: now,
    updatedAt: now,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStage(value: unknown): value is Stage {
  return typeof value === 'string' && (STAGES as string[]).includes(value);
}

function sanitiseLessonProgress(raw: unknown): LessonProgress {
  if (!isRecord(raw)) return emptyLessonProgress();

  const stages = Array.isArray(raw.stages) ? raw.stages.filter(isStage) : [];
  const attempts: Record<string, number> = {};
  if (isRecord(raw.attempts)) {
    for (const [key, value] of Object.entries(raw.attempts)) {
      if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
        attempts[key] = Math.floor(value);
      }
    }
  }

  const passed: Record<string, boolean> = {};
  if (isRecord(raw.passed)) {
    for (const [key, value] of Object.entries(raw.passed)) {
      if (value === true) passed[key] = true;
    }
  }

  const uniqueStages = Array.from(new Set(stages));
  return {
    stages: uniqueStages,
    attempts,
    passed,
    mastery: raw.mastery === true,
    readingComplete: STAGES.every((stage) => uniqueStages.includes(stage)),
    lastOpenedAt: typeof raw.lastOpenedAt === 'string' ? raw.lastOpenedAt : undefined,
    masteredAt: typeof raw.masteredAt === 'string' ? raw.masteredAt : undefined,
  };
}

export function sanitiseProgress(raw: unknown, now = new Date().toISOString()): ProgressState {
  if (!isRecord(raw)) return emptyProgress(now);

  const lessons: Record<string, LessonProgress> = {};
  if (isRecord(raw.lessons)) {
    for (const [lessonId, value] of Object.entries(raw.lessons)) {
      lessons[lessonId] = sanitiseLessonProgress(value);
    }
  }

  return {
    version: PROGRESS_VERSION,
    lessons,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : now,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : now,
  };
}

export interface LoadResult {
  state: ProgressState;
  error?: string;
  recovered: boolean;
}

export function loadProgress(storage: StorageLike, now = new Date().toISOString()): LoadResult {
  try {
    const text = storage.getItem(PROGRESS_KEY);
    if (!text) return { state: emptyProgress(now), recovered: false };

    const parsed: unknown = JSON.parse(text);
    if (!isRecord(parsed)) {
      return {
        state: emptyProgress(now),
        recovered: true,
        error: 'پیشرفت ذخیره‌شده شیء معتبری نبود. از نو شروع می‌شود.',
      };
    }
    if (parsed.version !== PROGRESS_VERSION) {
      return {
        state: emptyProgress(now),
        recovered: true,
        error: 'پیشرفت ذخیره‌شده قالب قدیمی‌تری داشت و قابل مهاجرت نبود. از نو شروع می‌شود.',
      };
    }
    return { state: sanitiseProgress(parsed, now), recovered: false };
  } catch (error) {
    return {
      state: emptyProgress(now),
      recovered: true,
      error:
        error instanceof Error
          ? `خواندن پیشرفت ذخیره‌شده ممکن نشد: ${error.message}`
          : 'خواندن پیشرفت ذخیره‌شده ممکن نشد.',
    };
  }
}

export interface SaveResult {
  ok: boolean;
  error?: string;
}

export function saveProgress(state: ProgressState, storage: StorageLike): SaveResult {
  try {
    storage.setItem(PROGRESS_KEY, JSON.stringify(state));
    return { ok: true };
  } catch (error) {
    const message =
      error instanceof Error && error.name === 'QuotaExceededError'
        ? 'حافظهٔ مرورگر پر است. پیشرفت فقط برای این زبانه نگه داشته می‌شود.'
        : 'ذخیرهٔ پیشرفت در این مرورگر ممکن نشد. پیشرفت فقط برای این زبانه نگه داشته می‌شود.';
    return { ok: false, error: message };
  }
}

export function clearProgress(storage: StorageLike): SaveResult {
  try {
    storage.removeItem(PROGRESS_KEY);
    return { ok: true };
  } catch {
    return { ok: false, error: 'پاک کردن پیشرفت ذخیره‌شده ممکن نشد.' };
  }
}

function ensureLesson(state: ProgressState, lessonId: string): LessonProgress {
  return state.lessons[lessonId] ?? emptyLessonProgress();
}

export function openLesson(
  state: ProgressState,
  lessonId: string,
  now = new Date().toISOString(),
): ProgressState {
  const current = ensureLesson(state, lessonId);
  return {
    ...state,
    lessons: {
      ...state.lessons,
      [lessonId]: { ...current, lastOpenedAt: now },
    },
    updatedAt: now,
  };
}

export function markStageComplete(
  state: ProgressState,
  lessonId: string,
  stage: Stage,
  now = new Date().toISOString(),
): ProgressState {
  const current = ensureLesson(state, lessonId);
  if (current.stages.includes(stage)) return state;

  const stages = [...current.stages, stage];
  return {
    ...state,
    lessons: {
      ...state.lessons,
      [lessonId]: {
        ...current,
        stages,
        readingComplete: STAGES.every((candidate) => stages.includes(candidate)),
      },
    },
    updatedAt: now,
  };
}

export function recordExerciseAttempt(
  state: ProgressState,
  lesson: Lesson,
  exerciseId: string,
  passed: boolean,
  now = new Date().toISOString(),
): ProgressState {
  if (!lesson.exercises.some((exercise) => exercise.id === exerciseId)) return state;

  const current = ensureLesson(state, lesson.id);
  const attempts = {
    ...current.attempts,
    [exerciseId]: (current.attempts[exerciseId] ?? 0) + 1,
  };
  const passedMap = passed
    ? { ...current.passed, [exerciseId]: true }
    : { ...current.passed };

  const mastery =
    lesson.exercises.length > 0 &&
    lesson.exercises.every((exercise) => passedMap[exercise.id] === true);

  const next: LessonProgress = {
    ...current,
    attempts,
    passed: passedMap,
    mastery,
    masteredAt: mastery ? (current.masteredAt ?? now) : undefined,
  };

  return {
    ...state,
    lessons: { ...state.lessons, [lesson.id]: next },
    updatedAt: now,
  };
}

export function resetLesson(
  state: ProgressState,
  lessonId: string,
  now = new Date().toISOString(),
): ProgressState {
  const lessons = { ...state.lessons };
  delete lessons[lessonId];
  return { ...state, lessons, updatedAt: now };
}

export function resetAllProgress(now = new Date().toISOString()): ProgressState {
  return emptyProgress(now);
}

export function getLessonProgress(state: ProgressState, lessonId: string): LessonProgress {
  return state.lessons[lessonId] ?? emptyLessonProgress();
}

export function isLessonMastered(state: ProgressState, lesson: Lesson): boolean {
  const progress = getLessonProgress(state, lesson.id);
  return (
    lesson.exercises.length > 0 &&
    lesson.exercises.every((exercise) => progress.passed[exercise.id] === true)
  );
}

export function getLessonStatus(state: ProgressState, lesson: Lesson): LessonStatus {
  const progress = getLessonProgress(state, lesson.id);
  if (isLessonMastered(state, lesson)) return 'mastered';
  const stats = getExerciseStats(state, lesson);
  if (stats.passed > 0 || stats.attempted > 0) return 'practiced';
  if (progress.stages.length > 0) return 'reading';
  return 'not-started';
}

export interface ExerciseStats {
  passed: number;
  total: number;
  attempted: number;
  percent: number;
}

export function getExerciseStats(state: ProgressState, lesson: Lesson): ExerciseStats {
  const progress = getLessonProgress(state, lesson.id);
  const total = lesson.exercises.length;
  const passed = lesson.exercises.filter((exercise) => progress.passed[exercise.id]).length;
  const attempted = lesson.exercises.filter((exercise) => (progress.attempts[exercise.id] ?? 0) > 0).length;
  return {
    passed,
    total,
    attempted,
    percent: total === 0 ? 0 : Math.round((passed / total) * 100),
  };
}

export function getExerciseAttempts(
  state: ProgressState,
  lessonId: string,
  exerciseId: string,
): number {
  return getLessonProgress(state, lessonId).attempts[exerciseId] ?? 0;
}

export function isExercisePassed(
  state: ProgressState,
  lessonId: string,
  exerciseId: string,
): boolean {
  return getLessonProgress(state, lessonId).passed[exerciseId] === true;
}

export interface LessonCompletion {
  lesson: Lesson;
  status: LessonStatus;
  exercises: ExerciseStats;
  readingComplete: boolean;
}

export function getLessonCompletion(state: ProgressState, lesson: Lesson): LessonCompletion {
  return {
    lesson,
    status: getLessonStatus(state, lesson),
    exercises: getExerciseStats(state, lesson),
    readingComplete: getLessonProgress(state, lesson.id).readingComplete,
  };
}

export function countPassedExercises(state: ProgressState, lessons: Lesson[]): number {
  return lessons.reduce((sum, lesson) => sum + getExerciseStats(state, lesson).passed, 0);
}

export function countMasteredLessons(state: ProgressState, lessons: Lesson[]): number {
  return lessons.filter((lesson) => isLessonMastered(state, lesson)).length;
}

export function countReadingComplete(state: ProgressState, lessons: Lesson[]): number {
  return lessons.filter((lesson) => getLessonProgress(state, lesson.id).readingComplete).length;
}

export function findNextLesson(lessons: Lesson[], state: ProgressState): Lesson | undefined {
  return lessons.find((lesson) => getLessonStatus(state, lesson) !== 'mastered');
}
