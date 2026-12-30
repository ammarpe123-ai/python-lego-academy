import { useState } from 'react';
import type { CodeExample as CodeExampleType } from '../types';
import { usePythonRuntime } from '../lib/usePythonRuntime';

export function RuntimeChip({
  status,
  onRetry,
}: {
  status: 'idle' | 'loading' | 'ready' | 'error';
  onRetry?: () => void;
}) {
  const labels = {
    idle: 'Python idle',
    loading: 'Loading Python…',
    ready: 'Python ready',
    error: 'Python failed',
  } as const;

  return (
    <span className={`runtime-chip runtime-${status}`}>
      <span className="runtime-dot" aria-hidden="true" />
      {labels[status]}
      {status === 'error' && onRetry && (
        <button type="button" className="text-button" onClick={onRetry}>
          Retry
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
  const { status, error: runtimeError, run, retry } = usePythonRuntime();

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
      setError(caught instanceof Error ? caught.message : 'The Python runtime failed unexpectedly.');
    } finally {
      setRunning(false);
    }
  }

  return (
    <section className="example-card" aria-label={example.title}>
      <header className="example-header">
        <div>
          <h4>{example.title}</h4>
          {example.description && <p>{example.description}</p>}
        </div>
        <RuntimeChip status={status} onRetry={retry} />
      </header>

      {example.editable ? (
        <label className="editor-label">
          <span className="sr-only">{example.title} code</span>
          <textarea
            className="code-editor"
            value={code}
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
          />
        </label>
      ) : (
        <pre className="code-block-static">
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
          {running ? 'Running…' : 'Run code'}
        </button>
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
          Reset
        </button>
        <span className="keyboard-hint">Ctrl / ⌘ + Enter to run</span>
      </div>

      {runtimeError && status === 'error' && (
        <p className="inline-error" role="alert">
          {runtimeError}
        </p>
      )}

      <div className="console" aria-live="polite">
        <div className="console-header">
          <span>Output</span>
          {error && <span className="console-error-label">Error</span>}
        </div>
        <pre className="console-body">
          {running
            ? 'Loading Python and running…'
            : stdout ||
              (hasRun ? '(The program printed nothing.)' : 'Run the example to see output.')}
        </pre>
        {stderr && (
          <>
            <div className="console-header console-header-sub">Standard error</div>
            <pre className="console-body console-stderr">{stderr}</pre>
          </>
        )}
        {error && <pre className="console-body console-stderr">{error}</pre>}
        {result && <pre className="console-body console-expression">value: {result}</pre>}
      </div>

      {example.expectedOutput && (
        <details className="expected-output">
          <summary>Show expected output</summary>
          <pre>
            <code>{example.expectedOutput}</code>
          </pre>
        </details>
      )}
    </section>
  );
}
