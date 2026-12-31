import type { Lesson } from '../../types';
import { compositionVsInheritanceLesson } from './composition';
import { concurrencyAsyncIoLesson } from './concurrencyAsyncIo';
import { contextManagersLesson } from './contextManagers';
import { designingWithDataclassesLesson } from './dataclasses';
import { decoratorsLesson } from './decorators';
import { typingProtocolsLesson } from './typingProtocols';
import { iteratorsAndGeneratorsLesson } from './generators';
import { filesAndExceptionsLesson } from './filesAndExceptions';
import { firstFunctionsLesson } from './firstFunctions';
import { objectsStateAndBehaviorLesson } from './objectOriented';
import { pythonDataModelLesson } from './pythonDataModel';
import { runningPythonLesson } from './runningPython';
import { stringsInDepthLesson } from './stringsInDepth';
import { testingWithAssertLesson } from './testingWithAssert';

export const newLessons: Lesson[] = [
  runningPythonLesson,
  firstFunctionsLesson,
  stringsInDepthLesson,
  filesAndExceptionsLesson,
  testingWithAssertLesson,
  objectsStateAndBehaviorLesson,
  compositionVsInheritanceLesson,
  pythonDataModelLesson,
  designingWithDataclassesLesson,
  iteratorsAndGeneratorsLesson,
  decoratorsLesson,
  contextManagersLesson,
  typingProtocolsLesson,
  concurrencyAsyncIoLesson,
];
