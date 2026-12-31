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

const typing = getLesson('typing-protocols') as Lesson;
const asyncIo = getLesson('concurrency-async-io') as Lesson;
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
  const token = 'level3-typing-async-token';
  const run = spawnSync('python3', ['-c', buildValidationProgram(code, exercise.tests, token)], {
    encoding: 'utf8',
    timeout: 15_000,
  });
  const result = {
    ok: run.status === 0,
    stdout: run.stdout ?? '',
    stderr: run.stderr ?? '',
    durationMs: 0,
  };
  return { outcome: checkCodeExercise(exercise, result, token), stderr: result.stderr };
}

describe('Level 3 typing and async lessons', () => {
  it('registers both lessons in Book 4 with stable navigation order', () => {
    expect(typing.bookId).toBe('advanced-python');
    expect(typing.chapterId).toBe('typing-and-protocols');
    expect(typing.number).toBe(4);
    expect(asyncIo.bookId).toBe('advanced-python');
    expect(asyncIo.chapterId).toBe('concurrency-and-async');
    expect(asyncIo.number).toBe(5);

    expect(getLessonsForChapter('typing-and-protocols').map((lesson) => lesson.id)).toEqual([
      'typing-protocols',
    ]);
    expect(getLessonsForChapter('concurrency-and-async').map((lesson) => lesson.id)).toEqual([
      'concurrency-async-io',
    ]);
    expect(getBook('advanced-python')?.chapters[2]?.lessonIds).toEqual(['typing-protocols']);
    expect(getBook('advanced-python')?.chapters[3]?.lessonIds).toEqual(['concurrency-async-io']);

    const ordered = lessons.map((lesson) => lesson.id);
    const typingIndex = ordered.indexOf('typing-protocols');
    expect(ordered[typingIndex - 1]).toBe('context-managers');
    expect(ordered[typingIndex + 1]).toBe('concurrency-async-io');
  });

  it('keeps eight exercises, all required types, and independent practice', () => {
    for (const lesson of [typing, asyncIo]) {
      expect(lesson.exercises).toHaveLength(8);
      expect(lesson.contentLocale).toBe('fa');
      expect(lesson.exercises.filter((exercise) => exercise.independent)).toHaveLength(2);
      expect(new Set(lesson.exercises.map((exercise) => exercise.type))).toEqual(
        new Set(['multiple-choice', 'predict-output', 'short-answer', 'code', 'debug']),
      );
    }
  });

  it('preserves authored examples, rubrics, and official references', () => {
    expect(typing.examples.length).toBeGreaterThanOrEqual(7);
    expect(asyncIo.examples.length).toBeGreaterThanOrEqual(5);
    expect(typing.stages.verify.filter((block) => block.kind === 'table')).toHaveLength(2);
    expect(asyncIo.stages.verify.filter((block) => block.kind === 'table')).toHaveLength(2);
    expect(typing.references.map((reference) => reference.url)).toContain(
      'https://docs.python.org/3/library/typing.html',
    );
    expect(asyncIo.references.map((reference) => reference.url)).toContain(
      'https://docs.python.org/3/library/asyncio-task.html',
    );
  });

  it('grades concept, prediction, and short-answer checks deterministically', () => {
    expect(checkMultipleChoice(exerciseOf(typing, 'typing-mc-contract') as never, 2)).toBe(true);
    const prediction = exerciseOf(typing, 'typing-predict-label') as Extract<
      Exercise,
      { type: 'predict-output' }
    >;
    expect(checkPredictOutput(prediction, '5\nPY')).toBe(true);
    expect(checkPredictOutput(prediction, '5\npy')).toBe(false);
    const iterable = exerciseOf(typing, 'typing-short-iterable') as Extract<
      Exercise,
      { type: 'short-answer' }
    >;
    expect(checkShortAnswer(iterable, iterable.solution)).toBe(true);
    expect(checkShortAnswer(iterable, 'هیچ')).toBe(false);

    expect(checkMultipleChoice(exerciseOf(asyncIo, 'async-mc-parallelism') as never, 1)).toBe(true);
    const gather = exerciseOf(asyncIo, 'async-predict-gather') as Extract<
      Exercise,
      { type: 'predict-output' }
    >;
    expect(checkPredictOutput(gather, "['A', 'B']")).toBe(true);
    expect(checkPredictOutput(gather, '[]')).toBe(false);
    const cancel = exerciseOf(asyncIo, 'async-short-cancel') as Extract<
      Exercise,
      { type: 'short-answer' }
    >;
    expect(checkShortAnswer(cancel, cancel.solution)).toBe(true);
    expect(checkShortAnswer(cancel, 'هیچ')).toBe(false);
  });

  it('keeps hidden edge cases in evaluator assertions, not starter text', () => {
    const lastItem = codeOf(typing, 'typing-code-last-item');
    const payload = codeOf(typing, 'typing-debug-payload');
    const notifier = codeOf(typing, 'typing-code-notifier');
    const double = codeOf(asyncIo, 'async-code-double');
    const services = codeOf(asyncIo, 'async-code-services');
    expect(lastItem.tests).toContain('empty sequence must raise ValueError');
    expect(payload.tests).toContain('bool must fail');
    expect(notifier.tests).toContain('must not inherit the Protocol');
    expect(double.tests).toContain('three one-second waits must overlap');
    expect(services.tests).toContain('cancellation must propagate');
    expect(services.tests).toContain('semaphore must bound concurrency');
    expect(lastItem.starterCode).not.toContain('return items[-1]');
    expect(services.starterCode).not.toContain('asyncio.Semaphore');
  });

  (hasPython ? it : it.skip)('rejects flawed typing and async implementations', () => {
    const lastItem = codeOf(typing, 'typing-code-last-item');
    const wrongLast = `from collections.abc import Sequence
from typing import TypeVar

T = TypeVar("T")

def last_item(items: Sequence[T]) -> T:
    if not items:
        raise ValueError("empty")
    return items[0]`;
    expect(grade(wrongLast, lastItem).outcome.passed).toBe(false);

    const payload = codeOf(typing, 'typing-debug-payload');
    const naivePayload = `from typing import TypedDict

class Payload(TypedDict):
    age: int

def process(payload: Payload) -> int:
    return payload["age"]`;
    const payloadFailure = grade(naivePayload, payload);
    expect(payloadFailure.outcome.passed).toBe(false);
    expect(payloadFailure.stderr).toContain('missing age must fail');

    const awaitExercise = codeOf(asyncIo, 'async-debug-await');
    const noAwait = `import asyncio

async def greet(events):
    events.append("hello")

def main(events):
    greet(events)`;
    const awaitFailure = grade(noAwait, awaitExercise);
    expect(awaitFailure.outcome.passed).toBe(false);
    expect(awaitFailure.stderr).toContain('main must await the coroutine');
  });

  it('renders both lessons RTL with LTR code and scrollable rubrics', () => {
    for (const lesson of [typing, asyncIo]) {
      const html = renderToStaticMarkup(
        createElement(Blocks, { blocks: lesson.stages.verify, locale: 'fa' }),
      );
      expect(html, lesson.id).toContain('dir="rtl"');
      expect(html, lesson.id).toContain('class="table-scroll"');
      expect(html, lesson.id).toContain('role="region"');
    }
  });
});
