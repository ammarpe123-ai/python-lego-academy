import { describe, expect, it } from 'vitest';
import { books, getBook } from '../data/curriculum';
import { getLevel, LEVELS } from '../data/levels';
import { lessons, TOTAL_AUTHORED_LESSONS, TOTAL_EXERCISES } from '../data/lessons';
import { checkShortAnswer } from '../lib/exercises';
import { STAGES, type Exercise } from '../types';

const EXPECTED_TITLES = [
  'بنیادهای برنامه‌نویسی',
  'هستهٔ پایتون',
  'پایتون شیءگرا',
  'پایتون پیشرفته',
  'الگوریتم‌ها و ساختار داده',
  'مهندسی نرم‌افزار حرفه‌ای',
  'مهندسی بک‌اند',
  'مهندسی داده',
  'یادگیری ماشین',
  'یادگیری عمیق',
  'مهندسی هوش مصنوعی',
  'آزمایشگاه مهندسی ارشد',
];

const OFFICIAL_REFERENCE_HOSTS = [
  'https://docs.python.org/',
  'https://peps.python.org/',
  'https://wiki.python.org/',
];

describe('curriculum integrity', () => {
  it('contains exactly 12 books in the required order', () => {
    expect(books).toHaveLength(12);
    expect(books.map((book) => book.number)).toEqual(
      Array.from({ length: 12 }, (_, index) => index + 1),
    );
    expect(books.map((book) => book.title)).toEqual(EXPECTED_TITLES);
  });

  it('has unique book ids and chapter ids', () => {
    const bookIds = books.map((book) => book.id);
    expect(new Set(bookIds).size).toBe(bookIds.length);

    const chapterIds = books.flatMap((book) => book.chapters.map((chapter) => chapter.id));
    expect(new Set(chapterIds).size).toBe(chapterIds.length);
  });

  it('organises every book under one of seven levels, in non-decreasing order', () => {
    expect(LEVELS).toHaveLength(7);
    expect(LEVELS.map((level) => level.id)).toEqual([0, 1, 2, 3, 4, 5, 6]);

    for (const [index, level] of LEVELS.entries()) {
      expect(level.name.length, `level ${level.id}`).toBeGreaterThan(2);
      expect(level.goal.length, `level ${level.id}`).toBeGreaterThan(20);
      expect(level.masteryGate.length, `level ${level.id}`).toBeGreaterThan(20);
      expect(level.revision.length, `level ${level.id}`).toBeGreaterThan(20);
      const expectedPrerequisites =
        index === 0 ? [] : [LEVELS[index - 1]!.id];
      expect(level.prerequisites).toEqual(expectedPrerequisites);
    }

    let previousLevel = -1;
    for (const book of books) {
      expect(getLevel(book.levelId), book.id).toBeDefined();
      expect(book.levelId, book.id).toBeGreaterThanOrEqual(previousLevel);
      previousLevel = book.levelId;
    }
    expect(new Set(books.map((book) => book.levelId)).size).toBe(7);
  });

  it('marks the four books with authored lessons and keeps the rest honestly outlined', () => {
    const authored = books.filter((book) => book.status === 'authored');
    expect(authored.map((book) => book.id)).toEqual([
      'programming-foundations',
      'python-core',
      'object-oriented-python',
      'advanced-python',
    ]);

    for (const book of books.filter((candidate) => candidate.status === 'outline')) {
      expect(book.chapters.every((chapter) => chapter.lessonIds.length === 0), book.id).toBe(true);
    }
  });

  it('publishes twenty-three complete lessons and one hundred fifty-six exercises', () => {
    expect(TOTAL_AUTHORED_LESSONS).toBe(23);
    expect(lessons).toHaveLength(23);
    expect(TOTAL_EXERCISES).toBe(156);
    expect(lessons.map((lesson) => lesson.id)).toEqual([
      'running-python-and-first-steps',
      'what-a-program-is',
      'algorithms-precise-steps',
      'values-types-and-names',
      'control-flow',
      'first-functions',
      'reading-errors-and-debugging',
      'strings-in-depth',
      'lists-and-tuples',
      'dictionaries-and-sets',
      'functions-as-building-blocks',
      'modules-and-the-standard-library',
      'files-and-exceptions',
      'testing-with-assert',
      'objects-state-and-behavior',
      'composition-vs-inheritance',
      'python-data-model',
      'designing-with-dataclasses',
      'iterators-and-generators',
      'decorators',
      'context-managers',
      'typing-protocols',
      'concurrency-async-io',
    ]);
  });

  it('links every authored lesson to a real book and chapter in both directions', () => {
    for (const lesson of lessons) {
      const book = getBook(lesson.bookId);
      expect(book, `missing book ${lesson.bookId}`).toBeDefined();
      const chapter = book?.chapters.find((candidate) => candidate.id === lesson.chapterId);
      expect(chapter, `missing chapter ${lesson.chapterId}`).toBeDefined();
      expect(chapter?.lessonIds).toContain(lesson.id);
    }

    for (const book of books.filter((candidate) => candidate.status === 'authored')) {
      for (const chapter of book.chapters) {
        for (const lessonId of chapter.lessonIds) {
          expect(
            lessons.some((lesson) => lesson.id === lessonId),
            `chapter ${chapter.id} references missing lesson ${lessonId}`,
          ).toBe(true);
        }
      }
    }
  });

  it('gives every authored lesson complete teaching structure', () => {
    for (const lesson of lessons) {
      expect(lesson.title.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.summary.length, lesson.id).toBeGreaterThan(20);
      expect(lesson.objectives.length, lesson.id).toBeGreaterThanOrEqual(3);
      expect(lesson.skills.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.exercises.length, lesson.id).toBeGreaterThanOrEqual(5);
      expect(lesson.analogy.length, `${lesson.id} analogy`).toBeGreaterThan(30);
      expect(lesson.keyTerms.length, `${lesson.id} key terms`).toBeGreaterThanOrEqual(4);
      expect(lesson.walkthrough.lines.length, `${lesson.id} walkthrough`).toBeGreaterThanOrEqual(4);
      expect(lesson.walkthrough.description.length, `${lesson.id} walkthrough description`).toBeGreaterThan(15);
      expect(lesson.commonMistakes.length, `${lesson.id} mistakes`).toBeGreaterThanOrEqual(2);
      expect(lesson.recap.length, `${lesson.id} recap`).toBeGreaterThanOrEqual(3);
      expect(lesson.nextSteps.length, `${lesson.id} next steps`).toBeGreaterThanOrEqual(2);
      expect(lesson.references.length, `${lesson.id} references`).toBeGreaterThanOrEqual(2);

      for (const stage of STAGES) {
        expect(lesson.stages[stage].length, `${lesson.id}/${stage}`).toBeGreaterThan(0);
      }

      for (const perspective of ['beginner', 'intermediate', 'advanced'] as const) {
        expect(lesson.perspectives[perspective].length, `${lesson.id}/${perspective}`).toBeGreaterThan(
          30,
        );
      }
    }
  });

  it('defines every key term, mistake fix, and reference precisely', () => {
    for (const lesson of lessons) {
      const terms = lesson.keyTerms.map((term) => term.term);
      expect(new Set(terms).size, `${lesson.id} duplicate term`).toBe(terms.length);
      for (const term of lesson.keyTerms) {
        expect(term.definition.length, `${lesson.id}/${term.term}`).toBeGreaterThan(15);
      }
      for (const mistake of lesson.commonMistakes) {
        expect(mistake.mistake.length, lesson.id).toBeGreaterThan(10);
        expect(mistake.fix.length, lesson.id).toBeGreaterThan(10);
      }
      for (const reference of lesson.references) {
        expect(
          OFFICIAL_REFERENCE_HOSTS.some((host) => reference.url.startsWith(host)),
          `${lesson.id} reference ${reference.url} must be an official Python source`,
        ).toBe(true);
        expect(reference.title.length, lesson.id).toBeGreaterThan(5);
      }
    }
  });

  it('keeps prerequisite lessons real, acyclic, and earlier in the canonical order', () => {
    const position = new Map(lessons.map((lesson, index) => [lesson.id, index]));

    for (const lesson of lessons) {
      for (const prerequisiteId of lesson.prerequisites) {
        expect(prerequisiteId, `${lesson.id} cannot require itself`).not.toBe(lesson.id);
        expect(position.has(prerequisiteId), `${lesson.id} requires ${prerequisiteId}`).toBe(true);
        expect(position.get(prerequisiteId)!, `${lesson.id} requires a later lesson`).toBeLessThan(
          position.get(lesson.id)!,
        );
      }
    }
  });

  it('covers every exercise family and independent practice in each lesson', () => {
    for (const lesson of lessons) {
      const types = new Set(lesson.exercises.map((exercise) => exercise.type));
      for (const type of ['multiple-choice', 'predict-output', 'short-answer', 'code', 'debug'] as const) {
        expect(types.has(type), `${lesson.id} is missing ${type}`).toBe(true);
      }
      expect(
        lesson.exercises.some((exercise) => exercise.independent === true),
        `${lesson.id} needs independent practice`,
      ).toBe(true);
      expect(
        lesson.exercises.filter((exercise) => exercise.independent === true).length,
        `${lesson.id} independent exercise count`,
      ).toBeGreaterThanOrEqual(1);
    }
  });

  it('uses globally unique exercise ids', () => {
    const ids = lessons.flatMap((lesson) => lesson.exercises.map((exercise) => exercise.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('gives every exercise a clear prompt, hints, solution, and explanation', () => {
    for (const lesson of lessons) {
      for (const exercise of lesson.exercises) {
        expect(exercise.title.length, exercise.id).toBeGreaterThan(0);
        expect(exercise.prompt.length, exercise.id).toBeGreaterThan(10);
        expect(exercise.hints.length, exercise.id).toBeGreaterThan(0);
        expect(exercise.solution.length, exercise.id).toBeGreaterThan(0);
        expect(exercise.explanation.length, exercise.id).toBeGreaterThan(20);
        for (const hint of exercise.hints) expect(hint.length, exercise.id).toBeGreaterThan(5);
      }
    }
  });

  it('keeps multiple-choice questions unambiguous and fully explained', () => {
    for (const lesson of lessons) {
      for (const exercise of lesson.exercises) {
        if (exercise.type !== 'multiple-choice') continue;
        expect(exercise.options.length, exercise.id).toBeGreaterThanOrEqual(3);
        expect(new Set(exercise.options).size, `${exercise.id} duplicate options`).toBe(
          exercise.options.length,
        );
        expect(exercise.correctIndex, exercise.id).toBeGreaterThanOrEqual(0);
        expect(exercise.correctIndex, exercise.id).toBeLessThan(exercise.options.length);
        expect(exercise.options.length, exercise.id).toBeGreaterThan(1);
        for (const option of exercise.options) {
          expect(/all of the above|none of the above/i.test(option), exercise.id).toBe(false);
        }
        expect(
          exercise.optionExplanations,
          `${exercise.id} must explain every option, including distractors`,
        ).toBeDefined();
        expect(exercise.optionExplanations!.length, `${exercise.id} option explanations`).toBe(
          exercise.options.length,
        );
        for (const explanation of exercise.optionExplanations!) {
          expect(explanation.length, exercise.id).toBeGreaterThan(15);
        }
      }
    }
  });

  it('gives every code exercise an executable check and every short answer a consistent key', () => {
    for (const lesson of lessons) {
      for (const exercise of lesson.exercises) {
        if (exercise.type === 'code' || exercise.type === 'debug') {
          expect(exercise.starterCode.length, exercise.id).toBeGreaterThan(0);
          expect(exercise.tests.trim().length, exercise.id).toBeGreaterThan(0);
        }
        if (exercise.type === 'predict-output') {
          expect(exercise.code.trim().length, exercise.id).toBeGreaterThan(0);
          expect(exercise.expectedOutput.trim().length, exercise.id).toBeGreaterThan(0);
        }
        if (exercise.type === 'short-answer') {
          expect(exercise.acceptedAnswers.length, exercise.id).toBeGreaterThan(0);
          expect(
            checkShortAnswer(exercise, exercise.solution),
            `${exercise.id} solution must be an accepted answer`,
          ).toBe(true);
        }
      }
    }
  });

  it('does not use browser-unsupported input() in executable lesson code', () => {
    const executable: Array<{ label: string; code: string }> = [];
    for (const lesson of lessons) {
      for (const example of lesson.examples) {
        executable.push({ label: `${lesson.id}/example/${example.id}`, code: example.code });
      }
      for (const exercise of lesson.exercises) {
        if (exercise.type === 'predict-output') {
          executable.push({ label: `${lesson.id}/${exercise.id}`, code: exercise.code });
        }
        if (exercise.type === 'code' || exercise.type === 'debug') {
          executable.push({ label: `${lesson.id}/${exercise.id}/starter`, code: exercise.starterCode });
          executable.push({ label: `${lesson.id}/${exercise.id}/solution`, code: exercise.solution });
        }
      }
    }

    for (const entry of executable) {
      expect(/\binput\s*\(/.test(entry.code), `${entry.label} uses input()`).toBe(false);
    }
  });

  it('keeps always-on lesson prose free of implementation internals at Level 0', () => {
    const banned = /\b(CPython|bytecode|virtual machine|GIL|reference counting)\b/i;
    for (const lesson of lessons) {
      const book = getBook(lesson.bookId);
      if (!book || book.levelId !== 0) continue;
      const alwaysOn = [
        lesson.summary,
        ...lesson.objectives,
        lesson.analogy,
        ...lesson.keyTerms.flatMap((term) => [term.term, term.definition]),
        ...lesson.recap,
        ...STAGES.flatMap((stage) =>
          lesson.stages[stage].map((block) => ('text' in block ? block.text : '')),
        ),
      ].join('\n');
      expect(banned.test(alwaysOn), `${lesson.id} leaks implementation internals`).toBe(false);
    }
  });

  it('maps every authored lesson to an available level with an authored book', () => {
    for (const lesson of lessons) {
      const book = getBook(lesson.bookId);
      expect(book?.status, lesson.id).toBe('authored');
      expect(book?.levelId, lesson.id).toBeGreaterThanOrEqual(0);
      expect(book?.levelId, lesson.id).toBeLessThanOrEqual(6);
    }
  });

  it('uses only exercise types defined by the content model', () => {
    const known = new Set<Exercise['type']>([
      'multiple-choice',
      'predict-output',
      'short-answer',
      'code',
      'debug',
    ]);
    for (const lesson of lessons) {
      for (const exercise of lesson.exercises) {
        expect(known.has(exercise.type), `${lesson.id}/${exercise.id}`).toBe(true);
      }
    }
  });
});
