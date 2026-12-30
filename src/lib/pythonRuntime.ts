export type RuntimeStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface RunResult {
  ok: boolean;
  stdout: string;
  stderr: string;
  error?: string;
  durationMs: number;
  /** The last expression value, when the program ended with one. */
  result?: string;
  timedOut?: boolean;
  cancelled?: boolean;
}

type Listener = (status: RuntimeStatus, error?: string) => void;

interface PendingRun {
  resolve: (result: RunResult) => void;
  timer: ReturnType<typeof setTimeout>;
}

type WorkerMessage =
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

const LOAD_TIMEOUT_MS = 90_000;
const DEFAULT_RUN_TIMEOUT_MS = 15_000;

export class PythonRuntime {
  private worker: Worker | null = null;
  private status: RuntimeStatus = 'idle';
  private lastError: string | undefined;
  private listeners = new Set<Listener>();
  private pending = new Map<number, PendingRun>();
  private readyPromise: Promise<void> | null = null;
  private readyResolve: (() => void) | null = null;
  private readyReject: ((error: Error) => void) | null = null;
  private loadTimer: ReturnType<typeof setTimeout> | null = null;
  private sequence = 0;
  private runChain: Promise<unknown> = Promise.resolve();

  constructor(private readonly createWorkerInstance: () => Worker = defaultWorkerFactory) {}

  getStatus = (): RuntimeStatus => this.status;

  getError = (): string | undefined => this.lastError;

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    listener(this.status, this.lastError);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private emit(): void {
    for (const listener of this.listeners) listener(this.status, this.lastError);
  }

  private setStatus(status: RuntimeStatus, error?: string): void {
    this.status = status;
    this.lastError = error;
    this.emit();
  }

  private clearLoadTimer(): void {
    if (this.loadTimer !== null) {
      clearTimeout(this.loadTimer);
      this.loadTimer = null;
    }
  }

  private createWorker(): void {
    this.worker = this.createWorkerInstance();
    this.worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
      this.handleMessage(event.data);
    };
    this.worker.onerror = (event: ErrorEvent) => {
      const message = event.message || 'The Python worker crashed.';
      this.setStatus('error', message);
      this.rejectReady(new Error(message));
      this.failPending(message);
      this.terminateWorker();
    };
  }

  private terminateWorker(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
  }

  private rejectReady(error: Error): void {
    this.clearLoadTimer();
    const reject = this.readyReject;
    this.readyPromise = null;
    this.readyResolve = null;
    this.readyReject = null;
    reject?.(error);
  }

  private resolveReady(): void {
    this.clearLoadTimer();
    const resolve = this.readyResolve;
    this.readyPromise = null;
    this.readyResolve = null;
    this.readyReject = null;
    resolve?.();
  }

  private failPending(message: string, cancelled = false): void {
    for (const [id, pending] of this.pending) {
      clearTimeout(pending.timer);
      this.pending.delete(id);
      pending.resolve({
        ok: false,
        stdout: '',
        stderr: '',
        error: message,
        durationMs: 0,
        cancelled,
      });
    }
  }

  private handleMessage(message: WorkerMessage): void {
    if (message.type === 'status') {
      this.setStatus('loading');
      return;
    }
    if (message.type === 'ready') {
      this.setStatus('ready');
      this.resolveReady();
      return;
    }
    if (message.type === 'init-error') {
      this.setStatus('error', message.error);
      this.rejectReady(new Error(message.error));
      this.terminateWorker();
      return;
    }
    if (message.type === 'run-result') {
      const pending = this.pending.get(message.id);
      if (!pending) return;
      clearTimeout(pending.timer);
      this.pending.delete(message.id);
      pending.resolve({
        ok: message.ok,
        stdout: message.stdout,
        stderr: message.stderr,
        error: message.error,
        result: message.result,
        durationMs: message.durationMs,
      });
    }
  }

  ensure = async (): Promise<void> => {
    if (this.status === 'ready') return;
    if (this.readyPromise) return this.readyPromise;
    if (this.status === 'error') {
      throw new Error(this.lastError ?? 'The Python runtime failed to load.');
    }

    if (!this.worker) this.createWorker();
    this.setStatus('loading');

    this.readyPromise = new Promise<void>((resolve, reject) => {
      this.readyResolve = resolve;
      this.readyReject = reject;
    });

    this.loadTimer = setTimeout(() => {
      const message =
        'Loading Python timed out. Check your network connection, then retry the runtime.';
      this.setStatus('error', message);
      this.rejectReady(new Error(message));
      this.terminateWorker();
    }, LOAD_TIMEOUT_MS);

    this.worker?.postMessage({ type: 'init' });
    return this.readyPromise;
  };

  run = (code: string, timeoutMs = DEFAULT_RUN_TIMEOUT_MS): Promise<RunResult> => {
    const task = this.runChain.then(() => this.runNow(code, timeoutMs));
    this.runChain = task.catch(() => undefined);
    return task;
  };

  private runNow = async (code: string, timeoutMs: number): Promise<RunResult> => {
    try {
      await this.ensure();
    } catch (error) {
      return {
        ok: false,
        stdout: '',
        stderr: '',
        error: error instanceof Error ? error.message : 'The Python runtime is unavailable.',
        durationMs: 0,
      };
    }

    const worker = this.worker;
    if (!worker) {
      return {
        ok: false,
        stdout: '',
        stderr: '',
        error: 'The Python runtime is unavailable.',
        durationMs: 0,
      };
    }

    const id = (this.sequence += 1);

    return new Promise<RunResult>((resolve) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        const message = `Execution stopped after ${Math.round(timeoutMs / 1000)} seconds. Check for an infinite loop or a very long computation.`;
        this.hardReset(message);
        resolve({
          ok: false,
          stdout: '',
          stderr: '',
          error: message,
          durationMs: timeoutMs,
          timedOut: true,
        });
      }, timeoutMs);

      this.pending.set(id, { resolve, timer });
      worker.postMessage({ type: 'run', id, code });
    });
  };

  /** Stops the current run immediately. Only terminating the worker can stop a tight loop. */
  cancel = (message = 'Run cancelled.'): boolean => {
    if (this.pending.size === 0) return false;
    this.clearLoadTimer();
    this.terminateWorker();
    this.rejectReady(new Error(message));
    this.failPending(message, true);
    this.setStatus('idle');
    return true;
  };

  retry = async (): Promise<void> => {
    this.hardReset('Runtime restarted.');
    try {
      await this.ensure();
    } catch {
      // The error status is already published to subscribers.
    }
  };

  private hardReset(message: string): void {
    this.clearLoadTimer();
    this.terminateWorker();
    this.rejectReady(new Error(message));
    this.failPending(message);
    this.setStatus('idle');
  }

  dispose = (): void => {
    this.clearLoadTimer();
    this.terminateWorker();
    this.rejectReady(new Error('The Python runtime was disposed.'));
    this.failPending('The Python runtime was disposed.');
    this.listeners.clear();
    this.status = 'idle';
    this.lastError = undefined;
  };
}

export function defaultWorkerFactory(): Worker {
  return new Worker(new URL('../workers/pyodide.worker.ts', import.meta.url), {
    type: 'module',
  });
}

export const pythonRuntime = new PythonRuntime();
