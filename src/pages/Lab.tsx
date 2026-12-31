import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePythonRuntime } from '../lib/usePythonRuntime';
import { RuntimeChip } from '../components/CodeExample';
import { faNum } from '../i18n/fa';
import { BidiText } from '../components/Blocks';
import { useDocumentTitle } from '../lib/useDocumentTitle';

interface Sample {
  id: string;
  title: string;
  description: string;
  code: string;
}

const SAMPLES: Sample[] = [
  {
    id: 'hello',
    title: 'سلام، آجرها',
    description: 'اولین برنامه با یک حلقه و f-string.',
    code: `name = "builder"

for row in range(1, 5):
    print("[]" * row)

print(f"Hello, {name}!")`,
  },
  {
    id: 'expression',
    title: 'یک عبارت را امتحان کن',
    description: 'آخرین عبارت زیر خروجی نمایش داده می‌شود. آن را تغییر بده و دوباره اجرا کن.',
    code: '2 + 3',
  },
  {
    id: 'fizzbuzz',
    title: 'فیزباز',
    description: 'ترتیب شرط‌ها، حساب باقی‌مانده و یک تابع.',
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
    title: 'بسامد واژه‌ها',
    description: 'دیکشنری، یکسان‌سازی و مرتب‌سازی قطعی.',
    code: `from collections import Counter

text = "brick brick plate brick plate tile"
counts = Counter(text.split())

for word, count in sorted(counts.items(), key=lambda pair: (-pair[1], pair[0])):
    print(f"{word:8} {count}")`,
  },
  {
    id: 'structures',
    title: 'فهرست، تاپل و مجموعه',
    description: 'انواع مجموعه‌های اصلی را بررسی کن.',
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
    title: 'یک ردپای خطا بخوان',
    description: 'اجرا کن، سپس آخرین خط خروجی خطا را بخوان.',
    code: `def parse_age(text):
    return int(text)

print(parse_age("34"))
print(parse_age("thirty-four"))`,
  },
];

export function Lab() {
  useDocumentTitle('آزمایشگاه پایتون');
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
          ? 'اجرا متوقف شد. نشست پایتون بسته شد و اجرای بعدی آن را دوباره بارگذاری می‌کند.'
          : result.error,
      );
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'اجرای پایتون به‌طور غیرمنتظره شکست خورد.');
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
          <span className="eyebrow">آزمایشگاه پایتون</span>
          <h1>یک محیط اجرای واقعی پایتون در مرورگر تو.</h1>
          <p className="page-lede">
            <BidiText text="پایتون بنویس، محلی اجرا کن و ردپای خطای واقعی بخوان. هر اجرا با فضای نام تازه شروع می‌شود تا نتیجه تکرارپذیر باشد. محیط اجرا Pyodide است؛ ساخت پایتون که به WebAssembly کامپایل شده و داخل یک Web Worker اجرا می‌شود. هیچ چیزی به سرور فرستاده نمی‌شود." />
          </p>
          <div className="lab-status-row">
            <RuntimeChip status={status} onRetry={retry} />
            <span className="muted-small">
              اولین اجرا محیط را از یک CDN دانلود می‌کند. چند ثانیه و حدود ۱۰ تا ۱۵ مگابایت را در
              نظر بگیر.
            </span>
          </div>
        </div>
      </header>

      <section className="section">
        <div className="container lab-grid">
          <div className="lab-editor-panel">
            <div className="lab-toolbar">
              <label className="field field-inline">
                <span>برنامهٔ نمونه</span>
                <select value={sampleId} onChange={(event) => chooseSample(event.target.value)}>
                  {SAMPLES.map((item) => (
                    <option value={item.id} key={item.id}>
                      {item.title}
                    </option>
                  ))}
                </select>
              </label>
              <p className="sample-description"><BidiText text={sample.description} /></p>
            </div>

            <label className="editor-label">
              <span className="sr-only">ویرایشگر کد پایتون</span>
              <textarea
                className="code-editor lab-editor"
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
                {running ? 'در حال اجرا…' : 'اجرا'}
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
                  setCode(sample.code);
                  setStdout('');
                  setStderr('');
                  setError(undefined);
                  setExpression(undefined);
                  setDurationMs(undefined);
                  setHasRun(false);
                }}
              >
                بازنشانی نمونه
              </button>
              <button type="button" className="button button-ghost" onClick={() => void copyCode()}>
                {copied ? 'کپی شد' : 'کپی کد'}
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
                پاک کردن خروجی
              </button>
              <button type="button" className="button button-ghost" onClick={() => void retry()}>
                راه‌اندازی دوبارهٔ پایتون
              </button>
            </div>
            <p className="keyboard-hint">برای اجرا: <span dir="ltr">Ctrl / ⌘ + Enter</span></p>

            {runtimeError && status === 'error' && (
              <p className="inline-error" role="alert">
                {runtimeError}
              </p>
            )}
          </div>

          <div className="lab-output-panel">
            <div className="console lab-console" aria-live="polite">
              <div className="console-header">
                <span>خروجی</span>
                {running && <span className="console-running">در حال اجرا</span>}
                {durationMs !== undefined && !running && (
                  <span>{faNum(durationMs)} میلی‌ثانیه</span>
                )}
                {error && <span className="console-error-label">خطا</span>}
              </div>
              <pre className="console-body" dir="auto" tabIndex={0}>
                {running
                  ? 'در حال بارگذاری پایتون و اجرا…'
                  : stdout ||
                    (hasRun
                      ? '(خروجی چاپی ندارد. اگر عبارت پایانی وجود داشته باشد، پایین نمایش داده می‌شود.)'
                      : 'برای دیدن خروجی یک برنامه اجرا کن. عبارت پایانی در پایین نمایش داده می‌شود.')}
              </pre>
              {expression && (
                <pre className="console-body console-expression" dir="auto">
                  مقدار: {expression}
                </pre>
              )}
              {stderr && (
                <>
                  <div className="console-header console-header-sub">خروجی خطای استاندارد</div>
                  <pre className="console-body console-stderr" dir="auto">
                    {stderr}
                  </pre>
                </>
              )}
              {error && (
                <>
                  <div className="console-header console-header-sub">خطا</div>
                  <pre className="console-body console-stderr" dir="auto">
                    {error}
                  </pre>
                </>
              )}
            </div>

            <aside className="lab-notes">
              <h2>آزمایشگاه چه کارهایی نمی‌کند</h2>
              <ul>
                <li>
                  <strong>این یک جعبهٔ شنی امنیتی نیست.</strong> کد در مرورگر تو و زیر مبدأ همین
                  صفحه اجرا می‌شود. فقط کدی را اجرا کن که به آن اعتماد داری. WebAssembly حافظهٔ
                  پایتون را از بقیهٔ صفحه جدا می‌کند، اما تضمینی در برابر همهٔ خطرهای سطح مرورگر
                  نیست.
                </li>
                <li>
                  <strong>اجرا روی سرور ندارد.</strong> این انتخاب عمدی است: پروژه بک‌اند ندارد و
                  هیچ کدی را جایی نمی‌فرستد.
                </li>
                <li>
                  <strong>بسته‌های محدود.</strong> محیط پایه کتابخانهٔ استاندارد پایتون را دارد.
                  بعضی بسته‌های شخص ثالث از طریق Pyodide در دسترس‌اند، اما این آزمایشگاه آن‌ها را
                  پیش‌بارگذاری نمی‌کند.
                </li>
                <li>
                  <strong>محدودیت منابع واقعی است.</strong> محاسبه‌های طولانی می‌توانند حافظهٔ
                  مرورگر را تمام کنند. اجرا پس از ۱۵ ثانیه متوقف می‌شود؛ این حلقه‌های بی‌پایان
                  تصادفی را هم می‌گیرد.
                </li>
                <li>
                  <strong>ورودی تعاملی ندارد.</strong> تابع <code dir="ltr">input()</code> بلافاصله
                  خطای روشن می‌دهد. مقدارها را داخل خود برنامه بگذار.
                </li>
                <li>
                  <strong>فضای نام تازه در هر اجرا.</strong> متغیرها از یک اجرا به اجرای بعدی نمی‌مانند.
                  هر چیزی که برنامه لازم دارد، در همان برنامه تعریف کن.
                </li>
                <li>
                  <strong>توقف.</strong> با دکمهٔ توقف اجرا می‌توانی یک حلقهٔ تنگ را بدون انتظار برای
                  محدودیت ۱۵ ثانیه‌ای متوقف کنی. اجرای بعدی پایتون را دوباره بارگذاری می‌کند.
                </li>
              </ul>
              <p>
                تمرین نمره‌دار می‌خواهی؟ <Link to="/lessons/running-python-and-first-steps">یک درس باز کن</Link>{' '}
                و از مرحلهٔ اثبات استفاده کن؛ آنجا تمرین‌های کدنویسی با اجرای واقعی بررسی می‌شوند.
              </p>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
