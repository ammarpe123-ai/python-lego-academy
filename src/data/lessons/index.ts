import type { Lesson, LessonCore } from '../../types';
import { books } from '../curriculum';
import { extraExercises } from './extraExercises';
import { foundationsLessons } from './foundations';
import { lessonGuides } from './guides';
import { localise } from './fa';
import { newLessons } from './newLessons';
import { pythonCoreLessons } from './pythonCore';

const bookOrder = new Map(books.map((book) => [book.id, book.number]));
const chapterOrder = new Map(
  books.flatMap((book) =>
    book.chapters.map((chapter) => [chapter.id, chapter.number] as const),
  ),
);

function withGuide(core: LessonCore): Lesson {
  const guide = lessonGuides[core.id];
  if (!guide) {
    throw new Error(`Lesson ${core.id} has no teaching guide (analogy, key terms, references).`);
  }
  return {
    ...core,
    ...guide,
    exercises: [...core.exercises, ...(extraExercises[core.id] ?? [])],
  };
}

function lessonSortKey(lesson: Lesson): [number, number, number] {
  return [
    bookOrder.get(lesson.bookId) ?? Number.MAX_SAFE_INTEGER,
    chapterOrder.get(lesson.chapterId) ?? Number.MAX_SAFE_INTEGER,
    lesson.number,
  ];
}

/** Canonical learning order: book, then chapter, then lesson number. */
export const lessons: Lesson[] = [
  ...foundationsLessons.map(withGuide),
  ...pythonCoreLessons.map(withGuide),
  ...newLessons,
]
  .sort((a, b) => {
    const [aBook, aChapter, aNumber] = lessonSortKey(a);
    const [bBook, bChapter, bNumber] = lessonSortKey(b);
    return aBook - bBook || aChapter - bChapter || aNumber - bNumber;
  })
  .map((lesson) => (lesson.contentLocale ? lesson : { ...lesson, contentLocale: 'en' as const }))
  .map(localise);

export const lessonsById = new Map(lessons.map((lesson) => [lesson.id, lesson]));

export function getLesson(lessonId: string): Lesson | undefined {
  return lessonsById.get(lessonId);
}

export function getLessonsForBook(bookId: string): Lesson[] {
  return lessons.filter((lesson) => lesson.bookId === bookId);
}

export function getLessonsForChapter(chapterId: string): Lesson[] {
  return lessons.filter((lesson) => lesson.chapterId === chapterId);
}

export function getAuthoredLessonCount(bookId: string): number {
  return lessons.filter((lesson) => lesson.bookId === bookId).length;
}

export const TOTAL_AUTHORED_LESSONS = lessons.length;
export const TOTAL_EXERCISES = lessons.reduce((sum, lesson) => sum + lesson.exercises.length, 0);
