import { useEffect, useMemo, useState, type KeyboardEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getBook } from '../data/curriculum';
import { getLesson, lessons } from '../data/lessons';
import { getExerciseStats, getLessonProgress, getLessonStatus } from '../lib/progress';
import { useProgress } from '../lib/ProgressProvider';
import { Blocks } from '../components/Blocks';
import { CodeExample } from '../components/CodeExample';
import { ExerciseCard } from '../components/ExerciseCard';
import { LessonStatusBadge } from '../components/StatusBadge';
import { ProgressBar } from '../components/ProgressBar';
import { STAGES, STAGE_META, type Stage } from '../types';
import { NotFound } from './NotFound';

export function LessonPage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const { state, openLesson, completeStage, resetLesson } = useProgress();
  const lesson = lessonId ? getLesson(lessonId) : undefined;

  const lessonIndex = lesson ? lessons.findIndex((candidate) => candidate.id === lesson.id) : -1;
  const previousLesson = lessonIndex > 0 ? lessons[lessonIndex - 1] : undefined;
  const nextLesson = lessonIndex >= 0 ? lessons[lessonIndex + 1] : undefined;

  const progress = lesson ? getLessonProgress(state, lesson.id) : undefined;
  const initialStage = useMemo<Stage>(() => {
    if (!progress) return 'understand';
    return STAGES.find((stage) => !progress.stages.includes(stage)) ?? 'verify';
  }, [progress]);

  const [activeStage, setActiveStage] = useState<Stage>(initialStage);
  const [resetMessage, setResetMessage] = useState('');
  const [resetNonce, setResetNonce] = useState(0);

  useEffect(() => {
    if (lesson) openLesson(lesson.id);
  }, [lesson, openLesson]);

  useEffect(() => {
    // Reset the tab only when the lesson changes, not on every progress update.
    setActiveStage(initialStage);
    setResetMessage('');
  }, [lesson?.id]);

  if (!lesson) return <NotFound />;

  const book = getBook(lesson.bookId);
  const status = getLessonStatus(state, lesson);
  const exerciseStats = getExerciseStats(state, lesson);
  const readingComplete = progress?.readingComplete ?? false;

  const stageIndex = STAGES.indexOf(activeStage);
  const activeMeta = STAGE_META[activeStage];

  function completeAndAdvance() {
    completeStage(lesson!.id, activeStage);
    const nextStage = STAGES[stageIndex + 1];
    if (nextStage) {
      setActiveStage(nextStage);
      window.requestAnimationFrame(() => {
        document.getElementById('stage-panel-heading')?.focus();
      });
    }
  }

  function handleTabKeys(event: KeyboardEvent<HTMLButtonElement>) {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') nextIndex = (stageIndex + 1) % STAGES.length;
    if (event.key === 'ArrowLeft') nextIndex = (stageIndex - 1 + STAGES.length) % STAGES.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = STAGES.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    const nextStage = STAGES[nextIndex];
    if (!nextStage) return;
    setActiveStage(nextStage);
    window.requestAnimationFrame(() => {
      document.getElementById(`stage-tab-${nextStage}`)?.focus();
    });
  }

  function handleReset() {
    if (!window.confirm('Reset all reading and exercise progress for this lesson?')) return;
    resetLesson(lesson!.id);
    setResetNonce((value) => value + 1);
    setActiveStage('understand');
    setResetMessage('Lesson progress reset. Mastery and exercise passes were cleared.');
  }

  return (
    <div className="page lesson-page">
      <header className="page-header lesson-header">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/curriculum">Curriculum</Link>
            <span aria-hidden="true">/</span>
            <Link to={`/books/${lesson.bookId}`}>{book?.title ?? 'Book'}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Lesson {lesson.number}</span>
          </nav>

          <div className="lesson-header-top">
            <span className="eyebrow">
              {book ? `Book ${book.number}` : 'Lesson'} · {lesson.level} · {lesson.durationMinutes} min
            </span>
            <LessonStatusBadge status={status} />
          </div>
          <h1>{lesson.title}</h1>
          <p className="page-lede">{lesson.summary}</p>

          <div className="lesson-meta-grid">
            <section aria-labelledby="objectives-heading">
              <h2 id="objectives-heading">Objectives</h2>
              <ul>
                {lesson.objectives.map((objective) => (
                  <li key={objective}>{objective}</li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="prereq-heading">
              <h2 id="prereq-heading">Prerequisites</h2>
              {lesson.prerequisites.length === 0 ? (
                <p>None. Start here.</p>
              ) : (
                <ul>
                  {lesson.prerequisites.map((prerequisiteId) => {
                    const prerequisite = getLesson(prerequisiteId);
                    return (
                      <li key={prerequisiteId}>
                        {prerequisite ? (
                          <Link to={`/lessons/${prerequisite.id}`}>{prerequisite.title}</Link>
                        ) : (
                          prerequisiteId
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
            <section aria-labelledby="mastery-heading">
              <h2 id="mastery-heading">Mastery</h2>
              <p>
                {exerciseStats.passed} of {exerciseStats.total} exercises passed.
              </p>
              <ProgressBar
                value={exerciseStats.percent}
                label={`${lesson.title} exercise mastery`}
                tone="green"
              />
              <p className="muted-small">
                Reading and mastery are separate. Mastery requires every exercise to pass.
              </p>
            </section>
          </div>
        </div>
      </header>

      <div className="container lesson-body">
        <div className="stage-tabs" role="tablist" aria-label="Lesson stages">
          {STAGES.map((stage) => {
            const visited = progress?.stages.includes(stage) ?? false;
            const selected = activeStage === stage;
            return (
              <button
                key={stage}
                id={`stage-tab-${stage}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls="stage-panel"
                tabIndex={selected ? 0 : -1}
                className={`stage-tab${selected ? ' is-active' : ''}${visited ? ' is-complete' : ''}`}
                onClick={() => setActiveStage(stage)}
                onKeyDown={handleTabKeys}
              >
                <span className="stage-tab-number">{STAGE_META[stage].short}</span>
                <span className="stage-tab-label">{STAGE_META[stage].label}</span>
                <span className="stage-tab-check" aria-hidden="true">
                  {visited ? '✓' : ''}
                </span>
                <span className="sr-only">{visited ? 'completed' : 'not completed'}</span>
              </button>
            );
          })}
        </div>

        <section
          id="stage-panel"
          role="tabpanel"
          aria-labelledby={`stage-tab-${activeStage}`}
          className="stage-panel"
        >
          <div className="stage-panel-head">
            <span className="eyebrow">{activeMeta.short}</span>
            <h2 id="stage-panel-heading" tabIndex={-1}>
              {activeMeta.label}
            </h2>
            <p>{activeMeta.description}</p>
          </div>

          <Blocks blocks={lesson.stages[activeStage]} />

          {activeStage === 'build' && lesson.examples.length > 0 && (
            <div className="examples-stack">
              <h3>Run it yourself</h3>
              <p className="muted-small">
                Code executes in your browser. The first run downloads the Python runtime, which can
                take a few seconds on a slow connection.
              </p>
              {lesson.examples.map((example) => (
                <CodeExample example={example} key={example.id} />
              ))}
            </div>
          )}

          {activeStage === 'verify' && (
            <div className="verify-stack">
              <div className="verify-summary">
                <div>
                  <h3>Exercise set</h3>
                  <p>
                    {exerciseStats.passed} passed · {exerciseStats.attempted} attempted ·{' '}
                    {exerciseStats.total} total
                  </p>
                </div>
                <ProgressBar
                  value={exerciseStats.percent}
                  label={`${lesson.title} exercise progress`}
                  tone="green"
                />
              </div>
              {exerciseStats.total > 0 && exerciseStats.passed === exerciseStats.total && (
                <div className="callout callout-success">
                  <strong>All exercises passed. Lesson mastered.</strong>
                  <p>
                    Mastery is recorded because every exercise passed. You can still revisit the
                    explanations or retry the exercises.
                  </p>
                </div>
              )}
              <div className="exercise-stack">
                {lesson.exercises.map((exercise, index) => (
                  <ExerciseCard
                    lesson={lesson}
                    exercise={exercise}
                    index={index}
                    key={`${exercise.id}-${resetNonce}`}
                  />
                ))}
              </div>
            </div>
          )}

          <div className="stage-actions">
            {activeStage !== 'verify' ? (
              <button type="button" className="button button-primary" onClick={completeAndAdvance}>
                {progress?.stages.includes(activeStage) ? 'Next stage' : 'Mark stage complete and continue'}
              </button>
            ) : (
              <button
                type="button"
                className="button button-primary"
                onClick={() => completeStage(lesson.id, 'verify')}
              >
                {progress?.stages.includes('verify')
                  ? 'Verification stage complete'
                  : 'Mark verification stage complete'}
              </button>
            )}
            {readingComplete && <span className="stage-complete-note">All four stages marked read.</span>}
          </div>
        </section>

        <section className="perspectives" aria-labelledby="perspectives-heading">
          <span className="eyebrow">Three perspectives</span>
          <h2 id="perspectives-heading">The same idea at three depths</h2>
          <div className="perspective-grid">
            <article>
              <h3>Beginner</h3>
              <p>{lesson.perspectives.beginner}</p>
            </article>
            <article>
              <h3>Intermediate</h3>
              <p>{lesson.perspectives.intermediate}</p>
            </article>
            <article>
              <h3>Advanced</h3>
              <p>{lesson.perspectives.advanced}</p>
            </article>
          </div>
        </section>

        <section className="lesson-summary-card" aria-labelledby="summary-heading">
          <h2 id="summary-heading">Summary</h2>
          <p>{lesson.summary}</p>
          <p className="muted-small">
            Skills: {lesson.skills.join(' · ')}. Status: {status.replace('-', ' ')}. Reading:{' '}
            {readingComplete ? 'complete' : `${progress?.stages.length ?? 0} of 4 stages`}.
          </p>
          <div className="button-row">
            <button type="button" className="button button-ghost button-small" onClick={handleReset}>
              Reset this lesson
            </button>
            {resetMessage && (
              <span className="muted-small" role="status">
                {resetMessage}
              </span>
            )}
          </div>
        </section>

        <nav className="lesson-pager" aria-label="Lesson navigation">
          {previousLesson ? (
            <Link className="pager-link" to={`/lessons/${previousLesson.id}`}>
              <span className="pager-direction">Previous lesson</span>
              <strong>{previousLesson.title}</strong>
            </Link>
          ) : (
            <span />
          )}
          {nextLesson ? (
            <Link className="pager-link pager-next" to={`/lessons/${nextLesson.id}`}>
              <span className="pager-direction">Next lesson</span>
              <strong>{nextLesson.title}</strong>
            </Link>
          ) : (
            <Link className="pager-link pager-next" to="/progress">
              <span className="pager-direction">End of authored lessons</span>
              <strong>Review your progress</strong>
            </Link>
          )}
        </nav>
      </div>
    </div>
  );
}
