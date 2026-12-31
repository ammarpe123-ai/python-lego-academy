import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { books, getBook } from '../data/curriculum';
import { getLessonsForBook, lessons } from '../data/lessons';
import { hasPersianContent } from '../data/lessons/fa';
import { lessonTranslations } from '../data/lessons/fa';
import { skillLabel } from '../i18n/labels';
import { faMinutes, faNum, faPercent } from '../i18n/fa';
import { LEVEL_BAND_LABELS, STAGES, STAGE_META, type Block, type Exercise } from '../types';
import { BidiText, BlockView, InlineText } from '../components/Blocks';
import { ExerciseSolution } from '../components/ExerciseCard';
import { RuntimeChip } from '../components/CodeExample';

const PERSIAN = /[\u0600-\u06FF]/;

function textOf(block: Block): string {
  const parts: string[] = [];
  for (const value of Object.values(block)) {
    if (typeof value === 'string') parts.push(value);
    if (Array.isArray(value)) {
      for (const item of value) {
        if (typeof item === 'string') parts.push(item);
        else if (item && typeof item === 'object') parts.push(...Object.values(item).filter((entry) => typeof entry === 'string'));
      }
    }
  }
  return parts.join(' ');
}

describe('Persian-first shell', () => {
  it('declares Persian as the document language and RTL direction', () => {
    const html = readFileSync('index.html', 'utf8');
    expect(html).toContain('lang="fa"');
    expect(html).toContain('dir="rtl"');
    expect(html).toMatch(/<title>[^<]*[\u0600-\u06FF][^<]*<\/title>/);
  });

  it('has Persian labels for every stage and level band', () => {
    for (const stage of STAGES) {
      expect(STAGE_META[stage].label).toMatch(PERSIAN);
      expect(STAGE_META[stage].description).toMatch(PERSIAN);
    }
    for (const label of Object.values(LEVEL_BAND_LABELS)) {
      expect(label).toMatch(PERSIAN);
    }
  });

  it('formats numbers and durations with Persian digits', () => {
    expect(faNum(1234)).toBe('۱۲۳۴');
    expect(faPercent(42)).toBe('۴۲٪');
    expect(faMinutes(35)).toContain('۳۵');
    expect(faMinutes(35)).toMatch(PERSIAN);
  });
});

describe('Persian Book 1 content', () => {
  const book = getBook('programming-foundations');
  const bookLessons = getLessonsForBook('programming-foundations');

  it('localises every authored Level 0 lesson', () => {
    expect(book).toBeDefined();
    expect(bookLessons.length).toBeGreaterThan(0);
    for (const lesson of bookLessons) {
      expect(hasPersianContent(lesson.id), lesson.id).toBe(true);
      expect(lesson.contentLocale).toBe('fa');
      expect(lesson.title).toMatch(PERSIAN);
      expect(lesson.summary).toMatch(PERSIAN);
      expect(lesson.objectives.every((objective) => PERSIAN.test(objective))).toBe(true);
    }
  });

  it('keeps every guided exercise translated in Persian', () => {
    for (const lesson of bookLessons) {
      for (const exercise of lesson.exercises) {
        expect(exercise.title, `${lesson.id}/${exercise.id}`).toMatch(PERSIAN);
        expect(exercise.prompt, `${lesson.id}/${exercise.id}`).toMatch(PERSIAN);
        expect(exercise.hints.length, `${lesson.id}/${exercise.id}`).toBeGreaterThan(0);
        for (const hint of exercise.hints) expect(hint).toMatch(PERSIAN);
        expect(exercise.explanation).toMatch(PERSIAN);
      }
    }
  });

  it('writes every prose block primarily in Persian', () => {
    for (const lesson of bookLessons) {
      for (const stage of STAGES) {
        for (const block of lesson.stages[stage]) {
          if (block.kind !== 'p' && block.kind !== 'callout' && block.kind !== 'h') continue;
          const text = textOf(block).replace(/`[^`]+`/g, '');
          expect(PERSIAN.test(text), `${lesson.id}/${stage}`).toBe(true);
          const persianLetters = (text.match(/[\u0600-\u06FF]/g) ?? []).length;
          const englishWords = (text.match(/[A-Za-z]{4,}/g) ?? []).length;
          expect(englishWords, `${lesson.id}/${stage}: ${text}`).toBeLessThan(persianLetters);
        }
      }
    }
  });

  it('preserves exercise ids and counts during localisation', () => {
    for (const lessonId of Object.keys(lessonTranslations)) {
      const lesson = lessons.find((candidate) => candidate.id === lessonId);
      expect(lesson, lessonId).toBeDefined();
      const expected = new Set(Object.keys(lessonTranslations[lessonId]!.exercises ?? {}));
      const actual = new Set(lesson!.exercises.map((exercise) => exercise.id));
      expect(actual).toEqual(expected);
    }
  });

  it('keeps Level 1 honest about its English source content', () => {
    const coreLessons = getLessonsForBook('python-core');
    expect(coreLessons.length).toBeGreaterThan(0);
    for (const lesson of coreLessons) {
      expect(lesson.contentLocale).toBe('en');
      expect(hasPersianContent(lesson.id)).toBe(false);
    }
  });

  it('ships twelve books with four books containing authored lessons', () => {
    expect(books).toHaveLength(12);
    expect(books.filter((candidate) => candidate.status === 'authored').map((candidate) => candidate.id)).toEqual([
      'programming-foundations',
      'python-core',
      'object-oriented-python',
      'advanced-python',
    ]);
  });
});

describe('Persian Level 2 authored lessons', () => {
  const lessons = getLessonsForBook('object-oriented-python');

  it('authors all four Level 2 lessons directly in Persian', () => {
    expect(lessons.map((lesson) => lesson.id)).toEqual([
      'objects-state-and-behavior',
      'composition-vs-inheritance',
      'python-data-model',
      'designing-with-dataclasses',
    ]);
    for (const lesson of lessons) {
      expect(lesson.contentLocale, lesson.id).toBe('fa');
      expect(lesson.title, lesson.id).toMatch(PERSIAN);
      expect(lesson.summary, lesson.id).toMatch(PERSIAN);
      expect(lesson.objectives.every((objective) => PERSIAN.test(objective)), lesson.id).toBe(true);
      expect(hasPersianContent(lesson.id), lesson.id).toBe(false);
    }
  });

  it('keeps every Level 2 exercise prompt and explanation Persian', () => {
    for (const lesson of lessons) {
      for (const exercise of lesson.exercises) {
        expect(exercise.title, `${lesson.id}/${exercise.id}`).toMatch(PERSIAN);
        expect(exercise.prompt, `${lesson.id}/${exercise.id}`).toMatch(PERSIAN);
        expect(exercise.explanation, `${lesson.id}/${exercise.id}`).toMatch(PERSIAN);
        for (const hint of exercise.hints) {
          expect(hint, `${lesson.id}/${exercise.id}`).toMatch(PERSIAN);
        }
      }
    }
  });
});

describe('Persian technical labels', () => {
  it('translates known English skill names and keeps unknown identifiers', () => {
    expect(skillLabel('Functions')).toBe('تابع‌ها');
    expect(skillLabel('Tracebacks')).toBe('ردپای خطا');
    expect(skillLabel('CustomSkill')).toBe('CustomSkill');
  });
});


describe('Bidirectional inline content', () => {
  it('isolates a complete Latin run without splitting words', () => {
    const html = renderToStaticMarkup(
      createElement(BidiText, { text: 'این کد print("Hello, world!") را چاپ می‌کند.' }),
    );
    expect(html).toContain('<bdi>print(&quot;Hello, world!&quot;)</bdi>');
    expect(html).not.toContain('<bdi>w</bdi>orld');
  });

  it('marks backticked code as an LTR English inline element', () => {
    const html = renderToStaticMarkup(
      createElement(InlineText, { text: 'تابع `print()` خروجی می‌دهد.' }),
    );
    expect(html).toContain('<code dir="ltr" lang="en">print()</code>');
  });
});

describe('Persian interface details', () => {
  it('uses Persian digits for ordered step markers', () => {
    const html = renderToStaticMarkup(
      createElement(BlockView, {
        block: {
          kind: 'steps',
          items: [{ title: 'گام', text: 'توضیح' }],
        },
      }),
    );
    expect(html).toContain('۱');
    expect(html).not.toContain('>1</span>');
  });

  it('renders prose solutions in content direction rather than as code', () => {
    const exercise: Exercise = {
      id: 'mc-solution',
      type: 'multiple-choice',
      title: 'پرسش',
      prompt: 'پاسخ را انتخاب کن.',
      hints: ['راهنما'],
      solution: '4 * 3',
      explanation: 'توضیح',
      options: ['print(total)', 'total = 5', '4 * 3', 'if total > 0:'],
      correctIndex: 2,
    };
    const html = renderToStaticMarkup(createElement(ExerciseSolution, { exercise }));
    expect(html).toContain('<p class="solution-text" dir="auto">');
    expect(html).toContain('<bdi>4 * 3</bdi>');
    expect(html).not.toContain('<pre');
  });

  it('renders code solutions as LTR code', () => {
    const exercise: Exercise = {
      id: 'code-solution',
      type: 'code',
      title: 'کد',
      prompt: 'تابع را بنویس.',
      hints: ['راهنما'],
      solution: 'def double(value):\n    return value * 2',
      explanation: 'توضیح',
      starterCode: 'def double(value):\n    pass',
      tests: 'assert double(2) == 4',
    };
    const html = renderToStaticMarkup(createElement(ExerciseSolution, { exercise }));
    expect(html).toContain('<pre dir="ltr" lang="en" tabindex="0">');
    expect(html).not.toContain('solution-text');
  });

  it('announces runtime status changes politely', () => {
    const html = renderToStaticMarkup(createElement(RuntimeChip, { status: 'loading' }));
    expect(html).toContain('role="status"');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('در حال بارگذاری پایتون…');
  });
});
