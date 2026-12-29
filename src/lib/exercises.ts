import type { Exercise } from '../types';
import type { RunResult } from './pythonRuntime';

export function normaliseOutput(text: string): string {
  return text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.replace(/\s+$/g, ''))
    .join('\n')
    .replace(/^\n+/, '')
    .replace(/\n+$/, '');
}

export function normaliseShortAnswer(text: string): string {
  const collapsed = text.toLowerCase().replace(/\s+/g, ' ').trim();
  return collapsed.replace(/[.!?]+$/g, '').trim();
}

export function checkMultipleChoice(exercise: Extract<Exercise, { type: 'multiple-choice' }>, index: number): boolean {
  return index === exercise.correctIndex;
}

export function checkPredictOutput(
  exercise: Extract<Exercise, { type: 'predict-output' }>,
  answer: string,
): boolean {
  return normaliseOutput(answer) === normaliseOutput(exercise.expectedOutput);
}

export function checkShortAnswer(
  exercise: Extract<Exercise, { type: 'short-answer' }>,
  answer: string,
): boolean {
  const normalised = normaliseShortAnswer(answer);
  return exercise.acceptedAnswers.some((candidate) => normaliseShortAnswer(candidate) === normalised);
}

export function makeValidationToken(): string {
  const bytes = new Uint8Array(8);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Runs the learner's code and then the test code in one Python namespace.
 * Exceptions are caught so the page receives a structured result instead of a
 * broken worker. The token prevents accidental collision with learner output.
 */
export function buildValidationProgram(userCode: string, tests: string, token: string): string {
  const marker = `__PB_RESULT__:${token}`;
  return [
    'import traceback as _pb_traceback',
    '_pb_ns = {"__name__": "__main__"}',
    'try:',
    `    exec(compile(${JSON.stringify(userCode)}, "<your code>", "exec"), _pb_ns)`,
    `    exec(compile(${JSON.stringify(tests)}, "<tests>", "exec"), _pb_ns)`,
    `    print(${JSON.stringify(marker + ':PASS')})`,
    'except BaseException:',
    '    _pb_traceback.print_exc()',
    `    print(${JSON.stringify(marker + ':FAIL')})`,
    '',
  ].join('\n');
}

export function parseValidationResult(stdout: string, token: string): boolean | null {
  const marker = `__PB_RESULT__:${token}:`;
  const line = stdout
    .split('\n')
    .map((value) => value.trim())
    .filter((value) => value.startsWith(marker))
    .pop();
  if (!line) return null;
  return line.endsWith(':PASS');
}

export function stripValidationMarker(stdout: string, token: string): string {
  const marker = `__PB_RESULT__:${token}:`;
  return stdout
    .split('\n')
    .filter((line) => !line.trim().startsWith(marker))
    .join('\n');
}

export interface CodeCheckOutcome {
  passed: boolean;
  message: string;
  result: RunResult;
  outputMatched?: boolean;
  testsPassed?: boolean;
}

export function checkCodeExercise(
  exercise: Extract<Exercise, { type: 'code' | 'debug' }>,
  result: RunResult,
  token: string,
): CodeCheckOutcome {
  if (result.timedOut) {
    return {
      passed: false,
      message: 'Execution timed out. Check for an infinite loop or a call to input().',
      result,
    };
  }

  const testsPassed = parseValidationResult(result.stdout, token);
  const visibleOutput = normaliseOutput(stripValidationMarker(result.stdout, token));

  let outputMatched: boolean | undefined;
  if (exercise.expectedOutput !== undefined) {
    outputMatched = visibleOutput === normaliseOutput(exercise.expectedOutput);
  }

  const passed =
    result.ok &&
    testsPassed !== false &&
    (testsPassed === true || exercise.tests.trim().length === 0) &&
    outputMatched !== false;

  if (passed) {
    return { passed: true, message: 'All checks passed.', result, outputMatched, testsPassed: testsPassed ?? undefined };
  }

  if (!result.ok) {
    return {
      passed: false,
      message: result.error || 'The program stopped with an error.',
      result,
      outputMatched,
      testsPassed: testsPassed ?? undefined,
    };
  }

  if (outputMatched === false) {
    return {
      passed: false,
      message: 'Output does not match the expected output yet.',
      result,
      outputMatched,
      testsPassed: testsPassed ?? undefined,
    };
  }

  const trace = `${result.stderr}\n${result.error ?? ''}`;
  if (/SyntaxError|IndentationError/.test(trace)) {
    return {
      passed: false,
      message: 'The code has a syntax error. Read the traceback below.',
      result,
      outputMatched,
      testsPassed: testsPassed ?? undefined,
    };
  }

  return {
    passed: false,
    message: 'One or more assertions failed. Read the traceback below.',
    result,
    outputMatched,
    testsPassed: testsPassed ?? undefined,
  };
}
