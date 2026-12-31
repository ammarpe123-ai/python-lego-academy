import { spawnSync } from 'node:child_process';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { getBook } from '../data/curriculum';
import { getLesson, getLessonsForChapter, lessons } from '../data/lessons';
import { Blocks } from '../components/Blocks';
import {
  buildValidationProgram,
  checkCodeExercise,
  checkMultipleChoice,
  checkPredictOutput,
  checkShortAnswer,
  type CodeCheckOutcome,
} from '../lib/exercises';
import type { Exercise, Lesson } from '../types';

const decorators = getLesson('decorators') as Lesson;
const contextManagers = getLesson('context-managers') as Lesson;
const hasPython = spawnSync('python3', ['--version']).status === 0;

function exerciseOf(lesson: Lesson, id: string): Exercise {
  const exercise = lesson.exercises.find((candidate) => candidate.id === id);
  if (!exercise) throw new Error(`missing ${lesson.id}/${id}`);
  return exercise;
}

function codeOf(lesson: Lesson, id: string): Extract<Exercise, { type: 'code' | 'debug' }> {
  const exercise = exerciseOf(lesson, id);
  if (exercise.type !== 'code' && exercise.type !== 'debug') throw new Error(`${id} is not code`);
  return exercise;
}

function grade(
  code: string,
  exercise: Extract<Exercise, { type: 'code' | 'debug' }>,
): { outcome: CodeCheckOutcome; stderr: string } {
  const token = 'level3-test-token';
  const run = spawnSync('python3', ['-c', buildValidationProgram(code, exercise.tests, token)], {
    encoding: 'utf8',
    timeout: 10_000,
  });
  const result = {
    ok: run.status === 0,
    stdout: run.stdout ?? '',
    stderr: run.stderr ?? '',
    durationMs: 0,
  };
  return { outcome: checkCodeExercise(exercise, result, token), stderr: result.stderr };
}

describe('Level 3 decorators and context managers', () => {
  it('registers both lessons in Book 4 with stable navigation order', () => {
    expect(decorators.bookId).toBe('advanced-python');
    expect(decorators.chapterId).toBe('decorators-and-context-managers');
    expect(decorators.number).toBe(2);
    expect(contextManagers.bookId).toBe('advanced-python');
    expect(contextManagers.chapterId).toBe('decorators-and-context-managers');
    expect(contextManagers.number).toBe(3);

    expect(getLessonsForChapter('decorators-and-context-managers').map((lesson) => lesson.id)).toEqual([
      'decorators',
      'context-managers',
    ]);
    expect(getBook('advanced-python')?.chapters[1]?.lessonIds).toEqual([
      'decorators',
      'context-managers',
    ]);

    const ordered = lessons.map((lesson) => lesson.id);
    const decoratorIndex = ordered.indexOf('decorators');
    expect(ordered[decoratorIndex - 1]).toBe('iterators-and-generators');
    expect(ordered[decoratorIndex + 1]).toBe('context-managers');
  });

  it('keeps eight exercises, all required types, and independent practice', () => {
    for (const lesson of [decorators, contextManagers]) {
      expect(lesson.exercises).toHaveLength(8);
      expect(lesson.contentLocale).toBe('fa');
      expect(lesson.exercises.filter((exercise) => exercise.independent)).toHaveLength(2);
      expect(new Set(lesson.exercises.map((exercise) => exercise.type))).toEqual(
        new Set(['multiple-choice', 'predict-output', 'short-answer', 'code', 'debug']),
      );
    }
  });

  it('preserves authored examples, rubrics, and official references', () => {
    expect(decorators.examples.length).toBeGreaterThanOrEqual(7);
    expect(contextManagers.examples.length).toBeGreaterThanOrEqual(4);
    expect(decorators.stages.verify.filter((block) => block.kind === 'table')).toHaveLength(2);
    expect(contextManagers.stages.verify.filter((block) => block.kind === 'table')).toHaveLength(2);
    expect(decorators.references.map((reference) => reference.url)).toContain(
      'https://docs.python.org/3/library/functools.html#functools.wraps',
    );
    expect(contextManagers.references.map((reference) => reference.url)).toContain(
      'https://docs.python.org/3/library/contextlib.html',
    );
  });

  it('grades concept, prediction, and short-answer checks deterministically', () => {
    expect(checkMultipleChoice(exerciseOf(decorators, 'dec-mc-return') as never, 1)).toBe(true);
    const prediction = exerciseOf(decorators, 'dec-predict-double') as Extract<
      Exercise,
      { type: 'predict-output' }
    >;
    expect(checkPredictOutput(prediction, '14')).toBe(true);
    expect(checkPredictOutput(prediction, '7')).toBe(false);
    const wraps = exerciseOf(decorators, 'dec-short-wraps') as Extract<
      Exercise,
      { type: 'short-answer' }
    >;
    expect(checkShortAnswer(wraps, wraps.solution)).toBe(true);
    expect(checkShortAnswer(wraps, 'هیچ')).toBe(false);
    const order = exerciseOf(decorators, 'dec-short-order') as Extract<
      Exercise,
      { type: 'short-answer' }
    >;
    expect(checkShortAnswer(order, 'f = A(B(f))')).toBe(true);

    expect(checkMultipleChoice(exerciseOf(contextManagers, 'ctx-mc-enter') as never, 1)).toBe(true);
    const sequence = exerciseOf(contextManagers, 'ctx-predict-order') as Extract<
      Exercise,
      { type: 'predict-output' }
    >;
    expect(checkPredictOutput(sequence, 'A\nC\nB')).toBe(true);
    expect(checkPredictOutput(sequence, 'A\nB\nC')).toBe(false);
    const suppress = exerciseOf(contextManagers, 'ctx-short-suppress') as Extract<
      Exercise,
      { type: 'short-answer' }
    >;
    expect(checkShortAnswer(suppress, suppress.solution)).toBe(true);
    expect(checkShortAnswer(suppress, 'هیچ')).toBe(false);
  });

  it('keeps hidden edge cases in evaluator assertions, not starter text', () => {
    const countCalls = codeOf(decorators, 'dec-code-count-calls');
    const project = codeOf(decorators, 'dec-code-project');
    const timer = codeOf(contextManagers, 'ctx-code-timer');
    const files = codeOf(contextManagers, 'ctx-code-files');
    expect(countCalls.tests).toContain('counters must be independent');
    expect(countCalls.tests).toContain('failed call still counts once');
    expect(project.tests).toContain('wrong role must be rejected');
    expect(project.tests).toContain('measure_time must not swallow exceptions');
    expect(timer.tests).toContain('TimerContext must not swallow exceptions');
    expect(files.tests).toContain('output must not be left behind after failure');
    expect(countCalls.starterCode).not.toContain('wrapper.calls += 1');
    expect(timer.starterCode).not.toContain('self.elapsed =');
    expect(files.starterCode).not.toContain('ExitStack()');
  });

  (hasPython ? it : it.skip)('rejects flawed decorator and cleanup implementations', () => {
    const countCalls = codeOf(decorators, 'dec-code-count-calls');
    const flawedCounter = `from functools import wraps

def count_calls(function):
    @wraps(function)
    def wrapper(*args, **kwargs):
        wrapper.calls += 1
        function(*args, **kwargs)
    wrapper.calls = 0
    return wrapper`;
    const counterFailure = grade(flawedCounter, countCalls);
    expect(counterFailure.outcome.passed).toBe(false);

    const broken = codeOf(contextManagers, 'ctx-debug-finally');
    const noFinally = `from contextlib import contextmanager

@contextmanager
def broken(events):
    events.append("open")
    yield
    events.append("close")`;
    const cleanupFailure = grade(noFinally, broken);
    expect(cleanupFailure.outcome.passed).toBe(false);
    expect(cleanupFailure.stderr).toContain('exception exit must still close exactly once');
  });

  it('renders both lessons RTL with LTR code and scrollable rubrics', () => {
    for (const lesson of [decorators, contextManagers]) {
      const html = renderToStaticMarkup(
        createElement(Blocks, { blocks: lesson.stages.verify, locale: 'fa' }),
      );
      expect(html, lesson.id).toContain('dir="rtl"');
      expect(html, lesson.id).toContain('class="table-scroll"');
      expect(html, lesson.id).toContain('role="region"');
    }
  });
});
