import type { Lesson } from '../../../types';
import { localiseLesson } from './apply';
import { algorithmsFa } from './algorithms';
import { controlFlowFa } from './controlFlow';
import { firstFunctionsFa } from './firstFunctions';
import { readingErrorsFa } from './readingErrors';
import { runningPythonFa } from './runningPython';
import type { LessonTranslation } from './types';
import { valuesTypesFa } from './valuesTypes';
import { whatAProgramIsFa } from './whatAProgramIs';

export const lessonTranslations: Record<string, LessonTranslation> = {
  'running-python-and-first-steps': runningPythonFa,
  'what-a-program-is': whatAProgramIsFa,
  'algorithms-precise-steps': algorithmsFa,
  'values-types-and-names': valuesTypesFa,
  'control-flow': controlFlowFa,
  'first-functions': firstFunctionsFa,
  'reading-errors-and-debugging': readingErrorsFa,
};

export function hasPersianContent(lessonId: string): boolean {
  return lessonId in lessonTranslations;
}

export function localise(lesson: Lesson): Lesson {
  return localiseLesson(lesson, lessonTranslations[lesson.id]);
}
