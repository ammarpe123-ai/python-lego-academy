import { describe, expect, it } from 'vitest';
import type { Lesson } from '../types';
import {
  emptyProgress,
  findNextLesson,
  getExerciseStats,
  getLessonStatus,
  loadProgress,
  markStageComplete,
  openLesson,
  recordExerciseAttempt,
  resetLesson,
  saveProgress,
  sanitiseProgress,
  PROGRESS_KEY,
  type ProgressState,
} from '../lib/progress';
import { createMemoryStorage, type StorageLike } from '../lib/storage';

function makeLesson(exerciseCount = 2): Lesson {
  return {
    id: 'test-lesson',
    bookId: 'test-book',
    chapterId: 'test-chapter',
    number: 1,
    title: 'Test Lesson',
    summary: 'Summary',
    level: 'beginner',
    durationMinutes: 10,
    objectives: [],
    prerequisites: [],
    skills: ['Testing'],
    analogy: 'A familiar comparison for the test lesson.',
    keyTerms: [{ term: 'Term', definition: 'A definition used by the test.' }],
    walkthrough: {
      description: 'A walkthrough used by the test.',
      lines: [{ code: 'x = 1', explanation: 'Bind x to one.' }],
    },
    commonMistakes: [{ mistake: 'A mistake.', fix: 'A fix.' }],
    recap: ['A recap line.'],
    nextSteps: ['A next step.'],
    references: [{ title: 'Python docs', url: 'https://docs.python.org/3/' }],
    stages: { understand: [], analyze: [], build: [], verify: [] },
    perspectives: { beginner: '', intermediate: '', advanced: '' },
    examples: [],
    exercises: Array.from({ length: exerciseCount }, (_, index) => ({
      id: `e${index + 1}`,
      type: 'short-answer' as const,
      title: `Exercise ${index + 1}`,
      prompt: 'Prompt',
      hints: ['Hint'],
      solution: 'Solution',
      explanation: 'Explanation',
      acceptedAnswers: ['answer'],
    })),
  };
}

const NOW = '2026-01-01T00:00:00.000Z';

function masterLesson(lesson: Lesson, state: ProgressState): ProgressState {
  return lesson.exercises.reduce(
    (next, exercise) => recordExerciseAttempt(next, lesson, exercise.id, true, NOW),
    state,
  );
}

describe('progress engine', () => {
  it('starts empty and does not award reading or mastery on open', () => {
    const lesson = makeLesson();
    const state = openLesson(emptyProgress(NOW), lesson.id, NOW);
    const progress = state.lessons[lesson.id];

    expect(progress).toBeDefined();
    expect(progress?.stages).toEqual([]);
    expect(progress?.readingComplete).toBe(false);
    expect(progress?.mastery).toBe(false);
    expect(getLessonStatus(state, lesson)).toBe('not-started');
  });

  it('marks reading complete only after all four stages', () => {
    const lesson = makeLesson();
    let state = emptyProgress(NOW);

    state = markStageComplete(state, lesson.id, 'understand', NOW);
    state = markStageComplete(state, lesson.id, 'analyze', NOW);
    state = markStageComplete(state, lesson.id, 'build', NOW);
    expect(state.lessons[lesson.id]?.readingComplete).toBe(false);

    state = markStageComplete(state, lesson.id, 'verify', NOW);
    expect(state.lessons[lesson.id]?.readingComplete).toBe(true);
    expect(state.lessons[lesson.id]?.mastery).toBe(false);
    expect(getLessonStatus(state, lesson)).toBe('reading');
  });

  it('is idempotent when the same stage is marked twice', () => {
    const lesson = makeLesson();
    const first = markStageComplete(emptyProgress(NOW), lesson.id, 'understand', NOW);
    const second = markStageComplete(first, lesson.id, 'understand', NOW);
    expect(second).toBe(first);
  });

  it('tracks attempts and awards mastery only when every exercise passes', () => {
    const lesson = makeLesson(2);
    let state = emptyProgress(NOW);

    state = recordExerciseAttempt(state, lesson, 'e1', false, NOW);
    expect(state.lessons[lesson.id]?.attempts.e1).toBe(1);
    expect(state.lessons[lesson.id]?.passed.e1).toBeUndefined();
    expect(state.lessons[lesson.id]?.mastery).toBe(false);

    state = recordExerciseAttempt(state, lesson, 'e1', true, NOW);
    expect(state.lessons[lesson.id]?.passed.e1).toBe(true);
    expect(state.lessons[lesson.id]?.mastery).toBe(false);

    state = recordExerciseAttempt(state, lesson, 'e2', true, NOW);
    expect(state.lessons[lesson.id]?.mastery).toBe(true);
    expect(state.lessons[lesson.id]?.masteredAt).toBe(NOW);
    expect(getLessonStatus(state, lesson)).toBe('mastered');
    expect(getExerciseStats(state, lesson)).toEqual({
      passed: 2,
      total: 2,
      attempted: 2,
      percent: 100,
    });
  });

  it('treats a failed attempt as practice without awarding a pass', () => {
    const lesson = makeLesson(1);
    const state = recordExerciseAttempt(emptyProgress(NOW), lesson, 'e1', false, NOW);
    expect(getLessonStatus(state, lesson)).toBe('practiced');
    expect(state.lessons[lesson.id]?.passed).toEqual({});
    expect(state.lessons[lesson.id]?.mastery).toBe(false);
  });

  it('derives mastery from passes even when the cached flag is stale', () => {
    const lesson = makeLesson(1);
    let state = recordExerciseAttempt(emptyProgress(NOW), lesson, 'e1', true, NOW);
    state = {
      ...state,
      lessons: {
        ...state.lessons,
        [lesson.id]: { ...state.lessons[lesson.id]!, mastery: false },
      },
    };

    expect(getLessonStatus(state, lesson)).toBe('mastered');
  });

  it('does not trust a stored mastery flag without exercise passes', () => {
    const lesson = makeLesson(1);
    const state = sanitiseProgress(
      {
        version: 1,
        lessons: {
          [lesson.id]: {
            stages: [],
            attempts: {},
            passed: {},
            mastery: true,
            readingComplete: true,
          },
        },
      },
      NOW,
    );

    expect(state.lessons[lesson.id]?.readingComplete).toBe(false);
    expect(getLessonStatus(state, lesson)).toBe('not-started');
  });

  it('returns the first unmastered lesson and no lesson when all are mastered', () => {
    const first = makeLesson(1);
    const second = { ...makeLesson(1), id: 'second', number: 2 };
    let state = masterLesson(first, emptyProgress(NOW));
    expect(findNextLesson([first, second], state)?.id).toBe('second');

    state = masterLesson(second, state);
    expect(findNextLesson([first, second], state)).toBeUndefined();
  });

  it('does not award mastery to a lesson with no exercises', () => {
    const lesson = makeLesson(0);
    const state = recordExerciseAttempt(emptyProgress(NOW), lesson, 'missing', true, NOW);
    expect(state.lessons[lesson.id]?.mastery ?? false).toBe(false);
  });

  it('ignores stored pass and attempt keys that do not belong to the lesson', () => {
    const lesson = makeLesson(1);
    const state = sanitiseProgress(
      {
        version: 1,
        lessons: {
          [lesson.id]: {
            stages: [],
            attempts: { forged: 3 },
            passed: { forged: true },
            mastery: false,
            readingComplete: false,
          },
        },
      },
      NOW,
    );

    expect(getExerciseStats(state, lesson).passed).toBe(0);
    expect(getExerciseStats(state, lesson).attempted).toBe(0);
    expect(getLessonStatus(state, lesson)).toBe('not-started');
  });

  it('ignores attempts for exercise ids that are not part of the lesson', () => {
    const lesson = makeLesson(1);
    const initial = emptyProgress(NOW);
    const state = recordExerciseAttempt(initial, lesson, 'missing', true, NOW);
    expect(state).toBe(initial);
    expect(state.lessons[lesson.id]).toBeUndefined();
  });

  it('keeps a previously passed exercise passed after a later failure', () => {
    const lesson = makeLesson(1);
    let state = recordExerciseAttempt(emptyProgress(NOW), lesson, 'e1', true, NOW);
    state = recordExerciseAttempt(state, lesson, 'e1', false, NOW);
    expect(state.lessons[lesson.id]?.passed.e1).toBe(true);
    expect(state.lessons[lesson.id]?.attempts.e1).toBe(2);
    expect(state.lessons[lesson.id]?.mastery).toBe(true);
  });

  it('resets one lesson without touching others', () => {
    const lesson = makeLesson(1);
    let state = recordExerciseAttempt(emptyProgress(NOW), lesson, 'e1', true, NOW);
    state = openLesson(state, 'other-lesson', NOW);
    state = resetLesson(state, lesson.id, NOW);
    expect(state.lessons[lesson.id]).toBeUndefined();
    expect(state.lessons['other-lesson']).toBeDefined();
  });

  it('sanitises unknown and malformed progress data', () => {
    const state = sanitiseProgress(
      {
        version: 1,
        lessons: {
          good: {
            stages: ['understand', 'nonsense', 'verify'],
            attempts: { e1: 2, e2: -4, e3: 'many' },
            passed: { e1: true, e2: false, e3: 'yes' },
            mastery: 'yes',
            readingComplete: 1,
          },
        },
      },
      NOW,
    );

    expect(state.lessons.good?.stages).toEqual(['understand', 'verify']);
    expect(state.lessons.good?.attempts).toEqual({ e1: 2 });
    expect(state.lessons.good?.passed).toEqual({ e1: true });
    expect(state.lessons.good?.mastery).toBe(false);
    expect(state.lessons.good?.readingComplete).toBe(false);
  });

  it('recovers from corrupt saved JSON', () => {
    const storage = createMemoryStorage();
    storage.setItem(PROGRESS_KEY, '{not json');
    const result = loadProgress(storage, NOW);
    expect(result.recovered).toBe(true);
    expect(result.error).toContain('خواندن پیشرفت ذخیره‌شده ممکن نشد');
    expect(result.state.lessons).toEqual({});
  });

  it('recovers from a saved value that is not an object', () => {
    const storage = createMemoryStorage();
    storage.setItem(PROGRESS_KEY, '[]');
    const result = loadProgress(storage, NOW);
    expect(result.recovered).toBe(true);
    expect(result.error).toContain('شیء معتبری نبود');
    expect(result.state.lessons).toEqual({});
  });

  it('reports a save failure instead of throwing', () => {
    const failing: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error('quota');
      },
      removeItem: () => undefined,
    };
    const result = saveProgress(emptyProgress(NOW), failing);
    expect(result.ok).toBe(false);
    expect(result.error).toContain('این زبانه');
  });
});
