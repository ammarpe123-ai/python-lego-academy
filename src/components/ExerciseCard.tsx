import { useState } from 'react';
import type { Exercise, Lesson } from '../types';
import { InlineText } from './Blocks';
import {
  buildValidationProgram,
  checkCodeExercise,
  checkMultipleChoice,
  checkPredictOutput,
  checkShortAnswer,
  compareOutput,
  makeValidationToken,
  stripValidationMarker,
  type OutputComparison,
} from '../lib/exercises';
import { getExerciseAttempts, isExercisePassed } from '../lib/progress';
import { useProgress } from '../lib/ProgressProvider';
import { usePythonRuntime } from '../lib/usePythonRuntime';
import { RuntimeChip } from './CodeExample';
import { EXERCISE_TYPE_LABELS } from '../i18n/labels';
import { faNum } from '../i18n/fa';

type Feedback = { tone: 'success' | 'error' | 'info'; message: string };

/** Solutions are code for code exercises, output for predictions, and prose for concept checks. */
export function ExerciseSolution({ exercise }: { exercise: Exercise }) {
  if (exercise.type === 'code' || exercise.type === 'debug' || exercise.type === 'predict-output') {
    return (
      <pre dir="ltr" lang="en" tabIndex={0}>
        <code>{exercise.solution}</code>
      </pre>
    );
  }

  return (
    <p className="solution-text" dir="auto">
      <InlineText text={exercise.solution} />
    </p>
  );
}

export function ExerciseCard({
  lesson,
  exercise,
  index,
}: {
  lesson: Lesson;
  exercise: Exercise;
  index: number;
}) {
  const { state, recordAttempt } = useProgress();
  const { status, error: runtimeError, run, retry, cancel } = usePythonRuntime();

  const [selected, setSelected] = useState<number | null>(null);
  const [answer, setAnswer] = useState('');
  const [code, setCode] = useState(
    exercise.type === 'code' || exercise.type === 'debug' ? exercise.starterCode : '',
  );
  const [hintsShown, setHintsShown] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [running, setRunning] = useState(false);
  const [stdout, setStdout] = useState('');
  const [stderr, setStderr] = useState('');
  const [durationMs, setDurationMs] = useState<number | undefined>();
  const [expression, setExpression] = useState<string | undefined>();
  const [actualOutput, setActualOutput] = useState<string | undefined>();
  const [comparison, setComparison] = useState<OutputComparison | undefined>();
  const [predictionRunning, setPredictionRunning] = useState(false);

  const attempts = getExerciseAttempts(state, lesson.id, exercise.id);
  const passed = isExercisePassed(state, lesson.id, exercise.id);
  const isCode = exercise.type === 'code' || exercise.type === 'debug';
  const canReveal = passed || attempts >= 2 || hintsShown >= exercise.hints.length;
  const feedbackId = `feedback-${exercise.id}`;
  const selectedOptionExplanation =
    exercise.type === 'multiple-choice' && selected !== null
      ? exercise.optionExplanations?.[selected]
      : undefined;

  async function revealActualOutput(prediction: string) {
    if (exercise.type !== 'predict-output') return;
    setPredictionRunning(true);
    setActualOutput(undefined);
    setComparison(undefined);
    try {
      const result = await run(exercise.code, 12_000);
      if (!result.ok) {
        setFeedback({
          tone: 'error',
          message: result.cancelled
            ? 'اجرای مقایسه متوقف شد.'
            : `اجرای کد ممکن نشد؛ بنابراین مقایسه در دسترس نیست: ${
                result.error ?? 'خطای ناشناختهٔ محیط اجرا'
              }`,
        });
        return;
      }
      const realOutput = result.stdout;
      setActualOutput(realOutput || '(بدون خروجی)');
      const nextComparison = compareOutput(prediction, realOutput);
      setComparison(nextComparison);
      if (nextComparison.match) {
        setFeedback({
          tone: 'success',
          message:
            'پیش‌بینی درست است. ماشین را در ذهنت شبیه‌سازی کردی. توضیح را بخوان، سپس یک تمرین مشابه را امتحان کن.',
        });
      } else if (nextComparison.firstDifference) {
        setFeedback({
          tone: 'error',
          message: `پیش‌بینی و خروجی واقعی اولین تفاوت را در خط ${faNum(
            nextComparison.firstDifference.line,
          )} دارند. همان خط را دوباره ردگیری کن و بعد تلاش کن.`,
        });
      }
    } catch (caught) {
      setFeedback({
        tone: 'error',
        message: caught instanceof Error ? caught.message : 'اجرای مقایسه شکست خورد.',
      });
    } finally {
      setPredictionRunning(false);
    }
  }

  function handleConceptCheck() {
    if (exercise.type === 'multiple-choice') {
      if (selected === null) {
        setFeedback({ tone: 'info', message: 'پیش از بررسی، یک گزینه را انتخاب کن.' });
        return;
      }
      const correct = checkMultipleChoice(exercise, selected);
      recordAttempt(lesson, exercise.id, correct);
      const optionNote = exercise.optionExplanations?.[selected];
      setFeedback({
        tone: correct ? 'success' : 'error',
        message: correct
          ? `درست است. ${optionNote ?? 'برای تثبیت، توضیح پایین را بخوان.'}`
          : `هنوز درست نیست. ${optionNote ?? 'صورت تمرین را دوباره بخوان، یک راهنما باز کن و دوباره تلاش کن.'}`,
      });
      return;
    }

    if (exercise.type === 'predict-output') {
      if (!answer.trim()) {
        setFeedback({ tone: 'info', message: 'اول خروجی پیش‌بینی‌شده‌ات را بنویس.' });
        return;
      }
      const correct = checkPredictOutput(exercise, answer);
      recordAttempt(lesson, exercise.id, correct);
      setFeedback({
        tone: correct ? 'success' : 'error',
        message: correct
          ? 'پیش‌بینی درست است. حالا آن را با اجرای واقعی پایین مقایسه کن.'
          : 'این هنوز با خروجی واقعی یکی نیست. اجرای واقعی پایین نشان می‌دهد کجا اختلاف پیدا شده است.',
      });
      void revealActualOutput(answer);
      return;
    }

    if (exercise.type === 'short-answer') {
      if (!answer.trim()) {
        setFeedback({ tone: 'info', message: 'اول پاسخ خودت را بنویس.' });
        return;
      }
      const correct = checkShortAnswer(exercise, answer);
      recordAttempt(lesson, exercise.id, correct);
      setFeedback({
        tone: correct ? 'success' : 'error',
        message: correct
          ? 'درست است. توضیح پایین عبارت دقیق‌تر را نشان می‌دهد.'
          : 'پاسخ پذیرفته نشد. به همان اصطلاحی فکر کن که درس به کار برده است.',
      });
    }
  }

  async function handleCodeCheck() {
    if (exercise.type !== 'code' && exercise.type !== 'debug') return;
    if (running) return;

    setRunning(true);
    setStdout('');
    setStderr('');
    setExpression(undefined);
    setDurationMs(undefined);
    setFeedback(null);

    const token = makeValidationToken();
    const program = buildValidationProgram(code, exercise.tests, token);
    try {
      const result = await run(program, 12_000);
      const outcome = checkCodeExercise(exercise, result, token);

      setStdout(stripValidationMarker(result.stdout, token));
      setStderr(result.stderr || result.error || '');
      setDurationMs(result.durationMs);
      setExpression(result.result);
      recordAttempt(lesson, exercise.id, outcome.passed);
      setFeedback({
        tone: outcome.passed ? 'success' : 'error',
        message: outcome.passed
          ? 'همهٔ بررسی‌ها پاس شدند. کدت را با توضیح مقایسه کن، سپس تمرین مستقل را امتحان کن.'
          : outcome.message,
      });
    } catch (caught) {
      setFeedback({
        tone: 'error',
        message:
          caught instanceof Error ? caught.message : 'اجرای پایتون به‌طور غیرمنتظره شکست خورد.',
      });
    } finally {
      setRunning(false);
    }
  }

  function resetCode() {
    if (exercise.type !== 'code' && exercise.type !== 'debug') return;
    setCode(exercise.starterCode);
    setStdout('');
    setStderr('');
    setExpression(undefined);
    setDurationMs(undefined);
    setFeedback(null);
  }

  return (
    <article
      className={`exercise-card${passed && feedback?.tone !== 'error' ? ' is-passed' : ''}${
        feedback?.tone === 'error' ? ' is-error' : ''
      }`}
      id={`exercise-${exercise.id}`}
      aria-labelledby={`exercise-title-${exercise.id}`}
    >
      <header className="exercise-header">
        <div>
          <span className="exercise-kicker">
            تمرین {faNum(index + 1)} · {EXERCISE_TYPE_LABELS[exercise.type]}
            {exercise.independent ? ' · مستقل' : ''}
          </span>
          <h3 id={`exercise-title-${exercise.id}`} dir="auto">
            {exercise.title}
          </h3>
        </div>
        {passed && feedback?.tone === 'error' ? (
          <span className="badge badge-yellow">قبلاً پاس شده</span>
        ) : passed ? (
          <span className="badge badge-green">پاس‌شده</span>
        ) : attempts > 0 ? (
          <span className="badge badge-yellow">تلاش‌شده</span>
        ) : (
          <span className="badge badge-neutral">بدون تلاش</span>
        )}
      </header>

      <p className="exercise-prompt" id={`prompt-${exercise.id}`} dir="auto">
        <InlineText text={exercise.prompt} />
      </p>

      {exercise.type === 'multiple-choice' && (
        <fieldset className="option-list">
          <legend className="sr-only">یک پاسخ را انتخاب کن</legend>
          {exercise.options.map((option, optionIndex) => (
            <label
              key={optionIndex}
              className={`option${selected === optionIndex ? ' is-selected' : ''}`}
            >
              <input
                type="radio"
                name={`${lesson.id}-${exercise.id}`}
                value={optionIndex}
                checked={selected === optionIndex}
                onChange={() => setSelected(optionIndex)}
                aria-describedby={`prompt-${exercise.id}${selectedOptionExplanation && feedback ? ` ${feedbackId}` : ''}`}
              />
              <span dir="auto">
                <InlineText text={option} />
              </span>
            </label>
          ))}
        </fieldset>
      )}

      {(exercise.type === 'predict-output' || exercise.type === 'short-answer') && (
        <label className="field">
          <span>{exercise.type === 'predict-output' ? 'خروجی پیش‌بینی‌شدهٔ تو' : 'پاسخ تو'}</span>
          {exercise.type === 'predict-output' ? (
            <textarea
              className="answer-input answer-output"
              dir="ltr"
              lang="en"
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              rows={3}
              spellCheck={false}
              aria-describedby={`prompt-${exercise.id}${feedback ? ` ${feedbackId}` : ''}`}
              aria-invalid={feedback?.tone === 'error'}
            />
          ) : (
            <input
              className="answer-input"
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              type="text"
              dir="auto"
              aria-describedby={`prompt-${exercise.id}${feedback ? ` ${feedbackId}` : ''}`}
              aria-invalid={feedback?.tone === 'error'}
            />
          )}
        </label>
      )}

      {exercise.type === 'predict-output' && (predictionRunning || actualOutput !== undefined) && (
        <div className="prediction-compare" aria-live="polite">
          <h4>پیش‌بینی در برابر اجرای واقعی</h4>
          {predictionRunning ? (
            <p className="muted-small">در حال اجرای برنامهٔ واقعی برای مقایسه…</p>
          ) : (
            <>
              <div className="compare-grid">
                <div>
                  <span className="compare-label">پیش‌بینی تو</span>
                  <pre className="console-body" dir="auto" tabIndex={0}>
                    {answer || '(خالی)'}
                  </pre>
                </div>
                <div>
                  <span className="compare-label">خروجی واقعی</span>
                  <pre className="console-body" dir="auto">
                    {actualOutput}
                  </pre>
                </div>
              </div>
              {comparison && (
                <p className={`compare-result${comparison.match ? ' is-match' : ' is-different'}`}>
                  <InlineText
                    text={
                      comparison.match
                        ? 'تطابق دقیق پس از یکسان‌سازی فاصله‌های انتهایی.'
                        : comparison.firstDifference
                          ? `اولین تفاوت در خط ${faNum(
                              comparison.firstDifference.line,
                            )}: خط تو «${comparison.firstDifference.predicted}» در برابر واقعی «${
                              comparison.firstDifference.actual
                            }».`
                          : 'طول خروجی‌ها با هم فرق دارد.'
                    }
                  />
                </p>
              )}
            </>
          )}
        </div>
      )}

      {isCode && (
        <div className="exercise-editor">
          <label className="editor-label">
            <span className="sr-only">کد تمرین {exercise.title}</span>
            <textarea
              className="code-editor"
              dir="ltr"
              lang="en"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              onKeyDown={(event) => {
                if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
                  event.preventDefault();
                  void handleCodeCheck();
                }
              }}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              rows={Math.min(20, Math.max(6, code.split('\n').length + 1))}
              aria-describedby={`prompt-${exercise.id}${feedback ? ` ${feedbackId}` : ''}`}
              aria-busy={running}
            />
          </label>
          <div className="button-row">
            <button
              type="button"
              className="button button-primary"
              onClick={() => void handleCodeCheck()}
              disabled={running}
            >
              {running ? 'در حال بررسی…' : 'اجرای بررسی‌ها'}
            </button>
            {running && (
              <button type="button" className="button button-ghost" onClick={() => cancel()}>
                توقف اجرا
              </button>
            )}
            <button type="button" className="button button-ghost" onClick={resetCode}>
              بازنشانی کد
            </button>
            <RuntimeChip status={status} onRetry={retry} />
          </div>
          {runtimeError && status === 'error' && (
            <p className="inline-error" role="alert" dir="auto">
              {runtimeError}
            </p>
          )}
          {(stdout || stderr || running || expression) && (
            <div className="console" aria-live="polite">
              <div className="console-header">
                <span>خروجی بررسی</span>
                {durationMs !== undefined && <span>{faNum(durationMs)} میلی‌ثانیه</span>}
              </div>
              <pre className="console-body" dir="auto" tabIndex={0}>
                {stdout || (running ? 'در حال بارگذاری پایتون و اجرای بررسی‌ها…' : '')}
              </pre>
              {expression && (
                <pre className="console-body console-expression" dir="auto">
                  مقدار: {expression}
                </pre>
              )}
              {stderr && (
                <pre className="console-body console-stderr" dir="auto">
                  {stderr}
                </pre>
              )}
            </div>
          )}
        </div>
      )}

      {!isCode && (
        <div className="button-row">
          <button type="button" className="button button-primary" onClick={handleConceptCheck}>
            بررسی پاسخ
          </button>
          {exercise.type !== 'multiple-choice' && (
            <button
              type="button"
              className="button button-ghost"
              onClick={() => {
                setAnswer('');
                setFeedback(null);
                setActualOutput(undefined);
                setComparison(undefined);
              }}
            >
              پاک کردن و تلاش دوباره
            </button>
          )}
        </div>
      )}

      {feedback && (
        <p
          id={feedbackId}
          className={`feedback feedback-${feedback.tone}`}
          role={feedback.tone === 'error' ? 'alert' : 'status'}
          dir="auto"
        >
          <InlineText text={feedback.message} />
        </p>
      )}

      <div className="exercise-support">
        <div className="hint-row">
          <button
            type="button"
            className="button button-ghost button-small"
            onClick={() => setHintsShown((count) => Math.min(exercise.hints.length, count + 1))}
            disabled={hintsShown >= exercise.hints.length}
          >
            {hintsShown === 0
              ? `نمایش راهنما (${faNum(exercise.hints.length)})`
              : hintsShown >= exercise.hints.length
                ? 'همهٔ راهنماها نمایش داده شد'
                : `راهنمای بعدی (${faNum(hintsShown)}/${faNum(exercise.hints.length)})`}
          </button>
          <span className="attempt-count">
            {faNum(attempts)} تلاش ثبت شده است
          </span>
        </div>

        {hintsShown > 0 && (
          <ol className="hint-list">
            {exercise.hints.slice(0, hintsShown).map((hint, hintIndex) => (
              <li key={hintIndex} dir="auto">
                <InlineText text={hint} />
              </li>
            ))}
          </ol>
        )}

        {!showSolution && (
          <button
            type="button"
            className="button button-ghost button-small"
            onClick={() => {
              if (canReveal) {
                setShowSolution(true);
              } else {
                setFeedback({
                  tone: 'info',
                  message:
                    'پیش از دیدن پاسخ، حداقل دو بار تلاش کن، تمرین را پاس کن یا همهٔ راهنماها را باز کن.',
                });
              }
            }}
          >
            {canReveal ? 'نمایش پاسخ' : 'پاسخ پس از دو تلاش یا همهٔ راهنماها باز می‌شود'}
          </button>
        )}
        {showSolution && (
          <div className="solution-body">
            <p className="solution-note">
              {exercise.type === 'multiple-choice'
                ? 'این گزینهٔ درست است؛ توضیح گزینه‌ها نشان می‌دهد چرا بقیه نادرست‌اند.'
                : 'این یک پاسخ درست است، نه تنها پاسخ درست. استدلالت را مقایسه کن، نه فقط متن را.'}
            </p>
            <ExerciseSolution exercise={exercise} />
            {exercise.type === 'multiple-choice' && exercise.optionExplanations && (
              <ul className="option-explanations">
                {exercise.optionExplanations.map((explanation, optionIndex) => (
                  <li
                    key={optionIndex}
                    className={optionIndex === exercise.correctIndex ? 'is-correct' : undefined}
                  >
                    <strong>
                      {optionIndex === exercise.correctIndex ? 'درست' : 'نادرست'}:
                    </strong>{' '}
                    <InlineText text={explanation} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {(passed || showSolution) && (
          <div className="explanation">
            <strong>چرا این پاسخ کار می‌کند</strong>
            <p dir="auto">
              <InlineText text={exercise.explanation} />
            </p>
          </div>
        )}
      </div>
    </article>
  );
}
