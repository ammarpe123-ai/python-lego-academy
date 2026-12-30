import type { Book, Lesson } from '../types';
import { faNum } from '../i18n/fa';
import {
  countMasteredLessons,
  countPassedExercises,
  countReadingComplete,
  getExerciseStats,
  getLessonProgress,
  isLessonMastered,
  type ProgressState,
} from './progress';

export interface BookStats {
  authoredLessons: number;
  masteredLessons: number;
  readingComplete: number;
  exercisesPassed: number;
  exercisesTotal: number;
  percent: number;
}

export function getBookStats(_book: Book, bookLessons: Lesson[], state: ProgressState): BookStats {
  const authoredLessons = bookLessons.length;
  const masteredLessons = countMasteredLessons(state, bookLessons);
  const exercisesTotal = bookLessons.reduce((sum, lesson) => sum + lesson.exercises.length, 0);
  const exercisesPassed = countPassedExercises(state, bookLessons);

  return {
    authoredLessons,
    masteredLessons,
    readingComplete: countReadingComplete(state, bookLessons),
    exercisesPassed,
    exercisesTotal,
    percent: authoredLessons === 0 ? 0 : Math.round((masteredLessons / authoredLessons) * 100),
  };
}

export interface OverallStats {
  lessonsTotal: number;
  lessonsMastered: number;
  lessonsReadingComplete: number;
  lessonsStarted: number;
  exercisesTotal: number;
  exercisesPassed: number;
  masteryPercent: number;
  exercisePercent: number;
}

export function getOverallStats(lessons: Lesson[], state: ProgressState): OverallStats {
  const lessonsTotal = lessons.length;
  const lessonsMastered = countMasteredLessons(state, lessons);
  const lessonsReadingComplete = countReadingComplete(state, lessons);
  const lessonsStarted = lessons.filter((lesson) => {
    const progress = getLessonProgress(state, lesson.id);
    return Boolean(progress.lastOpenedAt) || progress.stages.length > 0;
  }).length;
  const exercisesTotal = lessons.reduce((sum, lesson) => sum + lesson.exercises.length, 0);
  const exercisesPassed = countPassedExercises(state, lessons);

  return {
    lessonsTotal,
    lessonsMastered,
    lessonsReadingComplete,
    lessonsStarted,
    exercisesTotal,
    exercisesPassed,
    masteryPercent: lessonsTotal === 0 ? 0 : Math.round((lessonsMastered / lessonsTotal) * 100),
    exercisePercent: exercisesTotal === 0 ? 0 : Math.round((exercisesPassed / exercisesTotal) * 100),
  };
}

export interface SkillStat {
  skill: string;
  lessons: number;
  masteredLessons: number;
  exercisesPassed: number;
  exercisesTotal: number;
  percent: number;
}

export function getSkillStats(lessons: Lesson[], state: ProgressState): SkillStat[] {
  const skills = new Map<string, SkillStat>();

  for (const lesson of lessons) {
    const mastered = isLessonMastered(state, lesson);
    const exerciseStats = getExerciseStats(state, lesson);

    for (const skill of lesson.skills) {
      const current = skills.get(skill) ?? {
        skill,
        lessons: 0,
        masteredLessons: 0,
        exercisesPassed: 0,
        exercisesTotal: 0,
        percent: 0,
      };
      current.lessons += 1;
      current.masteredLessons += mastered ? 1 : 0;
      current.exercisesPassed += exerciseStats.passed;
      current.exercisesTotal += exerciseStats.total;
      skills.set(skill, current);
    }
  }

  return Array.from(skills.values())
    .map((stat) => ({
      ...stat,
      percent: stat.lessons === 0 ? 0 : Math.round((stat.masteredLessons / stat.lessons) * 100),
    }))
    .sort((a, b) => b.lessons - a.lessons || a.skill.localeCompare(b.skill));
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  earned: boolean;
  current: number;
  target: number;
}

export interface AchievementContext {
  lessons: Lesson[];
  foundationsLessons: Lesson[];
  coreLessons: Lesson[];
}

export function getAchievements(state: ProgressState, context: AchievementContext): Achievement[] {
  const { lessons, foundationsLessons, coreLessons } = context;
  const mastered = countMasteredLessons(state, lessons);
  const readingComplete = countReadingComplete(state, lessons);
  const passedExercises = countPassedExercises(state, lessons);

  const foundationsMastered = countMasteredLessons(state, foundationsLessons);
  const coreMastered = countMasteredLessons(state, coreLessons);

  const debugPassed = lessons.reduce((sum, lesson) => {
    const progress = getLessonProgress(state, lesson.id);
    return (
      sum +
      lesson.exercises.filter(
        (exercise) => exercise.type === 'debug' && progress.passed[exercise.id] === true,
      ).length
    );
  }, 0);

  const codePassed = lessons.reduce((sum, lesson) => {
    const progress = getLessonProgress(state, lesson.id);
    return (
      sum +
      lesson.exercises.filter(
        (exercise) =>
          (exercise.type === 'code' || exercise.type === 'debug') &&
          progress.passed[exercise.id] === true,
      ).length
    );
  }, 0);

  const definitions: Omit<Achievement, 'earned'>[] = [
    {
      id: 'first-brick',
      title: 'آجر اول',
      description: 'همهٔ مراحل خواندن یک درس را کامل کن.',
      current: Math.min(readingComplete, 1),
      target: 1,
    },
    {
      id: 'hands-on',
      title: 'دست به کار',
      description: 'ده تمرین را با اعتبارسنجی واقعی پاس کن.',
      current: Math.min(passedExercises, 10),
      target: 10,
    },
    {
      id: 'code-verified',
      title: 'کد تأییدشده',
      description: 'یک تمرین کدنویسی را با اجرای تست واقعی در مرورگر پاس کن.',
      current: Math.min(codePassed, 1),
      target: 1,
    },
    {
      id: 'debugger',
      title: 'اشکال‌زن',
      description: 'یک برنامهٔ خراب را تعمیر کن و تست‌هایش را پاس کن.',
      current: Math.min(debugPassed, 1),
      target: 1,
    },
    {
      id: 'foundation-builder',
      title: 'سازندهٔ بنیاد',
      description: `همهٔ ${faNum(foundationsLessons.length)} درس بنیادهای برنامه‌نویسی را مسلط شو.`,
      current: Math.min(foundationsMastered, foundationsLessons.length),
      target: foundationsLessons.length,
    },
    {
      id: 'core-owner',
      title: 'مالک هسته',
      description: `همهٔ ${faNum(coreLessons.length)} درس هستهٔ پایتون را مسلط شو.`,
      current: Math.min(coreMastered, coreLessons.length),
      target: coreLessons.length,
    },
    {
      id: 'brick-layer',
      title: 'آجرچین',
      description: 'پنج درس از برنامهٔ نوشته‌شده را مسلط شو.',
      current: Math.min(mastered, 5),
      target: 5,
    },
  ];

  return definitions.map((definition) => ({
    ...definition,
    earned: definition.current >= definition.target && definition.target > 0,
  }));
}
