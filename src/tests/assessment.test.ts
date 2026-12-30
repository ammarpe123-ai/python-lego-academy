import { describe, expect, it } from 'vitest';
import { getLesson } from '../data/lessons';
import {
  getAssessment,
  getRevisionAdvice,
  isAssessmentPassed,
  MASTERY_PASS_MARK,
} from '../lib/assessment';
import {
  emptyProgress,
  markStageComplete,
  recordExerciseAttempt,
  type ProgressState,
} from '../lib/progress';
import { STAGES, type Lesson } from '../types';

function lessonOrThrow(id: string): Lesson {
  const lesson = getLesson(id);
  if (!lesson) throw new Error(`missing lesson ${id}`);
  return lesson;
}

function passAll(lesson: Lesson, state: ProgressState): ProgressState {
  return lesson.exercises.reduce(
    (next, exercise) => recordExerciseAttempt(next, lesson, exercise.id, true),
    state,
  );
}

describe('lesson assessment', () => {
  it('starts at zero with every exercise unfinished', () => {
    const lesson = lessonOrThrow('running-python-and-first-steps');
    const summary = getAssessment(lesson, emptyProgress());

    expect(summary.total).toBe(lesson.exercises.length);
    expect(summary.passed).toBe(0);
    expect(summary.attempted).toBe(0);
    expect(summary.percent).toBe(0);
    expect(summary.mastered).toBe(false);
    expect(summary.passMark).toBe(MASTERY_PASS_MARK);
    expect(summary.missed).toHaveLength(lesson.exercises.length);
    expect(summary.nextAction).toContain(lesson.exercises[0]!.title);
    expect(isAssessmentPassed(summary)).toBe(false);
  });

  it('counts a failed attempt as attempted but not passed', () => {
    const lesson = lessonOrThrow('first-functions');
    const state = recordExerciseAttempt(emptyProgress(), lesson, 'fn-mc-1', false);
    const summary = getAssessment(lesson, state);
    const item = summary.items.find((entry) => entry.exercise.id === 'fn-mc-1');

    expect(item?.attempts).toBe(1);
    expect(item?.passed).toBe(false);
    expect(item?.status).toBe('attempted');
    expect(summary.attempted).toBe(1);
    expect(summary.passed).toBe(0);
  });

  it('requires every exercise for mastery and a 100 percent gate', () => {
    const lesson = lessonOrThrow('strings-in-depth');
    let state = emptyProgress();
    for (const exercise of lesson.exercises.slice(0, -1)) {
      state = recordExerciseAttempt(state, lesson, exercise.id, true);
    }

    const partial = getAssessment(lesson, state);
    expect(partial.mastered).toBe(false);
    expect(partial.percent).toBeLessThan(100);
    expect(isAssessmentPassed(partial)).toBe(false);

    state = passAll(lesson, state);
    const complete = getAssessment(lesson, state);
    expect(complete.mastered).toBe(true);
    expect(complete.percent).toBe(100);
    expect(complete.missed).toHaveLength(0);
    expect(isAssessmentPassed(complete)).toBe(true);
    expect(complete.nextAction).toContain('continue to the next lesson');
  });

  it('reports coverage by exercise type and marks independent practice', () => {
    const lesson = lessonOrThrow('files-and-exceptions');
    const summary = getAssessment(lesson, emptyProgress());

    const types = summary.byType.map((entry) => entry.type);
    expect(types).toEqual(
      expect.arrayContaining(['multiple-choice', 'predict-output', 'short-answer', 'code', 'debug']),
    );
    expect(summary.items.filter((item) => item.independent).length).toBeGreaterThanOrEqual(1);
    for (const entry of summary.byType) {
      expect(entry.passed).toBe(0);
      expect(entry.total).toBeGreaterThan(0);
    }
  });

  it('gives revision advice that distinguishes reading from evidence', () => {
    const lesson = lessonOrThrow('testing-with-assert');
    const untouched = getRevisionAdvice(lesson, emptyProgress());
    expect(untouched).toContain('Read the walkthrough');

    let readingOnly = emptyProgress();
    for (const stage of STAGES) {
      readingOnly = markStageComplete(readingOnly, lesson.id, stage);
    }
    const readingAdvice = getRevisionAdvice(lesson, readingOnly);
    expect(readingAdvice).toContain('exercise');
    expect(readingAdvice).toContain('pass');

    const masteredNoReading = getRevisionAdvice(lesson, passAll(lesson, emptyProgress()));
    expect(masteredNoReading).toContain('reading stage');

    const fullyComplete = getRevisionAdvice(lesson, passAll(lesson, readingOnly));
    expect(fullyComplete).toContain('Reading and assessment are both complete');
  });
});
