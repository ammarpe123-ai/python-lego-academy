import { useState } from 'react';
import type { Exercise, Lesson } from '../types';
import {
  buildValidationProgram,
  checkCodeExercise,
  checkMultipleChoice,
  checkPredictOutput,
  checkShortAnswer,
  makeValidationToken,
  stripValidationMarker,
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
  const { status, error: runtimeError, run, retry } = usePythonRuntime();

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

  const attempts = getExerciseAttempts(state, lesson.id, exercise.id);
  const passed = isExercisePassed(state, lesson.id, exercise.id);
  const canReveal = passed || attempts >= 2;

  function handleConceptCheck() {
    if (exercise.type === 'multiple-choice') {
      if (selected === null) {
        setFeedback({ tone: 'info', message: 'Choose one option before checking.' });
        return;
      }
      const correct = checkMultipleChoice(exercise, selected);
      recordAttempt(lesson, exercise.id, correct);
      setFeedback({
        tone: correct ? 'success' : 'error',
        message: correct
          ? 'Correct. Read the explanation below to lock it in.'
          : 'Not correct yet. Re-read the prompt, open a hint, and try again.',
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
          ? 'Correct prediction. You simulated the machine.'
          : 'That does not match the real output yet. Trace the code line by line.',
      });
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
    setFeedback(null);

    const token = makeValidationToken();
    const program = buildValidationProgram(code, exercise.tests, token);
    try {
      const result = await run(program, 12_000);
      const outcome = checkCodeExercise(exercise, result, token);

      setStdout(stripValidationMarker(result.stdout, token));
      setStderr(result.stderr || result.error || '');
      recordAttempt(lesson, exercise.id, outcome.passed);
      setFeedback({
        tone: outcome.passed ? 'success' : 'error',
        message: outcome.message,
      });
    } catch (caught) {
      setFeedback({
        tone: 'error',
        message: caught instanceof Error ? caught.message : 'The Python runtime failed unexpectedly.',
      });
    } finally {
      setRunning(false);
    }
  }

  const isCode = exercise.type === 'code' || exercise.type === 'debug';

  return (
    <article
      className={`exercise-card${passed && feedback?.tone !== 'error' ? ' is-passed' : ''}${
        feedback?.tone === 'error' ? ' is-error' : ''
      }`}
      id={`exercise-${exercise.id}`}
    >
      <header className="exercise-header">
        <div>
          <span className="exercise-kicker">
            Exercise {index + 1} · {TYPE_LABELS[exercise.type]}
          </span>
          <h3>{exercise.title}</h3>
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
            <label key={optionIndex} className={`option${selected === optionIndex ? ' is-selected' : ''}`}>
              <input
                type="radio"
                name={`${lesson.id}-${exercise.id}`}
                value={optionIndex}
                checked={selected === optionIndex}
                onChange={() => setSelected(optionIndex)}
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
            />
          ) : (
            <input
              className="answer-input"
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              type="text"
            />
          )}
        </label>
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
            <button
              type="button"
              className="button button-ghost"
              onClick={() => {
                setCode(exercise.starterCode);
                setStdout('');
                setStderr('');
                setFeedback(null);
              }}
            >
              Reset code
            </button>
            <RuntimeChip status={status} onRetry={retry} />
          </div>
          {runtimeError && status === 'error' && (
            <p className="inline-error" role="alert">
              {runtimeError}
            </p>
          )}
          {(stdout || stderr || running) && (
            <div className="console" aria-live="polite">
              <div className="console-header">
                <span>Check output</span>
              </div>
              <pre className="console-body">
                {stdout || (running ? 'Loading Python and running checks…' : '')}
              </pre>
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
        </div>
      )}

      {feedback && (
        <p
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
                    'Try at least two attempts or pass the exercise before opening the solution.',
                });
              }
            }}
          >
            {canReveal ? 'Show solution' : 'Solution unlocks after two attempts'}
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
