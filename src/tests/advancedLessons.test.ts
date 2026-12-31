import { spawnSync } from 'node:child_process';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { getBook } from '../data/curriculum';
import { getLesson, getLessonsForChapter } from '../data/lessons';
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

const dataModel = getLesson('python-data-model') as Lesson;
const dataclasses = getLesson('designing-with-dataclasses') as Lesson;
const generators = getLesson('iterators-and-generators') as Lesson;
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
  const token = 'advanced-test-token';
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

describe('Level 2 data model and dataclass lessons', () => {
  it('registers both lessons in the correct chapters with eight exercises each', () => {
    expect(dataModel.bookId).toBe('object-oriented-python');
    expect(dataModel.chapterId).toBe('python-data-model');
    expect(dataModel.number).toBe(3);
    expect(dataclasses.bookId).toBe('object-oriented-python');
    expect(dataclasses.chapterId).toBe('designing-with-dataclasses');
    expect(dataclasses.number).toBe(4);

    expect(getLessonsForChapter('python-data-model').map((lesson) => lesson.id)).toEqual([
      'python-data-model',
    ]);
    expect(getLessonsForChapter('designing-with-dataclasses').map((lesson) => lesson.id)).toEqual([
      'designing-with-dataclasses',
    ]);
    expect(getBook('object-oriented-python')?.chapters.map((chapter) => chapter.lessonIds)).toEqual([
      ['objects-state-and-behavior'],
      ['composition-vs-inheritance'],
      ['python-data-model'],
      ['designing-with-dataclasses'],
    ]);

    for (const lesson of [dataModel, dataclasses]) {
      expect(lesson.exercises).toHaveLength(8);
      expect(lesson.exercises.filter((exercise) => exercise.independent).length).toBeGreaterThanOrEqual(
        1,
      );
      expect(new Set(lesson.exercises.map((exercise) => exercise.type))).toEqual(
        new Set(['multiple-choice', 'predict-output', 'short-answer', 'code', 'debug']),
      );
    }
  });

  it('preserves the source examples, tables, and references', () => {
    expect(dataModel.examples.length).toBeGreaterThanOrEqual(8);
    expect(dataModel.stages.analyze.some((block) => block.kind === 'table')).toBe(false);
    expect(dataModel.stages.verify.find((block) => block.kind === 'table')).toBeDefined();
    expect(dataclasses.examples.length).toBeGreaterThanOrEqual(6);
    expect(dataclasses.stages.verify.find((block) => block.kind === 'table')).toBeDefined();
    expect(dataModel.references.map((reference) => reference.url)).toContain(
      'https://docs.python.org/3/reference/datamodel.html',
    );
    expect(dataclasses.references.map((reference) => reference.url)).toContain(
      'https://docs.python.org/3/library/dataclasses.html',
    );
  });

  it('grades concept, output, and short-answer checks deterministically', () => {
    expect(checkMultipleChoice(exerciseOf(dataModel, 'dm-mc-str') as never, 1)).toBe(true);
    expect(checkMultipleChoice(exerciseOf(dataModel, 'dm-mc-hash') as never, 2)).toBe(true);
    const prediction = exerciseOf(dataModel, 'dm-predict-box') as Extract<
      Exercise,
      { type: 'predict-output' }
    >;
    expect(checkPredictOutput(prediction, '0\nFalse')).toBe(true);
    expect(checkPredictOutput(prediction, '0\nTrue')).toBe(false);
    const stop = exerciseOf(dataModel, 'dm-short-stop') as Extract<
      Exercise,
      { type: 'short-answer' }
    >;
    expect(checkShortAnswer(stop, stop.solution)).toBe(true);
    expect(checkShortAnswer(stop, 'None')).toBe(false);

    expect(checkMultipleChoice(exerciseOf(dataclasses, 'dc-mc-purpose') as never, 1)).toBe(true);
    expect(checkMultipleChoice(exerciseOf(dataclasses, 'dc-mc-frozen') as never, 1)).toBe(true);
    const group = exerciseOf(dataclasses, 'dc-predict-group') as Extract<
      Exercise,
      { type: 'predict-output' }
    >;
    expect(checkPredictOutput(group, "['Mina']\n[]")).toBe(true);
    expect(checkPredictOutput(group, "['Mina']\n['Mina']")).toBe(false);
  });

  it('keeps hidden edge cases in evaluator assertions, not starter text', () => {
    const reading = codeOf(dataModel, 'dm-code-reading-list');
    const cart = codeOf(dataclasses, 'dc-code-cart');
    const temperature = codeOf(dataclasses, 'dc-code-temperature');
    expect(reading.tests).toContain('generator input must be accepted');
    expect(reading.tests).toContain('failed add must not change the list');
    expect(cart.tests).toContain('bool quantity must fail');
    expect(cart.tests).toContain('CartItem must be frozen');
    expect(cart.tests).toContain('zero price must be allowed');
    expect(temperature.tests).toContain('invalid unit must raise ValueError');
    expect(temperature.tests).toContain('Temperature must be frozen');
    expect(reading.starterCode).not.toContain('return iter(self._titles)');
    expect(cart.starterCode).not.toContain('raise TypeError');
    expect(temperature.starterCode).not.toContain('self.unit not in');
  });

  (hasPython ? it : it.skip)('rejects flawed implementations with the hidden assertions', () => {
    const cart = codeOf(dataclasses, 'dc-code-cart');
    const flawedCart = `from dataclasses import dataclass, field

@dataclass(frozen=True)
class CartItem:
    sku: str
    quantity: int
    unit_price_cents: int

    def __post_init__(self):
        if not self.sku.strip():
            raise ValueError("sku is required")
        if self.quantity <= 0:
            raise ValueError("quantity must be positive")
        if self.unit_price_cents < 0:
            raise ValueError("unit price cannot be negative")

    @property
    def total_cents(self):
        return self.quantity * self.unit_price_cents


@dataclass
class ShoppingCart:
    items: list[CartItem] = field(default_factory=list)

    def add(self, item):
        self.items.append(item)

    @property
    def total_cents(self):
        return sum(item.total_cents for item in self.items)

    def item_count(self):
        return sum(item.quantity for item in self.items)`;
    const failing = grade(flawedCart, cart);
    expect(failing.outcome.passed).toBe(false);
    expect(failing.stderr).toContain('bool quantity must fail');
  });

  it('renders every new lesson RTL with LTR code and scrollable tables', () => {
    for (const lesson of [dataModel, dataclasses, generators]) {
      const html = renderToStaticMarkup(
        createElement(Blocks, { blocks: lesson.stages.verify, locale: 'fa' }),
      );
      expect(html, lesson.id).toContain('dir="rtl"');
      expect(html, lesson.id).toContain('class="table-scroll"');
      expect(html, lesson.id).toContain('role="region"');
    }
  });
});

describe('Level 3 generators lesson', () => {
  it('registers the first advanced Python lesson and all eight exercises', () => {
    expect(generators.bookId).toBe('advanced-python');
    expect(generators.chapterId).toBe('iterators-and-generators');
    expect(generators.number).toBe(1);
    expect(generators.level).toBe('advanced');
    expect(getLessonsForChapter('iterators-and-generators').map((lesson) => lesson.id)).toEqual([
      'iterators-and-generators',
    ]);
    expect(generators.exercises).toHaveLength(8);
    expect(generators.exercises.filter((exercise) => exercise.independent)).toHaveLength(2);
  });

  it('preserves the generator examples and scoring table', () => {
    expect(generators.examples.map((example) => example.id)).toEqual([
      'generator-countdown',
      'generator-lazy-steps',
      'generator-expression',
      'generator-pipeline',
      'generator-itertools',
      'generator-even-numbers',
    ]);
    const table = generators.stages.verify.find((block) => block.kind === 'table');
    expect(table?.kind).toBe('table');
    if (table?.kind === 'table') expect(table.rows).toContainEqual(['مجموع', '100']);
    expect(generators.references.map((reference) => reference.url)).toContain(
      'https://docs.python.org/3/library/itertools.html',
    );
  });

  it('grades generator concept and output checks deterministically', () => {
    expect(checkMultipleChoice(exerciseOf(generators, 'gen-mc-yield-return') as never, 1)).toBe(true);
    expect(checkMultipleChoice(exerciseOf(generators, 'gen-mc-islice') as never, 2)).toBe(true);
    const prediction = exerciseOf(generators, 'gen-predict-two-pass') as Extract<
      Exercise,
      { type: 'predict-output' }
    >;
    expect(checkPredictOutput(prediction, "A\n['B']\n[]")).toBe(true);
    expect(checkPredictOutput(prediction, "A\n['B']\n['B']")).toBe(false);
    const design = exerciseOf(generators, 'gen-short-design') as Extract<
      Exercise,
      { type: 'short-answer' }
    >;
    expect(checkShortAnswer(design, design.solution)).toBe(true);
    expect(checkShortAnswer(design, 'generator')).toBe(true);
  });

  it('keeps hidden generator edge cases in assertions and out of starters', () => {
    const pipeline = codeOf(generators, 'gen-code-pipeline');
    const chunked = codeOf(generators, 'gen-code-chunked');
    expect(pipeline.tests).toContain('parse_scores must be lazy before next');
    expect(pipeline.tests).toContain('minimum 100 boundary');
    expect(chunked.tests).toContain('chunked must not eagerly consume input');
    expect(chunked.tests).toContain('bool size must fail');
    expect(chunked.tests).toContain('incomplete last chunk');
    expect(pipeline.starterCode).not.toContain('yield name, score');
    expect(chunked.starterCode).not.toContain('iterator = iter(iterable)');
  });

  (hasPython ? it : it.skip)('runs the pipeline solution and rejects an eager parse implementation', () => {
    const pipeline = codeOf(generators, 'gen-code-pipeline');
    const passing = grade(pipeline.solution, pipeline);
    expect(passing.outcome.passed, passing.outcome.message).toBe(true);

    const eager = `def parse_scores(rows):
    rows = list(rows)
    for row in rows:
        parts = row.split(",")
        if len(parts) != 2:
            continue
        name, raw = parts[0].strip(), parts[1].strip()
        try:
            score = int(raw)
        except ValueError:
            continue
        if name and 0 <= score <= 100:
            yield name, score


def passing_scores(rows, minimum=60):
    for name, score in parse_scores(rows):
        if score >= minimum:
            yield name, score


def average_score(rows):
    total = 0
    count = 0
    for _, score in parse_scores(rows):
        total += score
        count += 1
    return None if count == 0 else total / count`;
    const failing = grade(eager, pipeline);
    expect(failing.outcome.passed).toBe(false);
    expect(failing.stderr).toContain('parse_scores must be lazy before next');
  });
});

