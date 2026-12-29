import type { Lesson } from '../../types';
import { foundationsLessons } from './foundations';
import { pythonCoreLessons } from './pythonCore';

export const lessons: Lesson[] = [...foundationsLessons, ...pythonCoreLessons];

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
