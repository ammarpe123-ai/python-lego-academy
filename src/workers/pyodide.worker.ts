/// <reference lib="webworker" />

import { cleanTraceback } from '../lib/traceback';

const PYODIDE_VERSION = '0.27.7';
const PYODIDE_BASE = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

interface PyodideLike {
  runPythonAsync(code: string): Promise<unknown>;
  setStdout(options: { batched: (text: string) => void }): void;
  setStderr(options: { batched: (text: string) => void }): void;
}

type IncomingMessage =
  | { type: 'init' }
  | { type: 'run'; id: number; code: string };

type OutgoingMessage =
  | { type: 'status'; status: 'loading' }
  | { type: 'ready' }
  | { type: 'init-error'; error: string }
  | {
      type: 'run-result';
      id: number;
      ok: boolean;
      stdout: string;
      stderr: string;
      error?: string;
      result?: string;
      durationMs: number;
    };

let pyodide: PyodideLike | null = null;
let loading = false;
let runQueue: Promise<void> = Promise.resolve();

function post(message: OutgoingMessage): void {
  self.postMessage(message);
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

async function init(): Promise<void> {
  if (pyodide) {
    post({ type: 'ready' });
    return;
  }
  if (loading) return;

  loading = true;
  post({ type: 'status', status: 'loading' });
  try {
    const module = (await import(/* @vite-ignore */ `${PYODIDE_BASE}pyodide.mjs`)) as {
      loadPyodide: (options: { indexURL: string }) => Promise<PyodideLike>;
    };
    pyodide = await module.loadPyodide({ indexURL: PYODIDE_BASE });
    post({ type: 'ready' });
  } catch (error) {
    post({
      type: 'init-error',
      error: `Could not load the Python runtime. ${errorMessage(error)}`,
    });
  } finally {
    loading = false;
  }
}

/**
 * Runs the learner's source in a fresh namespace. The last expression value is
 * returned so the lab behaves a little like a REPL. input() is blocked with a
 * clear message instead of blocking the worker until the timeout fires.
 */
function buildProgram(code: string): string {
  return [
    `_pb_source = ${JSON.stringify(code)}`,
    '_pb_globals = {"__name__": "__main__"}',
    'import ast as _pb_ast',
    'import builtins as _pb_builtins',
    'def _pb_blocked_input(*args, **kwargs):',
    '    raise RuntimeError("input() is not available in this browser lab. Put the values inside your program instead.")',
    '_pb_builtins.input = _pb_blocked_input',
    '_pb_tree = _pb_ast.parse(_pb_source, "<your code>", "exec")',
    '_pb_value = None',
    'if _pb_tree.body and isinstance(_pb_tree.body[-1], _pb_ast.Expr):',
    '    _pb_last = _pb_tree.body.pop()',
    '    exec(compile(_pb_tree, "<your code>", "exec"), _pb_globals)',
    '    _pb_value = eval(compile(_pb_ast.Expression(_pb_last.value), "<your code>", "eval"), _pb_globals)',
    'else:',
    '    exec(compile(_pb_tree, "<your code>", "exec"), _pb_globals)',
    'repr(_pb_value) if _pb_value is not None else None',
    '',
  ].join('\n');
}

async function run(id: number, code: string): Promise<void> {
  if (!pyodide) {
    post({
      type: 'run-result',
      id,
      ok: false,
      stdout: '',
      stderr: '',
      error: 'The Python runtime is not loaded.',
      durationMs: 0,
    });
    return;
  }

  const start = performance.now();
  let stdout = '';
  let stderr = '';

  try {
    pyodide.setStdout({
      batched: (text: string) => {
        stdout += `${text}\n`;
      },
    });
    pyodide.setStderr({
      batched: (text: string) => {
        stderr += `${text}\n`;
      },
    });

    const value = await pyodide.runPythonAsync(buildProgram(code));
    post({
      type: 'run-result',
      id,
      ok: true,
      stdout,
      stderr,
      result: typeof value === 'string' ? value : undefined,
      durationMs: Math.round(performance.now() - start),
    });
  } catch (error) {
    post({
      type: 'run-result',
      id,
      ok: false,
      stdout,
      stderr,
      error: cleanTraceback(errorMessage(error)),
      durationMs: Math.round(performance.now() - start),
    });
  }
}

self.onmessage = (event: MessageEvent<IncomingMessage>) => {
  const message = event.data;
  if (message.type === 'init') {
    void init();
    return;
  }
  if (message.type === 'run') {
    runQueue = runQueue.then(() => run(message.id, message.code)).catch(() => undefined);
  }
};
