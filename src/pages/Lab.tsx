import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePythonRuntime } from '../lib/usePythonRuntime';
import { RuntimeChip } from '../components/CodeExample';

interface Sample {
  id: string;
  title: string;
  description: string;
  code: string;
}

const SAMPLES: Sample[] = [
  {
    id: 'hello',
    title: 'Hello, bricks',
    description: 'A first program with a loop and an f-string.',
    code: `name = "builder"

for row in range(1, 5):
    print("[]" * row)

print(f"Hello, {name}!")`,
  },
  {
    id: 'expression',
    title: 'Try an expression',
    description: 'A final expression is echoed below the output. Change it and run again.',
    code: '2 + 3',
  },
  {
    id: 'fizzbuzz',
    title: 'FizzBuzz',
    description: 'Condition order, modulo arithmetic, and a function.',
    code: `def fizzbuzz(n):
    if n % 15 == 0:
        return "FizzBuzz"
    if n % 3 == 0:
        return "Fizz"
    if n % 5 == 0:
        return "Buzz"
    return str(n)

for number in range(1, 16):
    print(fizzbuzz(number))`,
  },
  {
    id: 'frequency',
    title: 'Word frequency',
    description: 'Dictionaries, normalisation, and deterministic sorting.',
    code: `from collections import Counter

text = "brick brick plate brick plate tile"
counts = Counter(text.split())

for word, count in sorted(counts.items(), key=lambda pair: (-pair[1], pair[0])):
    print(f"{word:8} {count}")`,
  },
  {
    id: 'structures',
    title: 'Lists, tuples, and sets',
    description: 'Explore the core collection types.',
    code: `scores = [72, 95, 88, 95]
unique = set(scores)

print("scores:", scores)
print("unique:", sorted(unique))
print("top two:", sorted(scores, reverse=True)[:2])

point = (4, 7)
x, y = point
print(f"point: x={x}, y={y}")`,
  },
  {
    id: 'error',
    title: 'Read a traceback',
    description: 'Run it, then read the last line of the error output.',
    code: `def parse_age(text):
    return int(text)

print(parse_age("34"))
print(parse_age("thirty-four"))`,
  },
];

export function Lab() {
  const { status, error: runtimeError, run, retry, cancel } = usePythonRuntime();
  const [sampleId, setSampleId] = useState(SAMPLES[0]!.id);
  const sample = SAMPLES.find((candidate) => candidate.id === sampleId) ?? SAMPLES[0]!;
  const [code, setCode] = useState(sample.code);
  const [stdout, setStdout] = useState('');
  const [stderr, setStderr] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [durationMs, setDurationMs] = useState<number | undefined>();
  const [expression, setExpression] = useState<string | undefined>();
  const [hasRun, setHasRun] = useState(false);

  function chooseSample(nextId: string) {
    const next = SAMPLES.find((candidate) => candidate.id === nextId);
    if (!next) return;
    setSampleId(next.id);
    setCode(next.code);
    setStdout('');
    setStderr('');
    setError(undefined);
    setExpression(undefined);
    setDurationMs(undefined);
    setHasRun(false);
  }

  async function handleRun() {
    if (running) return;
    setRunning(true);
    setStdout('');
    setStderr('');
    setError(undefined);
    setExpression(undefined);
    setDurationMs(undefined);
    setHasRun(true);
    try {
      const result = await run(code, 15_000);
      setStdout(result.stdout);
      setStderr(result.stderr);
      setExpression(result.result);
      setDurationMs(result.durationMs);
      setError(
        result.cancelled
          ? 'Run cancelled. The Python session was stopped and will reload on the next run.'
          : result.error,
      );
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The Python runtime failed unexpectedly.');
    } finally {
      setRunning(false);
    }
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="page lab-page">
      <header className="page-header">
        <div className="container">
          <span className="eyebrow">Python Lab</span>
          <h1>A real Python runtime in your browser.</h1>
          <p className="page-lede">
            Write Python, run it locally, and read real tracebacks. Each run starts with a fresh
            namespace, so results are repeatable. The runtime is Pyodide, a Python build compiled to
            WebAssembly and executed inside a Web Worker. Nothing is sent to a server.
          </p>
          <div className="lab-status-row">
            <RuntimeChip status={status} onRetry={retry} />
            <span className="muted-small">
              First run downloads the runtime from a CDN. Expect a few seconds and roughly 10–15 MB.
            </span>
          </div>
        </div>
      </header>

      <section className="section">
        <div className="container lab-grid">
          <div className="lab-editor-panel">
            <div className="lab-toolbar">
              <label className="field field-inline">
                <span>Sample program</span>
                <select value={sampleId} onChange={(event) => chooseSample(event.target.value)}>
                  {SAMPLES.map((item) => (
                    <option value={item.id} key={item.id}>
                      {item.title}
                    </option>
                  ))}
                </select>
              </label>
              <p className="sample-description">{sample.description}</p>
            </div>

            <label className="editor-label">
              <span className="sr-only">Python code editor</span>
              <textarea
                className="code-editor lab-editor"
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
                rows={22}
                aria-busy={running}
              />
            </label>

            <div className="button-row">
              <button
                type="button"
                className="button button-primary"
                onClick={() => void handleRun()}
                disabled={running}
              >
                {running ? 'Running…' : 'Run'}
              </button>
              {running && (
                <button type="button" className="button button-ghost" onClick={() => cancel()}>
                  Cancel run
                </button>
              )}
              <button
                type="button"
                className="button button-ghost"
                onClick={() => {
                  setCode(sample.code);
                  setStdout('');
                  setStderr('');
                  setError(undefined);
                  setExpression(undefined);
                  setDurationMs(undefined);
                  setHasRun(false);
                }}
              >
                Reset sample
              </button>
              <button type="button" className="button button-ghost" onClick={() => void copyCode()}>
                {copied ? 'Copied' : 'Copy code'}
              </button>
              <button
                type="button"
                className="button button-ghost"
                onClick={() => {
                  setStdout('');
                  setStderr('');
                  setError(undefined);
                  setExpression(undefined);
                  setDurationMs(undefined);
                  setHasRun(false);
                }}
              >
                Clear output
              </button>
              <button
                type="button"
                className="button button-ghost"
                onClick={() => void retry()}
              >
                Restart Python
              </button>
            </div>
            <p className="keyboard-hint">Ctrl / ⌘ + Enter runs the program.</p>

            {runtimeError && status === 'error' && (
              <p className="inline-error" role="alert">
                {runtimeError}
              </p>
            )}
          </div>

          <div className="lab-output-panel">
            <div className="console lab-console" aria-live="polite">
              <div className="console-header">
                <span>Output</span>
                {running && <span className="console-running">Running</span>}
                {durationMs !== undefined && !running && <span>{durationMs} ms</span>}
                {error && <span className="console-error-label">Error</span>}
              </div>
              <pre className="console-body">
                {running
                  ? 'Loading Python and executing…'
                  : stdout ||
                    (hasRun
                      ? '(No printed output. A final expression is shown below when there is one.)'
                      : 'Run a program to see output. A final expression is shown below.')}
              </pre>
              {expression && (
                <pre className="console-body console-expression">value: {expression}</pre>
              )}
              {stderr && (
                <>
                  <div className="console-header console-header-sub">Standard error</div>
                  <pre className="console-body console-stderr">{stderr}</pre>
                </>
              )}
              {error && (
                <>
                  <div className="console-header console-header-sub">Error</div>
                  <pre className="console-body console-stderr">{error}</pre>
                </>
              )}
            </div>

            <aside className="lab-notes">
              <h2>What the lab does not do</h2>
              <ul>
                <li>
                  <strong>It is not a security sandbox.</strong> Code runs in your browser under the
                  page origin. Only run code you trust. WebAssembly isolates Python from the host
                  system, but it is not a guarantee against every browser-level risk.
                </li>
                <li>
                  <strong>No server execution.</strong> This is deliberate: the project has no
                  backend and sends no code anywhere.
                </li>
                <li>
                  <strong>Limited packages.</strong> The base runtime includes the Python standard
                  library. Some third-party packages are available through Pyodide, but this lab
                  does not preload them.
                </li>
                <li>
                  <strong>Resource limits.</strong> Long computations can exhaust browser memory.
                  Execution is stopped after 15 seconds, which also catches accidental infinite
                  loops.
                </li>
                <li>
                  <strong>No interactive input.</strong> <code>input()</code> raises a clear error
                  immediately. Put values inside the program instead.
                </li>
                <li>
                  <strong>Fresh namespace per run.</strong> Variables do not survive from one run to
                  the next. Define everything a program needs in that program.
                </li>
                <li>
                  <strong>Cancellation.</strong> Use Cancel run to stop a tight loop without waiting
                  for the 15-second limit. The next run reloads Python.
                </li>
              </ul>
              <p>
                Need graded practice? <Link to="/lessons/what-a-program-is">Open a lesson</Link> and
                use the Verify stage, where exercises run real assertions.
              </p>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
