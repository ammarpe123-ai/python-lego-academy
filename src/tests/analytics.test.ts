import { describe, expect, it } from 'vitest';
import type { Book, Lesson } from '../types';
import {
  emptyProgress,
  markStageComplete,
  recordExerciseAttempt,
  type ProgressState,
} from '../lib/progress';
import { getAchievements, getBookStats, getOverallStats, getSkillStats } from '../lib/analytics';

function makeLesson(id: string, skills: string[], exerciseCount = 1): Lesson {
  return {
    id,
    bookId: 'book-1',
    chapterId: 'chapter-1',
    number: 1,
    title: id,
    summary: 'Summary text long enough for a lesson.',
    level: 'beginner',
    durationMinutes: 10,
    objectives: [],
    prerequisites: [],
    skills,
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
      id: `${id}-e${index + 1}`,
      type: 'short-answer' as const,
      title: 'Exercise',
      prompt: 'Prompt',
      hints: ['Hint'],
      solution: 'Answer',
      explanation: 'Explanation text long enough to be meaningful.',
      acceptedAnswers: ['answer'],
    })),
  };
}

function master(lesson: Lesson, state: ProgressState): ProgressState {
  let next = state;
  for (const exercise of lesson.exercises) {
    next = recordExerciseAttempt(next, lesson, exercise.id, true, '2026-01-01T00:00:00.000Z');
  }
  return next;
}

const book: Book = {
  id: 'book-1',
  number: 1,
  title: 'Test Book',
  tagline: 'Tag',
  level: 'beginner',
  levelId: 0,
  status: 'authored',
  summary: 'Summary',
  skills: ['Alpha'],
  chapters: [],
};

describe('analytics', () => {
  it('computes book and overall statistics from real progress', () => {
    const lesson = makeLesson('a', ['Alpha', 'Beta'], 2);
    let state = master(lesson, emptyProgress());

    const bookStats = getBookStats(book, [lesson], state);
    expect(bookStats.authoredLessons).toBe(1);
    expect(bookStats.masteredLessons).toBe(1);
    expect(bookStats.exercisesPassed).toBe(2);
    expect(bookStats.percent).toBe(100);

    const overall = getOverallStats([lesson], state);
    expect(overall.lessonsMastered).toBe(1);
    expect(overall.exercisesPassed).toBe(2);
    expect(overall.masteryPercent).toBe(100);
  });

  it('aggregates skills across lessons without double-counting exercises', () => {
    const first = makeLesson('a', ['Alpha'], 1);
    const second = makeLesson('b', ['Alpha', 'Beta'], 1);
    let state = master(first, emptyProgress());
    state = master(second, state);

    const skills = getSkillStats([first, second], state);
    const alpha = skills.find((skill) => skill.skill === 'Alpha');
    const beta = skills.find((skill) => skill.skill === 'Beta');

    expect(alpha?.lessons).toBe(2);
    expect(alpha?.masteredLessons).toBe(2);
    expect(alpha?.exercisesTotal).toBe(2);
    expect(alpha?.percent).toBe(100);
    expect(beta?.lessons).toBe(1);
  });

  it('does not earn achievements from opening a lesson', () => {
    const lesson = makeLesson('a', ['Alpha'], 1);
    const context = { lessons: [lesson], foundationsLessons: [lesson], coreLessons: [] };
    const achievements = getAchievements(emptyProgress(), context);
    expect(achievements.every((achievement) => !achievement.earned)).toBe(true);
  });

  it('earns First Brick only after all four stages are marked', () => {
    const lesson = makeLesson('a', ['Alpha'], 1);
    const context = { lessons: [lesson], foundationsLessons: [lesson], coreLessons: [] };
    let state = emptyProgress();
    for (const stage of ['understand', 'analyze', 'build'] as const) {
      state = markStageComplete(state, lesson.id, stage, '2026-01-01T00:00:00.000Z');
    }
    let achievements = getAchievements(state, context);
    expect(achievements.find((item) => item.id === 'first-brick')?.earned).toBe(false);

    state = markStageComplete(state, lesson.id, 'verify', '2026-01-01T00:00:00.000Z');
    achievements = getAchievements(state, context);
    expect(achievements.find((item) => item.id === 'first-brick')?.earned).toBe(true);
  });

  it('earns Foundation Builder only when the foundation set is mastered', () => {
    const first = makeLesson('a', ['Alpha'], 1);
    const second = makeLesson('b', ['Beta'], 1);
    const context = {
      lessons: [first, second],
      foundationsLessons: [first, second],
      coreLessons: [],
    };

    let state = master(first, emptyProgress());
    let achievements = getAchievements(state, context);
    expect(achievements.find((item) => item.id === 'foundation-builder')?.earned).toBe(false);

    state = master(second, state);
    achievements = getAchievements(state, context);
    expect(achievements.find((item) => item.id === 'foundation-builder')?.earned).toBe(true);
  });
});
