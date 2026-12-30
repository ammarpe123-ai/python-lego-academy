import { useEffect, useMemo, useState, type KeyboardEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getBook } from '../data/curriculum';
import { getLesson, lessons } from '../data/lessons';
import { getAssessment, getRevisionAdvice } from '../lib/assessment';
import { getLevelForLesson, getLevelProgress } from '../lib/levels';
import { getExerciseStats, getLessonProgress, getLessonStatus, isLessonMastered } from '../lib/progress';
import { useProgress } from '../lib/ProgressProvider';
import { Blocks } from '../components/Blocks';
import { CodeExample } from '../components/CodeExample';
import { ExerciseCard } from '../components/ExerciseCard';
import { LessonStatusBadge } from '../components/StatusBadge';
import { ProgressBar } from '../components/ProgressBar';
import {
  CommonMistakes,
  KeyTerms,
  RecapAndNext,
  References,
  Walkthrough,
} from '../components/LessonGuide';
import { STAGES, STAGE_META, type ExerciseType, type Lesson, type Stage } from '../types';
import { NotFound } from './NotFound';

const TYPE_LABELS: Record<ExerciseType, string> = {
  'multiple-choice': 'Concept check',
  'predict-output': 'Predict output',
  'short-answer': 'Short answer',
  code: 'Code',
  debug: 'Debug',
};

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
  const level = getLevelForLesson(lesson);
  const levelProgress = getLevelProgress(level.id, state);
  const status = getLessonStatus(state, lesson);
  const exerciseStats = getExerciseStats(state, lesson);
  const readingComplete = progress?.readingComplete ?? false;
  const assessment = getAssessment(lesson, state);
  const revisionAdvice = getRevisionAdvice(lesson, state);

  const stageIndex = STAGES.indexOf(activeStage);

  const unmetPrerequisites = lesson.prerequisites
    .map((prerequisiteId) => getLesson(prerequisiteId))
    .filter(
      (prerequisite): prerequisite is Lesson =>
        prerequisite !== undefined && !isLessonMastered(state, prerequisite),
    );

  function completeAndAdvance() {
    completeStage(lesson!.id, activeStage);
    const nextStage = STAGES[stageIndex + 1];
    if (nextStage) {
      setActiveStage(nextStage);
      window.requestAnimationFrame(() => {
        document.getElementById(`stage-panel-heading-${nextStage}`)?.focus();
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

  function retryMissed() {
    const first = assessment.missed[0];
    if (!first) return;
    const element = document.getElementById(`exercise-${first.exercise.id}`);
    element?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    window.setTimeout(
      () => element?.querySelector<HTMLElement>('button, textarea, input')?.focus(),
      250,
    );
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
              Level {level.id} · {level.name} · {lesson.durationMinutes} min
            </span>
            <LessonStatusBadge status={status} />
          </div>
          <h1>{lesson.title}</h1>
          <p className="page-lede">{lesson.summary}</p>

          {unmetPrerequisites.length > 0 && (
            <div className="callout callout-warning" role="status">
              <strong>Recommended revision before this lesson</strong>
              <p>
                These prerequisite lessons are not mastered yet:{' '}
                {unmetPrerequisites.map((prerequisite, index) => (
                  <span key={prerequisite.id}>
                    {index > 0 && ', '}
                    <Link to={`/lessons/${prerequisite.id}`}>{prerequisite.title}</Link>
                  </span>
                ))}
                . You can continue, but the ideas below assume that practice.
              </p>
            </div>
          )}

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
              <p className="muted-small">
                Level {level.id} gate: {levelProgress.masteredLessons} of{' '}
                {levelProgress.authoredLessons} authored lessons mastered.
              </p>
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
                aria-controls={`stage-panel-${stage}`}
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

        {STAGES.map((stage) => {
          const meta = STAGE_META[stage];
          return (
            <section
              key={stage}
              id={`stage-panel-${stage}`}
              role="tabpanel"
              aria-labelledby={`stage-tab-${stage}`}
              hidden={activeStage !== stage}
              className="stage-panel"
            >
              <div className="stage-panel-head">
                <span className="eyebrow">{meta.short}</span>
                <h2 id={`stage-panel-heading-${stage}`} tabIndex={-1}>
                  {meta.label}
                </h2>
                <p>{meta.description}</p>
              </div>

              <Blocks blocks={lesson.stages[stage]} />

              {stage === 'understand' && (
                <aside className="analogy-card">
                  <span className="eyebrow">Everyday analogy</span>
                  <p>{lesson.analogy}</p>
                </aside>
              )}

              {stage === 'build' && lesson.examples.length > 0 && (
                <div className="examples-stack">
                  <h3>Run it yourself</h3>
                  <p className="muted-small">
                    Code executes in your browser. The first run downloads the Python runtime,
                    which can take a few seconds on a slow connection. Each run starts with a fresh
                    Python namespace.
                  </p>
                  {lesson.examples.map((example) => (
                    <CodeExample example={example} key={example.id} />
                  ))}
                </div>
              )}

              {stage === 'verify' && (
                <div className="verify-stack">
                  <section className="assessment-card" aria-labelledby="assessment-heading">
                    <div className="assessment-head">
                      <div>
                        <span className="eyebrow">Lesson assessment</span>
                        <h3 id="assessment-heading">
                          {assessment.passed} of {assessment.total} checks passed
                        </h3>
                      </div>
                      <span
                        className={`badge ${assessment.mastered ? 'badge-green' : 'badge-yellow'}`}
                      >
                        {assessment.mastered ? 'Gate passed' : `Gate: ${assessment.passMark}%`}
                      </span>
                    </div>
                    <ProgressBar
                      value={assessment.percent}
                      label={`${lesson.title} assessment score`}
                      tone={assessment.mastered ? 'green' : 'yellow'}
                    />
                    <p className="muted-small" role="status">
                      {assessment.nextAction}
                    </p>
                    <ul className="assessment-list">
                      {assessment.items.map((item, index) => (
                        <li key={item.exercise.id} className={`assessment-item is-${item.status}`}>
                          <span className="assessment-number" aria-hidden="true">
                            {index + 1}
                          </span>
                          <span className="assessment-title">
                            <a href={`#exercise-${item.exercise.id}`}>{item.exercise.title}</a>
                            <span className="muted-small">
                              {' '}
                              · {TYPE_LABELS[item.exercise.type]}
                              {item.independent ? ' · independent' : ''}
                            </span>
                          </span>
                          <span className="assessment-status">
                            {item.status === 'passed'
                              ? 'Passed'
                              : item.status === 'attempted'
                                ? 'Attempted'
                                : 'Not tried'}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="button-row">
                      {assessment.missed.length > 0 && (
                        <button
                          type="button"
                          className="button button-secondary button-small"
                          onClick={retryMissed}
                        >
                          Go to first unfinished exercise
                        </button>
                      )}
                      <span className="muted-small">{revisionAdvice}</span>
                    </div>
                  </section>

                  {assessment.mastered && (
                    <div className="callout callout-success">
                      <strong>All exercises passed. Lesson mastered.</strong>
                      <p>
                        Mastery is recorded because every exercise passed. Retry any check to
                        strengthen recall; a failed retry does not erase a recorded pass.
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
                {stage !== 'verify' ? (
                  <button
                    type="button"
                    className="button button-primary"
                    onClick={completeAndAdvance}
                  >
                    {progress?.stages.includes(stage)
                      ? 'Next stage'
                      : 'Mark stage complete and continue'}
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
                {readingComplete && (
                  <span className="stage-complete-note">All four stages marked read.</span>
                )}
              </div>
            </section>
          );
        })}

        <div className="lesson-guide-grid">
          <KeyTerms lesson={lesson} />
          <Walkthrough lesson={lesson} />
          <CommonMistakes lesson={lesson} />
          <RecapAndNext lesson={lesson} />
          <References lesson={lesson} />
        </div>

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
          <h2 id="summary-heading">Summary and evidence</h2>
          <p>{lesson.summary}</p>
          <ul className="evidence-list">
            <li>
              Reading:{' '}
              {readingComplete
                ? 'all four stages complete'
                : `${progress?.stages.length ?? 0} of 4 stages`}
              .
            </li>
            <li>
              Assessment: {assessment.passed} of {assessment.total} exercises passed (
              {assessment.percent}%).
            </li>
            <li>Skills: {lesson.skills.join(' · ')}.</li>
            <li>Status: {status.replace('-', ' ')}.</li>
          </ul>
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
