import type { Lesson } from '../../types';
import { filesAndExceptionsLesson } from './filesAndExceptions';
import { firstFunctionsLesson } from './firstFunctions';
import { runningPythonLesson } from './runningPython';
import { stringsInDepthLesson } from './stringsInDepth';
import { testingWithAssertLesson } from './testingWithAssert';

export const newLessons: Lesson[] = [
  runningPythonLesson,
  firstFunctionsLesson,
  stringsInDepthLesson,
  filesAndExceptionsLesson,
  testingWithAssertLesson,
];
