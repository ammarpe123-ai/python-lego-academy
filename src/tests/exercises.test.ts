import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import type { Exercise } from '../types';
import {
  buildValidationProgram,
  checkCodeExercise,
  checkMultipleChoice,
  checkPredictOutput,
  checkShortAnswer,
  compareOutput,
  normaliseOutput,
  normaliseShortAnswer,
  parseValidationResult,
  stripValidationMarker,
} from '../lib/exercises';
import type { RunResult } from '../lib/pythonRuntime';

const mc: Extract<Exercise, { type: 'multiple-choice' }> = {
  id: 'mc',
  type: 'multiple-choice',
  title: 'MC',
  prompt: 'Pick',
  hints: [],
  solution: 'B',
  explanation: '',
  options: ['A', 'B', 'C'],
  correctIndex: 1,
};

const predict: Extract<Exercise, { type: 'predict-output' }> = {
  id: 'predict',
  type: 'predict-output',
  title: 'Predict',
  prompt: 'Output?',
  hints: [],
  solution: '10',
  explanation: '',
  code: 'print(5 * 2)',
  expectedOutput: '10',
};

const short: Extract<Exercise, { type: 'short-answer' }> = {
  id: 'short',
  type: 'short-answer',
  title: 'Short',
  prompt: 'Name it',
  hints: [],
  solution: 'None',
  explanation: '',
  acceptedAnswers: ['None', 'none'],
};

const codeExercise: Extract<Exercise, { type: 'code' | 'debug' }> = {
  id: 'code',
  type: 'code',
  title: 'Code',
  prompt: 'Write it',
  hints: [],
  solution: 'print("hi")',
  explanation: '',
  starterCode: '',
  tests: 'assert True',
  expectedOutput: 'hi',
};

function result(overrides: Partial<RunResult> = {}): RunResult {
  return {
    ok: true,
    stdout: '',
    stderr: '',
    durationMs: 10,
    ...overrides,
  };
}

describe('exercise validation', () => {
  it('normalises trailing whitespace and blank lines', () => {
    expect(normaliseOutput('  a  \n\nb\n\n')).toBe('  a\n\nb');
  });

  it('normalises short answers case-insensitively', () => {
    expect(normaliseShortAnswer('  Not Found. ')).toBe('not found');
    expect(normaliseShortAnswer('`sort()`')).toBe('sort()');
    expect(normaliseShortAnswer('"SyntaxError"')).toBe('syntaxerror');
  });

  it('normalises Persian digits, ZWNJ, Arabic letters and trailing punctuation', () => {
    expect(normaliseShortAnswer(' ۴۲ ')).toBe('42');
    expect(normaliseShortAnswer('می‌شود')).toBe('می شود');
    expect(normaliseShortAnswer('علي')).toBe('علی');
    expect(normaliseShortAnswer('کد؟')).toBe('کد');
    expect(normaliseShortAnswer('\u200f۴۲\u200f')).toBe('42');
    expect(normaliseShortAnswer('مدرسة')).toBe('مدرسه');
  });

  it('checks multiple choice by index', () => {
    expect(checkMultipleChoice(mc, 1)).toBe(true);
    expect(checkMultipleChoice(mc, 0)).toBe(false);
  });

  it('checks predicted output exactly after normalisation', () => {
    expect(checkPredictOutput(predict, '10\n')).toBe(true);
    expect(checkPredictOutput(predict, '10 ')).toBe(true);
    expect(checkPredictOutput(predict, '11')).toBe(false);
    expect(checkPredictOutput(predict, '10\n10')).toBe(false);
  });

  it('accepts any configured short answer', () => {
    expect(checkShortAnswer(short, 'none')).toBe(true);
    expect(checkShortAnswer(short, 'None.')).toBe(true);
    expect(checkShortAnswer(short, 'null')).toBe(false);
  });

  it('compares predictions line by line and reports the first difference', () => {
    const match = compareOutput('a\nb\n', 'a\nb');
    expect(match.match).toBe(true);
    expect(match.firstDifference).toBeUndefined();

    const mismatch = compareOutput('a\nB', 'a\nb');
    expect(mismatch.match).toBe(false);
    expect(mismatch.firstDifference).toEqual({ line: 2, predicted: 'B', actual: 'b' });

    const missingLine = compareOutput('a', 'a\nb');
    expect(missingLine.match).toBe(false);
    expect(missingLine.firstDifference).toEqual({ line: 2, predicted: '', actual: 'b' });
  });

  it('builds a validation program with a unique token and JSON-safe code', () => {
    const program = buildValidationProgram('x = "a\\nb"', 'assert x == "a\\nb"', 'token123');
    expect(program).toContain('__PB_RESULT__:token123:PASS');
    expect(program).toContain('__PB_RESULT__:token123:FAIL');
    expect(program).toContain('exec(compile(');
    expect(program).toContain('_pb_ns');
  });

  it('parses pass, fail, and missing markers', () => {
    const token = 'abc';
    expect(parseValidationResult('hello\n__PB_RESULT__:abc:PASS\n', token)).toBe(true);
    expect(parseValidationResult('__PB_RESULT__:abc:FAIL', token)).toBe(false);
    expect(parseValidationResult('hello', token)).toBeNull();
  });

  it('strips the validation marker from visible output', () => {
    const token = 'abc';
    expect(stripValidationMarker('hi\n__PB_RESULT__:abc:PASS\n', token).trim()).toBe('hi');
  });

  it('passes a code exercise when tests pass and output matches', () => {
    const outcome = checkCodeExercise(
      codeExercise,
      result({ stdout: 'hi\n__PB_RESULT__:t:PASS\n' }),
      't',
    );
    expect(outcome.passed).toBe(true);
    expect(outcome.outputMatched).toBe(true);
    expect(outcome.testsPassed).toBe(true);
  });

  it('fails a code exercise when output does not match', () => {
    const outcome = checkCodeExercise(
      codeExercise,
      result({ stdout: 'bye\n__PB_RESULT__:t:PASS\n' }),
      't',
    );
    expect(outcome.passed).toBe(false);
    expect(outcome.outputMatched).toBe(false);
    expect(outcome.message).toContain('خروجی هنوز');
  });

  it('fails a code exercise when assertions fail', () => {
    const outcome = checkCodeExercise(
      codeExercise,
      result({ stdout: 'hi\n__PB_RESULT__:t:FAIL\n' }),
      't',
    );
    expect(outcome.passed).toBe(false);
    expect(outcome.testsPassed).toBe(false);
  });

  it('reports a syntax error before an output mismatch', () => {
    const outcome = checkCodeExercise(
      codeExercise,
      result({
        stdout: '',
        stderr: 'Traceback (most recent call last):\nSyntaxError: unterminated string literal',
      }),
      't',
    );
    expect(outcome.passed).toBe(false);
    expect(outcome.message).toContain('خطای نحوی');
  });

  it('fails clearly when hidden checks never return a marker', () => {
    const outcome = checkCodeExercise(codeExercise, result({ stdout: 'hi' }), 't');
    expect(outcome.passed).toBe(false);
    expect(outcome.message).toContain('کامل نشدند');
  });

  it('fails a timed-out run with a clear message', () => {
    const outcome = checkCodeExercise(
      codeExercise,
      result({ ok: false, timedOut: true }),
      't',
    );
    expect(outcome.passed).toBe(false);
    expect(outcome.message).toContain('زمان اجرا');
  });

  it('fails a run with a runtime error', () => {
    const outcome = checkCodeExercise(
      codeExercise,
      result({ ok: false, error: 'ValueError: x' }),
      't',
    );
    expect(outcome.passed).toBe(false);
    expect(outcome.message).toContain('ValueError');
  });

  const hasPython = spawnSync('python3', ['--version']).status === 0;

  (hasPython ? it : it.skip)('runs the generated validation program end to end', () => {
    const token = 'endtoend';
    const passing = buildValidationProgram('x = 2\nprint(x)', 'assert x == 2', token);
    const passRun = spawnSync('python3', ['-c', passing], { encoding: 'utf8' });
    expect(passRun.status, passRun.stderr).toBe(0);
    expect(parseValidationResult(passRun.stdout, token)).toBe(true);
    expect(normaliseOutput(stripValidationMarker(passRun.stdout, token))).toBe('2');

    const failing = buildValidationProgram('x = 2', 'assert x == 3', token);
    const failRun = spawnSync('python3', ['-c', failing], { encoding: 'utf8' });
    expect(failRun.status, failRun.stderr).toBe(0);
    expect(parseValidationResult(failRun.stdout, token)).toBe(false);
  });
});
