import { describe, expect, it } from 'vitest';
import { books, getBook } from '../data/curriculum';
import { lessons, TOTAL_AUTHORED_LESSONS, TOTAL_EXERCISES } from '../data/lessons';
import { STAGES } from '../types';

const EXPECTED_TITLES = [
  'Programming Foundations',
  'Python Core',
  'Object-Oriented Python',
  'Advanced Python',
  'Algorithms & Data Structures',
  'Professional Software Engineering',
  'Backend Engineering',
  'Data Engineering',
  'Machine Learning',
  'Deep Learning',
  'AI Engineering',
  'Senior Engineering Laboratory',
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

  it('marks exactly two books as authored', () => {
    const authored = books.filter((book) => book.status === 'authored');
    expect(authored.map((book) => book.id)).toEqual(['programming-foundations', 'python-core']);
  });

  it('authors nine lessons and thirty-six exercises', () => {
    expect(TOTAL_AUTHORED_LESSONS).toBe(9);
    expect(lessons).toHaveLength(9);
    expect(TOTAL_EXERCISES).toBe(36);
  });

  it('links every authored lesson to a real book and chapter', () => {
    for (const lesson of lessons) {
      const book = getBook(lesson.bookId);
      expect(book, `missing book ${lesson.bookId}`).toBeDefined();
      const chapter = book?.chapters.find((candidate) => candidate.id === lesson.chapterId);
      expect(chapter, `missing chapter ${lesson.chapterId}`).toBeDefined();
      expect(chapter?.lessonIds).toContain(lesson.id);
    }
  });

  it('publishes every authored lesson in a chapter', () => {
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
      expect(lesson.exercises.length, lesson.id).toBeGreaterThan(0);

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

  it('gives every exercise the required support fields', () => {
    for (const lesson of lessons) {
      for (const exercise of lesson.exercises) {
        expect(exercise.title.length, exercise.id).toBeGreaterThan(0);
        expect(exercise.prompt.length, exercise.id).toBeGreaterThan(10);
        expect(exercise.hints.length, exercise.id).toBeGreaterThan(0);
        expect(exercise.solution.length, exercise.id).toBeGreaterThan(0);
        expect(exercise.explanation.length, exercise.id).toBeGreaterThan(20);
      }
    }
  });

  it('covers every exercise family in each authored lesson', () => {
    for (const lesson of lessons) {
      const types = new Set(lesson.exercises.map((exercise) => exercise.type));
      expect(types.has('multiple-choice'), lesson.id).toBe(true);
      expect(types.has('predict-output'), lesson.id).toBe(true);
      expect(types.has('short-answer'), lesson.id).toBe(true);
      expect(types.has('code') || types.has('debug'), lesson.id).toBe(true);
    }
  });

  it('uses globally unique exercise ids', () => {
    const ids = lessons.flatMap((lesson) => lesson.exercises.map((exercise) => exercise.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('gives every code or debug exercise an executable check', () => {
    for (const lesson of lessons) {
      for (const exercise of lesson.exercises) {
        if (exercise.type === 'code' || exercise.type === 'debug') {
          expect(exercise.starterCode.length, exercise.id).toBeGreaterThan(0);
          expect(
            exercise.tests.trim().length > 0 || exercise.expectedOutput !== undefined,
            exercise.id,
          ).toBe(true);
        }
        if (exercise.type === 'multiple-choice') {
          expect(exercise.options.length).toBeGreaterThan(1);
          expect(exercise.correctIndex).toBeGreaterThanOrEqual(0);
          expect(exercise.correctIndex).toBeLessThan(exercise.options.length);
        }
        if (exercise.type === 'short-answer') {
          expect(exercise.acceptedAnswers.length).toBeGreaterThan(0);
        }
      }
    }
  });
});
