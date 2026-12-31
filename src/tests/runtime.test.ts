import { afterEach, describe, expect, it, vi } from 'vitest';
import { PythonRuntime } from '../lib/pythonRuntime';
import { cleanTraceback } from '../lib/traceback';

type WorkerMessage = { type: string; [key: string]: unknown };

class FakeWorker {
  messages: WorkerMessage[] = [];
  terminated = false;
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: ErrorEvent) => void) | null = null;

  postMessage(message: WorkerMessage): void {
    this.messages.push(message);
  }

  terminate(): void {
    this.terminated = true;
  }

  respond(message: WorkerMessage): void {
    this.onmessage?.({ data: message } as MessageEvent);
  }
}

async function flush(): Promise<void> {
  for (let index = 0; index < 50; index += 1) await Promise.resolve();
}

function setup() {
  const workers: FakeWorker[] = [];
  const runtime = new PythonRuntime(() => {
    const worker = new FakeWorker();
    workers.push(worker);
    return worker as unknown as Worker;
  });
  return { runtime, workers };
}

async function startRun(
  runtime: PythonRuntime,
  workers: FakeWorker[],
  code = 'print(1)',
  timeoutMs = 5_000,
) {
  const promise = runtime.run(code, timeoutMs);
  await flush();
  const worker = workers[0];
  expect(worker).toBeDefined();
  const init = worker!.messages.find((message) => message.type === 'init');
  expect(init).toBeDefined();
  worker!.respond({ type: 'status', status: 'loading' });
  worker!.respond({ type: 'ready' });
  await flush();
  const runMessage = worker!.messages.find((message) => message.type === 'run');
  expect(runMessage).toBeDefined();
  return { promise, worker: worker!, runMessage: runMessage! };
}

afterEach(() => {
  vi.useRealTimers();
});

describe('traceback formatting', () => {
  it('keeps learner frames and the final exception, dropping loader frames', () => {
    const raw = [
      'Traceback (most recent call last):',
      '  File "/lib/python312.zip/_pyodide/_base.py", line 597, in eval_code_async',
      '    await CodeRunner(',
      '  File "<exec>", line 13, in <module>',
      '  File "<your code>", line 2, in calculate',
      'ZeroDivisionError: division by zero',
      '',
    ].join('\n');
    const cleaned = cleanTraceback(raw);
    expect(cleaned).not.toContain('_pyodide');
    expect(cleaned).not.toContain('<exec>');
    expect(cleaned).toContain('line 2, in calculate');
    expect(cleaned).toContain('ZeroDivisionError');
  });

  it('reduces a syntax error to its diagnostic', () => {
    const raw = [
      'Traceback (most recent call last):',
      '  File "<your code>", line 4, in <module>',
      '  File "<your code>", line 1',
      '    print("Hello, world!)',
      '          ^',
      'SyntaxError: unterminated string literal (detected at line 1)',
    ].join('\n');
    expect(cleanTraceback(raw)).toBe(
      'SyntaxError: unterminated string literal (detected at line 1)',
    );
  });

  it('leaves a message without a traceback unchanged', () => {
    expect(cleanTraceback('SyntaxError: invalid syntax')).toBe('SyntaxError: invalid syntax');
  });
});

describe('Python runtime client lifecycle', () => {
  it('loads once and returns stdout, stderr, expression value, and duration', async () => {
    const { runtime, workers } = setup();
    const { promise, worker, runMessage } = await startRun(runtime, workers);

    expect(runtime.getStatus()).toBe('ready');
    worker.respond({
      type: 'run-result',
      id: runMessage.id,
      ok: true,
      stdout: '2\n',
      stderr: 'warning\n',
      result: '2',
      durationMs: 12,
    });

    const result = await promise;
    expect(result).toEqual({
      ok: true,
      stdout: '2\n',
      stderr: 'warning\n',
      error: undefined,
      result: '2',
      durationMs: 12,
    });
    expect(workers).toHaveLength(1);
  });

  it('serialises queued runs instead of sending them at once', async () => {
    const { runtime, workers } = setup();
    const first = await startRun(runtime, workers, 'print(1)');
    const worker = first.worker;

    const secondPromise = runtime.run('print(2)', 5_000);
    await flush();
    expect(worker.messages.filter((message) => message.type === 'run')).toHaveLength(1);

    worker.respond({
      type: 'run-result',
      id: first.runMessage.id,
      ok: true,
      stdout: '1\n',
      stderr: '',
      durationMs: 3,
    });
    await first.promise;

    await flush();
    const runMessages = worker.messages.filter((message) => message.type === 'run');
    expect(runMessages).toHaveLength(2);

    worker.respond({
      type: 'run-result',
      id: runMessages[1]!.id,
      ok: true,
      stdout: '2\n',
      stderr: '',
      durationMs: 3,
    });
    const second = await secondPromise;
    expect(second.stdout).toBe('2\n');
  });

  it('times out a stuck run, terminates the worker, and reloads on the next run', async () => {
    vi.useFakeTimers();
    const { runtime, workers } = setup();
    const { promise, worker: firstWorker } = await startRun(
      runtime,
      workers,
      'while True: pass',
      1_000,
    );

    vi.advanceTimersByTime(1_000);
    const result = await promise;
    expect(result.timedOut).toBe(true);
    expect(result.ok).toBe(false);
    expect(result.error).toContain('پس از 1 ثانیه متوقف شد');
    expect(firstWorker.terminated).toBe(true);
    expect(runtime.getStatus()).toBe('idle');

    const secondPromise = runtime.run('print("again")', 5_000);
    await flush();
    expect(workers).toHaveLength(2);
    const secondWorker = workers[1]!;
    secondWorker.respond({ type: 'ready' });
    await flush();
    const secondRun = secondWorker.messages.find((message) => message.type === 'run')!;
    secondWorker.respond({
      type: 'run-result',
      id: secondRun.id,
      ok: true,
      stdout: 'again\n',
      stderr: '',
      durationMs: 4,
    });
    const second = await secondPromise;
    expect(second.stdout).toBe('again\n');
    vi.useRealTimers();
  });

  it('cancels a running program immediately', async () => {
    const { runtime, workers } = setup();
    const { promise, worker } = await startRun(runtime, workers);

    expect(runtime.cancel()).toBe(true);
    const result = await promise;
    expect(result.cancelled).toBe(true);
    expect(result.ok).toBe(false);
    expect(result.error).toBe('اجرا متوقف شد.');
    expect(worker.terminated).toBe(true);
    expect(runtime.getStatus()).toBe('idle');
    expect(runtime.cancel()).toBe(false);
  });

  it('cancels a load before the worker has produced a run', async () => {
    const { runtime, workers } = setup();
    const promise = runtime.run('print(1)', 5_000);
    await flush();
    const worker = workers[0];
    expect(worker).toBeDefined();
    worker!.respond({ type: 'status', status: 'loading' });

    expect(runtime.cancel()).toBe(true);
    const result = await promise;
    expect(result.ok).toBe(false);
    expect(result.error).toBe('اجرا متوقف شد.');
    expect(worker!.terminated).toBe(true);
    expect(runtime.getStatus()).toBe('idle');
  });

  it('surfaces an initialisation error and refuses to run until restarted', async () => {
    const { runtime, workers } = setup();
    const promise = runtime.run('print(1)', 5_000);
    await flush();
    const worker = workers[0];
    expect(worker).toBeDefined();

    worker!.respond({ type: 'init-error', error: 'CDN blocked' });
    const result = await promise;
    expect(result.ok).toBe(false);
    expect(result.error).toContain('CDN blocked');
    expect(runtime.getStatus()).toBe('error');
    expect(runtime.getError()).toContain('CDN blocked');

    const rejected = await runtime.run('print(2)', 5_000);
    expect(rejected.ok).toBe(false);
    expect(rejected.error).toContain('CDN blocked');
  });

  it('times out a stuck load and can recover on retry', async () => {
    vi.useFakeTimers();
    const { runtime, workers } = setup();
    const promise = runtime.run('print(1)', 5_000);
    await flush();
    const firstWorker = workers[0];
    expect(firstWorker).toBeDefined();
    firstWorker!.respond({ type: 'status', status: 'loading' });

    vi.advanceTimersByTime(90_000);
    const result = await promise;
    expect(result.ok).toBe(false);
    expect(result.error).toContain('بیش از حد طول کشید');
    expect(runtime.getStatus()).toBe('error');
    expect(firstWorker!.terminated).toBe(true);

    const retryPromise = runtime.retry();
    await flush();
    expect(workers).toHaveLength(2);
    workers[1]!.respond({ type: 'ready' });
    await retryPromise;
    expect(runtime.getStatus()).toBe('ready');
    vi.useRealTimers();
  });

  it('surfaces a worker crash and terminates the failed worker', async () => {
    const { runtime, workers } = setup();
    const { promise, worker } = await startRun(runtime, workers);
    worker.onerror?.({ message: 'worker crashed' } as ErrorEvent);

    const result = await promise;
    expect(result.ok).toBe(false);
    expect(result.error).toContain('worker crashed');
    expect(runtime.getStatus()).toBe('error');
    expect(worker.terminated).toBe(true);
  });

  it('rejects a pending load when the runtime is disposed', async () => {
    const { runtime, workers } = setup();
    const promise = runtime.run('print(1)', 5_000);
    await flush();
    const worker = workers[0];
    expect(worker).toBeDefined();

    runtime.dispose();
    const result = await promise;
    expect(result.ok).toBe(false);
    expect(result.error).toContain('آزاد شد');
    expect(worker!.terminated).toBe(true);
  });
});
