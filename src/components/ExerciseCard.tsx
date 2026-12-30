import { useState } from 'react';
import type { Exercise, Lesson } from '../types';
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

type Feedback = { tone: 'success' | 'error' | 'info'; message: string };

const TYPE_LABELS: Record<Exercise['type'], string> = {
  'multiple-choice': 'Concept check',
  'predict-output': 'Predict output',
  'short-answer': 'Short answer',
  code: 'Code',
  debug: 'Debug',
};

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
            ? 'The comparison run was cancelled.'
            : `The code could not run, so the comparison is unavailable: ${
                result.error ?? 'unknown runtime error'
              }`,
        });
        return;
      }
      const realOutput = result.stdout;
      setActualOutput(realOutput || '(no output)');
      const nextComparison = compareOutput(prediction, realOutput);
      setComparison(nextComparison);
      if (nextComparison.match) {
        setFeedback({
          tone: 'success',
          message: 'Correct prediction. You simulated the machine. Read the explanation, then try a transfer task.',
        });
      } else if (nextComparison.firstDifference) {
        setFeedback({
          tone: 'error',
          message: `Prediction and real output first differ on line ${nextComparison.firstDifference.line}. Trace that line again, then retry.`,
        });
      }
    } catch (caught) {
      setFeedback({
        tone: 'error',
        message: caught instanceof Error ? caught.message : 'The comparison run failed.',
      });
    } finally {
      setPredictionRunning(false);
    }
  }

  function handleConceptCheck() {
    if (exercise.type === 'multiple-choice') {
      if (selected === null) {
        setFeedback({ tone: 'info', message: 'Choose one option before checking.' });
        return;
      }
      const correct = checkMultipleChoice(exercise, selected);
      recordAttempt(lesson, exercise.id, correct);
      const optionNote = exercise.optionExplanations?.[selected];
      setFeedback({
        tone: correct ? 'success' : 'error',
        message: correct
          ? `Correct. ${optionNote ?? 'Read the explanation below to lock it in.'}`
          : `Not correct yet. ${optionNote ?? 'Re-read the prompt, open a hint, and try again.'}`,
      });
      return;
    }

    if (exercise.type === 'predict-output') {
      if (!answer.trim()) {
        setFeedback({ tone: 'info', message: 'Type your predicted output first.' });
        return;
      }
      const correct = checkPredictOutput(exercise, answer);
      recordAttempt(lesson, exercise.id, correct);
      setFeedback({
        tone: correct ? 'success' : 'error',
        message: correct
          ? 'Correct prediction. Now compare with the real run below.'
          : 'That does not match the real output yet. The real run below shows where it diverged.',
      });
      void revealActualOutput(answer);
      return;
    }

    if (exercise.type === 'short-answer') {
      if (!answer.trim()) {
        setFeedback({ tone: 'info', message: 'Type your answer first.' });
        return;
      }
      const correct = checkShortAnswer(exercise, answer);
      recordAttempt(lesson, exercise.id, correct);
      setFeedback({
        tone: correct ? 'success' : 'error',
        message: correct
          ? 'Correct. The explanation below adds the precise wording.'
          : 'Not accepted yet. Think about the exact term the lesson used.',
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
          ? 'All checks passed. Compare your code with the explanation, then try the independent exercise.'
          : outcome.message,
      });
    } catch (caught) {
      setFeedback({
        tone: 'error',
        message:
          caught instanceof Error ? caught.message : 'The Python runtime failed unexpectedly.',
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
            Exercise {index + 1} · {TYPE_LABELS[exercise.type]}
            {exercise.independent ? ' · independent' : ''}
          </span>
          <h3 id={`exercise-title-${exercise.id}`}>{exercise.title}</h3>
        </div>
        {passed && feedback?.tone === 'error' ? (
          <span className="badge badge-yellow">Previously passed</span>
        ) : passed ? (
          <span className="badge badge-green">Passed</span>
        ) : attempts > 0 ? (
          <span className="badge badge-yellow">Attempted</span>
        ) : (
          <span className="badge badge-neutral">Not attempted</span>
        )}
      </header>

      <p className="exercise-prompt">{exercise.prompt}</p>

      {exercise.type === 'multiple-choice' && (
        <fieldset className="option-list">
          <legend className="sr-only">Choose one answer</legend>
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
                aria-describedby={selectedOptionExplanation ? feedbackId : undefined}
              />
              <span>{option}</span>
            </label>
          ))}
        </fieldset>
      )}

      {(exercise.type === 'predict-output' || exercise.type === 'short-answer') && (
        <label className="field">
          <span>{exercise.type === 'predict-output' ? 'Your predicted output' : 'Your answer'}</span>
          {exercise.type === 'predict-output' ? (
            <textarea
              className="answer-input answer-output"
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              rows={3}
              spellCheck={false}
              aria-describedby={feedback ? feedbackId : undefined}
              aria-invalid={feedback?.tone === 'error'}
            />
          ) : (
            <input
              className="answer-input"
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              type="text"
              aria-describedby={feedback ? feedbackId : undefined}
              aria-invalid={feedback?.tone === 'error'}
            />
          )}
        </label>
      )}

      {exercise.type === 'predict-output' && (predictionRunning || actualOutput !== undefined) && (
        <div className="prediction-compare" aria-live="polite">
          <h4>Prediction versus real run</h4>
          {predictionRunning ? (
            <p className="muted-small">Running the real program to compare…</p>
          ) : (
            <>
              <div className="compare-grid">
                <div>
                  <span className="compare-label">Your prediction</span>
                  <pre className="console-body">{answer || '(empty)'}</pre>
                </div>
                <div>
                  <span className="compare-label">Real output</span>
                  <pre className="console-body">{actualOutput}</pre>
                </div>
              </div>
              {comparison && (
                <p className={`compare-result${comparison.match ? ' is-match' : ' is-different'}`}>
                  {comparison.match
                    ? 'Exact match after trailing whitespace normalisation.'
                    : comparison.firstDifference
                      ? `First difference on line ${comparison.firstDifference.line}: your line "${comparison.firstDifference.predicted}" versus real "${comparison.firstDifference.actual}".`
                      : 'The outputs differ in length.'}
                </p>
              )}
            </>
          )}
        </div>
      )}

      {isCode && (
        <div className="exercise-editor">
          <label className="editor-label">
            <span className="sr-only">{exercise.title} code</span>
            <textarea
              className="code-editor"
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
              aria-describedby={feedback ? feedbackId : undefined}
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
              {running ? 'Running checks…' : 'Run checks'}
            </button>
            {running && (
              <button type="button" className="button button-ghost" onClick={() => cancel()}>
                Cancel run
              </button>
            )}
            <button type="button" className="button button-ghost" onClick={resetCode}>
              Reset code
            </button>
            <RuntimeChip status={status} onRetry={retry} />
          </div>
          {runtimeError && status === 'error' && (
            <p className="inline-error" role="alert">
              {runtimeError}
            </p>
          )}
          {(stdout || stderr || running || expression) && (
            <div className="console" aria-live="polite">
              <div className="console-header">
                <span>Check output</span>
                {durationMs !== undefined && <span>{durationMs} ms</span>}
              </div>
              <pre className="console-body">
                {stdout || (running ? 'Loading Python and running checks…' : '')}
              </pre>
              {expression && (
                <pre className="console-body console-expression">value: {expression}</pre>
              )}
              {stderr && <pre className="console-body console-stderr">{stderr}</pre>}
            </div>
          )}
        </div>
      )}

      {!isCode && (
        <div className="button-row">
          <button type="button" className="button button-primary" onClick={handleConceptCheck}>
            Check answer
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
              Clear and retry
            </button>
          )}
        </div>
      )}

      {feedback && (
        <p
          id={feedbackId}
          className={`feedback feedback-${feedback.tone}`}
          role={feedback.tone === 'error' ? 'alert' : 'status'}
        >
          {feedback.message}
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
              ? `Show a hint (${exercise.hints.length})`
              : hintsShown >= exercise.hints.length
                ? 'All hints shown'
                : `Next hint (${hintsShown}/${exercise.hints.length})`}
          </button>
          <span className="attempt-count">
            {attempts} {attempts === 1 ? 'attempt' : 'attempts'} recorded
          </span>
        </div>

        {hintsShown > 0 && (
          <ol className="hint-list">
            {exercise.hints.slice(0, hintsShown).map((hint, hintIndex) => (
              <li key={hintIndex}>{hint}</li>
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
                    'Try at least two attempts, pass the exercise, or open every hint before revealing the solution.',
                });
              }
            }}
          >
            {canReveal ? 'Show solution' : 'Solution unlocks after two attempts or all hints'}
          </button>
        )}
        {showSolution && (
          <div className="solution-body">
            <p className="solution-note">
              One correct answer, not the only correct answer. Compare your reasoning, not just the
              text.
            </p>
            <pre>
              <code>{exercise.solution}</code>
            </pre>
          </div>
        )}

        {(passed || showSolution) && (
          <div className="explanation">
            <strong>Why this works</strong>
            <p>{exercise.explanation}</p>
          </div>
        )}
      </div>
    </article>
  );
}
