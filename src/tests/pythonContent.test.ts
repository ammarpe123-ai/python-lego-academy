import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { lessons } from '../data/lessons';
import { normaliseOutput } from '../lib/exercises';

interface PythonCase {
  label: string;
  code: string;
  tests?: string;
  expectedOutput?: string;
}

const cases: PythonCase[] = [];
const starterCases: PythonCase[] = [];

for (const lesson of lessons) {
  for (const example of lesson.examples) {
    cases.push({
      label: `${lesson.id}/example/${example.id}`,
      code: example.code,
      expectedOutput: example.expectedOutput,
    });
  }

  for (const exercise of lesson.exercises) {
    if (exercise.type === 'code' || exercise.type === 'debug') {
      cases.push({
        label: `${lesson.id}/exercise/${exercise.id}/solution`,
        code: exercise.solution,
        tests: exercise.tests,
        expectedOutput: exercise.expectedOutput,
      });
      starterCases.push({
        label: `${lesson.id}/exercise/${exercise.id}/starter`,
        code: exercise.starterCode,
        tests: exercise.tests,
        expectedOutput: exercise.expectedOutput,
      });
    }
    if (exercise.type === 'predict-output') {
      cases.push({
        label: `${lesson.id}/exercise/${exercise.id}/predict-output`,
        code: exercise.code,
        expectedOutput: exercise.expectedOutput,
      });
    }
  }
}

const pythonCheck = spawnSync('python3', ['--version'], { encoding: 'utf8' });
const hasPython = pythonCheck.status === 0;

const harness = String.raw`
import contextlib
import io
import json
import sys
import traceback

def norm(text):
    text = text.replace("\r\n", "\n")
    lines = [line.rstrip() for line in text.split("\n")]
    return "\n".join(lines).strip("\n")

cases = json.load(sys.stdin)
results = []
for case in cases:
    namespace = {"__name__": "__main__"}
    buffer = io.StringIO()
    ok = True
    error = ""
    try:
        with contextlib.redirect_stdout(buffer):
            exec(compile(case["code"], "<solution>", "exec"), namespace)
            if case.get("tests"):
                exec(compile(case["tests"], "<tests>", "exec"), namespace)
        output = buffer.getvalue()
        expected = case.get("expectedOutput")
        if expected is not None and norm(output) != norm(expected):
            ok = False
            error = "output mismatch\nexpected:\n" + repr(expected) + "\nactual:\n" + repr(output)
    except BaseException:
        output = buffer.getvalue()
        ok = False
        error = traceback.format_exc()
    results.append({"label": case["label"], "ok": ok, "error": error, "stdout": output})

print(json.dumps(results))
`;

interface PythonResult {
  label: string;
  ok: boolean;
  error: string;
  stdout: string;
}

function runPythonCases(input: PythonCase[]): PythonResult[] {
  const workingDirectory = mkdtempSync(join(tmpdir(), 'python-bricks-content-'));
  const run = spawnSync('python3', ['-c', harness], {
    input: JSON.stringify(input),
    encoding: 'utf8',
    timeout: 60_000,
    cwd: workingDirectory,
  });
  rmSync(workingDirectory, { recursive: true, force: true });

  expect(run.error, run.error?.message).toBeUndefined();
  expect(run.status, run.stderr).toBe(0);

  const results = JSON.parse(run.stdout) as PythonResult[];
  expect(results).toHaveLength(input.length);
  return results;
}

describe('authored Python content', () => {
  it('has executable examples and exercise solutions', () => {
    expect(cases.length).toBeGreaterThan(0);
    expect(starterCases.length).toBeGreaterThan(0);
  });

  (hasPython ? it : it.skip)('runs every example and solution with python3', () => {
    const failures = runPythonCases(cases).filter((result) => !result.ok);
    expect(
      failures.map((failure) => `${failure.label}\n${failure.error}`).join('\n---\n'),
    ).toBe('');
  });

  (hasPython ? it : it.skip)('keeps every code starter failing until it is repaired', () => {
    const passingStarters = runPythonCases(starterCases).filter((result) => result.ok);
    expect(
      passingStarters.map((result) => result.label).join('\n'),
      'a starter must not pass the hidden checks before the learner changes it',
    ).toBe('');
  });

  it('keeps expected example output aligned with normalisation rules', () => {
    for (const lesson of lessons) {
      for (const example of lesson.examples) {
        if (example.expectedOutput !== undefined) {
          expect(normaliseOutput(example.expectedOutput)).toBe(example.expectedOutput.trimEnd());
        }
      }
    }
  });
});
