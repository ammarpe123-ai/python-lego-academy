import { spawnSync } from 'node:child_process';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { getBook } from '../data/curriculum';
import { getLesson, getLessonsForBook, getLessonsForChapter } from '../data/lessons';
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

const lesson = getLesson('composition-vs-inheritance') as Lesson;
const exercises = new Map(lesson.exercises.map((exercise) => [exercise.id, exercise]));

function exerciseById(id: string): Exercise {
  const exercise = exercises.get(id);
  if (!exercise) throw new Error(`missing exercise ${id}`);
  return exercise;
}

function codeExercise(id: string): Extract<Exercise, { type: 'code' | 'debug' }> {
  const exercise = exerciseById(id);
  if (exercise.type !== 'code' && exercise.type !== 'debug') {
    throw new Error(`${id} is not a code exercise`);
  }
  return exercise;
}

const hasPython = spawnSync('python3', ['--version']).status === 0;

function grade(code: string, exercise: Extract<Exercise, { type: 'code' | 'debug' }>): {
  outcome: CodeCheckOutcome;
  stderr: string;
} {
  const token = 'composition-test-token';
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

describe('composition-vs-inheritance lesson', () => {
  it('is registered in the right book, chapter, and order', () => {
    const book = getBook('object-oriented-python');
    const chapter = book?.chapters.find((candidate) => candidate.id === 'composition-and-inheritance');

    expect(lesson.id).toBe('composition-vs-inheritance');
    expect(lesson.bookId).toBe('object-oriented-python');
    expect(lesson.chapterId).toBe('composition-and-inheritance');
    expect(lesson.number).toBe(2);
    expect(lesson.contentLocale).toBe('fa');
    expect(getLessonsForBook('object-oriented-python').map((item) => item.id)).toEqual([
      'objects-state-and-behavior',
      'composition-vs-inheritance',
      'python-data-model',
      'designing-with-dataclasses',
    ]);
    expect(getLessonsForChapter('composition-and-inheritance').map((item) => item.id)).toEqual([
      'composition-vs-inheritance',
    ]);
    expect(chapter?.lessonIds).toContain('composition-vs-inheritance');
  });

  it('contains all eight assessment questions with every required exercise type', () => {
    expect(lesson.exercises).toHaveLength(8);
    expect(lesson.exercises.map((exercise) => exercise.id)).toEqual([
      'comp-mc-1',
      'comp-predict-battery',
      'comp-short-injection',
      'comp-mc-inheritance-signal',
      'comp-debug-super',
      'comp-code-inventory',
      'comp-short-robot-design',
      'comp-code-report',
    ]);
    expect(new Set(lesson.exercises.map((exercise) => exercise.type))).toEqual(
      new Set(['multiple-choice', 'predict-output', 'short-answer', 'code', 'debug']),
    );
    expect(lesson.exercises.filter((exercise) => exercise.independent)).toHaveLength(2);
  });

  it('preserves the source examples, comparison table, scoring table, and references', () => {
    expect(lesson.examples).toHaveLength(5);
    expect(lesson.examples.map((example) => example.id)).toEqual([
      'composition-player-speaker',
      'dependency-injection-silent-speaker',
      'inheritance-notifications',
      'super-describe',
      'composition-battery-phone',
    ]);
    expect(lesson.examples.find((example) => example.id === 'composition-player-speaker')?.expectedOutput).toBe(
      'Playing: Level completed',
    );
    expect(lesson.examples.find((example) => example.id === 'composition-battery-phone')?.expectedOutput).toBe(
      '95\n95',
    );

    const analyzeTable = lesson.stages.analyze.find((block) => block.kind === 'table');
    expect(analyzeTable?.kind).toBe('table');
    if (analyzeTable?.kind === 'table') {
      expect(analyzeTable.headers).toEqual(['پرسش', 'ترکیب', 'ارث‌بری']);
      expect(analyzeTable.rows).toContainEqual(['رابطهٔ اصلی', '«دارد/استفاده می‌کند»', '«نوعی از»']);
    }

    const scoringTable = lesson.stages.verify.find((block) => block.kind === 'table');
    expect(scoringTable?.kind).toBe('table');
    if (scoringTable?.kind === 'table') {
      expect(scoringTable.rows).toContainEqual(['مجموع', '100']);
      expect(scoringTable.rows).toContainEqual(['کدنویسی مستقل و تست‌های پذیرش', '35']);
    }

    expect(lesson.references.map((reference) => reference.url)).toEqual([
      'https://docs.python.org/3/tutorial/classes.html',
      'https://docs.python.org/3/reference/datamodel.html',
      'https://docs.python.org/3/library/functions.html#super',
    ]);
    expect(lesson.keyTerms.map((term) => term.term)).toEqual(
      expect.arrayContaining(['ترکیب', 'ارث‌بری', 'واگذاری', 'تزریق وابستگی', 'چندریختی']),
    );
    expect(lesson.commonMistakes).toHaveLength(6);
    expect(lesson.recap).toHaveLength(7);
  });

  it('grades the concept and output checks deterministically', () => {
    expect(checkMultipleChoice(exerciseById('comp-mc-1') as never, 1)).toBe(true);
    expect(checkMultipleChoice(exerciseById('comp-mc-1') as never, 0)).toBe(false);
    expect(checkMultipleChoice(exerciseById('comp-mc-inheritance-signal') as never, 2)).toBe(true);

    const prediction = exerciseById('comp-predict-battery') as Extract<
      Exercise,
      { type: 'predict-output' }
    >;
    expect(checkPredictOutput(prediction, '100\n100')).toBe(true);
    expect(checkPredictOutput(prediction, '100\n96')).toBe(false);

    const injection = exerciseById('comp-short-injection') as Extract<
      Exercise,
      { type: 'short-answer' }
    >;
    expect(checkShortAnswer(injection, injection.solution)).toBe(true);
    expect(checkShortAnswer(injection, 'تزریق وابستگی')).toBe(true);
    expect(checkShortAnswer(injection, 'وراثت')).toBe(false);

    const design = exerciseById('comp-short-robot-design') as Extract<
      Exercise,
      { type: 'short-answer' }
    >;
    expect(checkShortAnswer(design, design.solution)).toBe(true);
    expect(checkShortAnswer(design, 'ترکیب')).toBe(true);
  });

  it('uses executable assertions and hidden edge cases for the independent code exercises', () => {
    const inventory = codeExercise('comp-code-inventory');
    const report = codeExercise('comp-code-report');
    const debug = codeExercise('comp-debug-super');

    expect(inventory.tests).toContain('negative initial inventory must raise ValueError');
    expect(inventory.tests).toContain('a failed order must not change inventory');
    expect(inventory.tests).toContain('both orders must share one Inventory');
    expect(inventory.tests).toContain('Order must not keep a parallel quantity');
    expect(report.tests).toContain('any compatible reporter must work');
    expect(report.tests).toContain('JSON reporter must use render');
    expect(debug.tests).toContain('recipient must be initialized by the base constructor');

    expect(inventory.starterCode).not.toContain('raise ValueError');
    expect(report.starterCode).not.toContain('reporter.render');
  });

  (hasPython ? it : it.skip)('passes the real solution and rejects a missing inventory invariant', () => {
    const inventory = codeExercise('comp-code-inventory');
    const passing = grade(inventory.solution, inventory);
    expect(passing.outcome.passed, passing.outcome.message).toBe(true);

    const flawed = `class Inventory:
    def __init__(self, quantity):
        self.quantity = quantity

    def remove(self, quantity):
        if quantity <= 0:
            raise ValueError("quantity must be positive")
        if quantity > self.quantity:
            raise ValueError("insufficient inventory")
        self.quantity -= quantity
        return self.quantity


class Order:
    def __init__(self, inventory):
        self.inventory = inventory

    def fulfill(self, quantity):
        return self.inventory.remove(quantity)`;
    const failing = grade(flawed, inventory);
    expect(failing.outcome.passed).toBe(false);
    expect(failing.stderr).toContain('negative initial inventory must raise ValueError');
  });

  it('renders stage prose RTL and code/output LTR with a scrollable comparison table', () => {
    const html = renderToStaticMarkup(
      createElement(Blocks, { blocks: lesson.stages.analyze, locale: 'fa' }),
    );
    expect(html).toContain('dir="rtl"');
    expect(html).toContain('<pre dir="ltr" lang="en"');
    expect(html).toContain('class="table-scroll"');
    expect(html).toContain('role="region"');
    expect(html).toContain('tabindex="0"');
  });
});
