import { describe, expect, it } from 'vitest';
import { books } from '../data/curriculum';
import { LEVELS } from '../data/levels';
import { lessons } from '../data/lessons';
import {
  getAllLevelProgress,
  getBooksForLevel,
  getLevelExercisePercent,
  getLevelForLesson,
  getLevelProgress,
  getLessonsForLevel,
  getRecommendedLevel,
} from '../lib/levels';
import {
  emptyProgress,
  recordExerciseAttempt,
  type ProgressState,
} from '../lib/progress';

function masterLevel(levelId: number, state: ProgressState): ProgressState {
  let next = state;
  for (const lesson of getLessonsForLevel(levelId as 0 | 1 | 2 | 3 | 4 | 5 | 6)) {
    for (const exercise of lesson.exercises) {
      next = recordExerciseAttempt(next, lesson, exercise.id, true);
    }
  }
  return next;
}

describe('seven-level progression', () => {
  it('assigns every book to exactly one level and every level has at least one book', () => {
    expect(books).toHaveLength(12);
    for (const level of LEVELS) {
      const levelBooks = getBooksForLevel(level.id);
      expect(levelBooks.length, `level ${level.id}`).toBeGreaterThan(0);
      for (const book of levelBooks) expect(book.levelId).toBe(level.id);
    }
    const total = LEVELS.reduce((sum, level) => sum + getBooksForLevel(level.id).length, 0);
    expect(total).toBe(books.length);
  });

  it('reports Level 0 available and Level 1 locked until Level 0 is mastered', () => {
    const state = emptyProgress();
    const level0 = getLevelProgress(0, state);
    const level1 = getLevelProgress(1, state);

    expect(level0.available).toBe(true);
    expect(level0.authoredLessons).toBeGreaterThan(0);
    expect(level0.prerequisitesMet).toBe(true);
    expect(level0.status).toBe('available');
    expect(level0.complete).toBe(false);

    expect(level1.available).toBe(true);
    expect(level1.prerequisitesMet).toBe(false);
    expect(level1.status).toBe('locked');
    expect(getRecommendedLevel(state)?.level.id).toBe(0);
  });

  it('marks a level complete only when every authored lesson in it is mastered', () => {
    const level0Lessons = getLessonsForLevel(0);
    let state = emptyProgress();

    for (const lesson of level0Lessons.slice(0, -1)) {
      for (const exercise of lesson.exercises) {
        state = recordExerciseAttempt(state, lesson, exercise.id, true);
      }
    }

    const partial = getLevelProgress(0, state);
    expect(partial.complete).toBe(false);
    expect(partial.masteredLessons).toBe(level0Lessons.length - 1);

    state = masterLevel(0, state);
    const complete = getLevelProgress(0, state);
    expect(complete.complete).toBe(true);
    expect(complete.status).toBe('complete');
    expect(complete.masteredLessons).toBe(level0Lessons.length);
    expect(complete.exercisesPassed).toBe(complete.exercisesTotal);
    expect(getLevelExercisePercent(complete)).toBe(100);
  });

  it('unlocks Level 1 after Level 0 is complete', () => {
    const state = masterLevel(0, emptyProgress());
    const level1 = getLevelProgress(1, state);
    expect(level1.prerequisitesMet).toBe(true);
    expect(level1.status).toBe('available');
    expect(getRecommendedLevel(state)?.level.id).toBe(1);
  });

  it('makes Level 2 and Level 3 content discoverable while keeping their gates honest', () => {
    const progress = getAllLevelProgress(emptyProgress());
    const level2 = progress.find((entry) => entry.level.id === 2);
    expect(level2?.available).toBe(true);
    expect(level2?.status).toBe('locked');
    expect(level2?.authoredLessons).toBe(4);
    expect(level2?.complete).toBe(false);

    const level3 = progress.find((entry) => entry.level.id === 3);
    expect(level3?.available).toBe(true);
    expect(level3?.status).toBe('locked');
    expect(level3?.authoredLessons).toBe(3);
    expect(level3?.complete).toBe(false);

    for (const level of progress.filter((entry) => entry.level.id >= 4)) {
      expect(level.available).toBe(false);
      expect(level.status).toBe('unavailable');
      expect(level.authoredLessons).toBe(0);
      expect(level.complete).toBe(false);
    }
  });

  it('derives a lesson’s level from its book', () => {
    for (const lesson of lessons) {
      const book = books.find((candidate) => candidate.id === lesson.bookId);
      expect(getLevelForLesson(lesson).id).toBe(book?.levelId);
    }
  });

  it('lists level lessons in canonical curriculum order', () => {
    const level0 = getLessonsForLevel(0);
    const level1 = getLessonsForLevel(1);
    const level2 = getLessonsForLevel(2);
    expect(level0.map((lesson) => lesson.id)).toEqual([
      'running-python-and-first-steps',
      'what-a-program-is',
      'algorithms-precise-steps',
      'values-types-and-names',
      'control-flow',
      'first-functions',
      'reading-errors-and-debugging',
    ]);
    expect(level1).toHaveLength(7);
    expect(level2.map((lesson) => lesson.id)).toEqual([
      'objects-state-and-behavior',
      'composition-vs-inheritance',
      'python-data-model',
      'designing-with-dataclasses',
    ]);
    expect(level0.length + level1.length + level2.length + getLessonsForLevel(3).length).toBe(
      lessons.length,
    );
  });
});
