import { useState } from 'react';
import type { CodeExample as CodeExampleType } from '../types';
import { usePythonRuntime } from '../lib/usePythonRuntime';
import { InlineText } from './Blocks';

export function RuntimeChip({
  status,
  onRetry,
}: {
  status: 'idle' | 'loading' | 'ready' | 'error';
  onRetry?: () => void;
}) {
  const labels = {
    idle: 'پایتون در انتظار',
    loading: 'در حال بارگذاری پایتون…',
    ready: 'پایتون آماده',
    error: 'بارگذاری پایتون ناموفق',
  } as const;

  return (
    <span className={`runtime-chip runtime-${status}`} role="status" aria-live="polite">
      <span className="runtime-dot" aria-hidden="true" />
      {labels[status]}
      {status === 'error' && onRetry && (
        <button type="button" className="text-button" onClick={onRetry}>
          تلاش دوباره
        </button>
      )}
    </span>
  );
}

export function CodeExample({ example }: { example: CodeExampleType }) {
  const [code, setCode] = useState(example.code);
  const [stdout, setStdout] = useState('');
  const [stderr, setStderr] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [result, setResult] = useState<string | undefined>();
  const [running, setRunning] = useState(false);
  const [hasRun, setHasRun] = useState(false);
  const { status, error: runtimeError, run, retry, cancel } = usePythonRuntime();

  async function handleRun() {
    if (running) return;
    setRunning(true);
    setStdout('');
    setStderr('');
    setError(undefined);
    setResult(undefined);
    setHasRun(true);
    try {
      const outcome = await run(code, 15_000);
      setStdout(outcome.stdout);
      setStderr(outcome.stderr);
      setResult(outcome.result);
      setError(outcome.error);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'اجرای پایتون به‌طور غیرمنتظره شکست خورد.');
    } finally {
      setRunning(false);
    }
  }

  return (
    <section className="example-card" aria-label={example.title}>
      <header className="example-header">
        <div>
          <h4 dir="auto">{example.title}</h4>
          {example.description && (
            <p dir="auto">
              <InlineText text={example.description} />
            </p>
          )}
        </div>
        <RuntimeChip status={status} onRetry={retry} />
      </header>

      {example.editable ? (
        <label className="editor-label">
          <span className="sr-only">کد مثال {example.title}</span>
          <textarea
            className="code-editor"
            value={code}
            dir="ltr"
            lang="en"
            onChange={(event) => setCode(event.target.value)}
            onKeyDown={(event) => {
              if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
                event.preventDefault();
                void handleRun();
              }
            }}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            rows={Math.min(18, Math.max(6, code.split('\n').length + 1))}
            aria-busy={running}
          />
        </label>
      ) : (
        <pre className="code-block-static" dir="ltr" lang="en" tabIndex={0}>
          <code>{code}</code>
        </pre>
      )}

      <div className="button-row">
        <button
          type="button"
          className="button button-primary"
          onClick={() => void handleRun()}
          disabled={running}
        >
          {running ? 'در حال اجرا…' : 'اجرای کد'}
        </button>
        {running && (
          <button type="button" className="button button-ghost" onClick={() => cancel()}>
            توقف اجرا
          </button>
        )}
        <button
          type="button"
          className="button button-ghost"
          onClick={() => {
            setCode(example.code);
            setStdout('');
            setStderr('');
            setError(undefined);
            setResult(undefined);
            setHasRun(false);
          }}
        >
          بازنشانی
        </button>
        <span className="keyboard-hint">برای اجرا: <span dir="ltr">Ctrl / ⌘ + Enter</span></span>
      </div>

      {runtimeError && status === 'error' && (
        <p className="inline-error" role="alert" dir="auto">
          {runtimeError}
        </p>
      )}

      <div className="console" aria-live="polite">
        <div className="console-header">
          <span>خروجی</span>
          {error && <span className="console-error-label">خطا</span>}
        </div>
        <pre className="console-body" dir="auto" tabIndex={0}>
          {running
            ? 'در حال بارگذاری پایتون و اجرا…'
            : stdout || (hasRun ? '(برنامه چیزی چاپ نکرد.)' : 'برای دیدن خروجی، مثال را اجرا کن.')}
        </pre>
        {stderr && (
          <>
            <div className="console-header console-header-sub">خروجی خطای استاندارد</div>
            <pre className="console-body console-stderr" dir="auto">
              {stderr}
            </pre>
          </>
        )}
        {error && (
          <pre className="console-body console-stderr" dir="auto">
            {error}
          </pre>
        )}
        {result && (
          <pre className="console-body console-expression" dir="auto">
            مقدار: {result}
          </pre>
        )}
      </div>

      {example.expectedOutput && (
        <details className="expected-output">
          <summary>نمایش خروجی مورد انتظار</summary>
          <pre dir="ltr" lang="en">
            <code>{example.expectedOutput}</code>
          </pre>
        </details>
      )}

      {!running && status === 'ready' && (
        <p className="muted-small">
          پایتون در مرورگر تو اجرا می‌شود؛ هیچ کدی به سرور فرستاده نمی‌شود.
        </p>
      )}
    </section>
  );
}
