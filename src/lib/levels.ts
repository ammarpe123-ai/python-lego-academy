import type { Book, Lesson, LevelId } from '../types';
import { books } from '../data/curriculum';
import { getLevel, LEVELS, type LevelDefinition } from '../data/levels';
import { lessons } from '../data/lessons';
import {
  countPassedExercises,
  getExerciseStats,
  getLessonStatus,
  isLessonMastered,
  type ProgressState,
} from './progress';

export type LevelStatus = 'unavailable' | 'locked' | 'available' | 'in-progress' | 'complete';

export interface LevelProgress {
  level: LevelDefinition;
  books: Book[];
  lessons: Lesson[];
  authoredLessons: number;
  masteredLessons: number;
  readingLessons: number;
  exercisesPassed: number;
  exercisesTotal: number;
  available: boolean;
  prerequisitesMet: boolean;
  complete: boolean;
  status: LevelStatus;
  nextLesson?: Lesson;
}

export function getBooksForLevel(levelId: LevelId): Book[] {
  return books.filter((book) => book.levelId === levelId);
}

export function getLessonsForLevel(levelId: LevelId): Lesson[] {
  const bookIds = new Set(getBooksForLevel(levelId).map((book) => book.id));
  return lessons.filter((lesson) => bookIds.has(lesson.bookId));
}

export function getLevelForLesson(lesson: Lesson): LevelDefinition {
  const book = books.find((candidate) => candidate.id === lesson.bookId);
  return getLevel(book ? book.levelId : 0);
}

export function getLevelProgress(levelId: LevelId, state: ProgressState): LevelProgress {
  const level = getLevel(levelId);
  const levelBooks = getBooksForLevel(levelId);
  const levelLessons = getLessonsForLevel(levelId);
  const masteredLessons = levelLessons.filter((lesson) => isLessonMastered(state, lesson)).length;
  const readingLessons = levelLessons.filter((lesson) => {
    const status = getLessonStatus(state, lesson);
    return status === 'reading' || status === 'practiced' || status === 'mastered';
  }).length;
  const exercisesTotal = levelLessons.reduce((sum, lesson) => sum + lesson.exercises.length, 0);
  const exercisesPassed = countPassedExercises(state, levelLessons);
  const available = levelLessons.length > 0;
  const prerequisitesMet = level.prerequisites.every((required) => {
    const prerequisite = getLevelProgress(required, state);
    return prerequisite.complete;
  });
  const complete = available && masteredLessons === levelLessons.length;
  const nextLesson = levelLessons.find((lesson) => getLessonStatus(state, lesson) !== 'mastered');

  let status: LevelStatus;
  if (!available) status = 'unavailable';
  else if (complete) status = 'complete';
  else if (!prerequisitesMet) status = 'locked';
  else if (levelLessons.some((lesson) => getLessonStatus(state, lesson) !== 'not-started')) {
    status = 'in-progress';
  } else status = 'available';

  return {
    level,
    books: levelBooks,
    lessons: levelLessons,
    authoredLessons: levelLessons.length,
    masteredLessons,
    readingLessons,
    exercisesPassed,
    exercisesTotal,
    available,
    prerequisitesMet,
    complete,
    status,
    nextLesson,
  };
}

export function getAllLevelProgress(state: ProgressState): LevelProgress[] {
  return LEVELS.map((level) => getLevelProgress(level.id, state));
}

/** The first level that is available, not complete, and allowed by prerequisites. */
export function getRecommendedLevel(state: ProgressState): LevelProgress | undefined {
  const progress = getAllLevelProgress(state);
  return (
    progress.find((entry) => entry.available && !entry.complete && entry.prerequisitesMet) ??
    progress.find((entry) => entry.available && !entry.complete)
  );
}

export function getLevelExercisePercent(level: LevelProgress): number {
  return level.exercisesTotal === 0
    ? 0
    : Math.round((level.exercisesPassed / level.exercisesTotal) * 100);
}

export function getLevelLessonStats(level: LevelProgress, state: ProgressState) {
  return level.lessons.map((lesson) => ({
    lesson,
    status: getLessonStatus(state, lesson),
    exercises: getExerciseStats(state, lesson),
  }));
}
