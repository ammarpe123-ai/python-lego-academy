import { useEffect, useMemo, useState, type KeyboardEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getBook } from '../data/curriculum';
import { getLesson, lessons } from '../data/lessons';
import { getAssessment, getRevisionAdvice } from '../lib/assessment';
import { getLevelForLesson, getLevelProgress } from '../lib/levels';
import { getExerciseStats, getLessonProgress, getLessonStatus, isLessonMastered } from '../lib/progress';
import { useProgress } from '../lib/ProgressProvider';
import { Blocks, InlineText } from '../components/Blocks';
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
import { STAGES, STAGE_META, type Lesson, type Stage } from '../types';
import { EXERCISE_TYPE_LABELS, LESSON_STATUS_LABELS, skillLabel } from '../i18n/labels';
import { faMinutes, faNum, ui } from '../i18n/fa';
import { NotFound } from './NotFound';
import { useDocumentTitle } from '../lib/useDocumentTitle';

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

  useDocumentTitle(lesson ? lesson.title : 'صفحه پیدا نشد');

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
  const contentLocale = lesson.contentLocale ?? 'en';
  const isPersian = contentLocale === 'fa';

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
    // In RTL, the visually right arrow moves to the previous tab and the left arrow to the next.
    if (event.key === 'ArrowRight') nextIndex = (stageIndex - 1 + STAGES.length) % STAGES.length;
    if (event.key === 'ArrowLeft') nextIndex = (stageIndex + 1) % STAGES.length;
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
    if (!window.confirm('همهٔ پیشرفت خواندن و تمرین‌های این درس پاک شود؟ این کار برگشت‌پذیر نیست.'))
      return;
    resetLesson(lesson!.id);
    setResetNonce((value) => value + 1);
    setActiveStage('understand');
    setResetMessage('پیشرفت درس پاک شد. تسلط و پاس‌شدن تمرین‌ها نیز پاک شدند.');
  }

  function focusExercise(exerciseId: string) {
    const element = document.getElementById(`exercise-${exerciseId}`);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    element?.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
    window.setTimeout(
      () => element?.querySelector<HTMLElement>('button, textarea, input')?.focus(),
      250,
    );
  }

  function retryMissed() {
    const first = assessment.missed[0];
    if (first) focusExercise(first.exercise.id);
  }

  return (
    <div className="page lesson-page">
      <header className="page-header lesson-header">
        <div className="container">
          <nav className="breadcrumb" aria-label="مسیر صفحه">
            <Link to="/curriculum">برنامهٔ درسی</Link>
            <span aria-hidden="true">/</span>
            <Link to={`/books/${lesson.bookId}`} dir="auto">{book?.title ?? 'کتاب'}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">درس {faNum(lesson.number)}</span>
          </nav>

          <div className="lesson-header-top">
            <span className="eyebrow">
              سطح {faNum(level.id)} · {level.name} · {faMinutes(lesson.durationMinutes)}
            </span>
            <span className="lesson-header-badges">
              <span className={`badge ${isPersian ? 'badge-green' : 'badge-yellow'}`}>
                محتوای {isPersian ? 'فارسی' : 'انگلیسی'}
              </span>
              <LessonStatusBadge status={status} />
            </span>
          </div>
          <h1 lang={contentLocale} dir={isPersian ? 'rtl' : 'ltr'}>{lesson.title}</h1>
          <p className="page-lede" lang={contentLocale} dir={isPersian ? 'rtl' : 'ltr'}>
            <InlineText text={lesson.summary} />
          </p>

          {!isPersian && (
            <div className="callout callout-warning" role="note">
              <strong>{ui.contentLocale.englishNoticeTitle}</strong>
              <p>{ui.contentLocale.englishNoticeBody}</p>
            </div>
          )}

          {unmetPrerequisites.length > 0 && (
            <div className="callout callout-warning" role="status">
              <strong>مرور پیشنهادی پیش از این درس</strong>
              <p>
                این درس‌های پیش‌نیاز هنوز مسلط نشده‌اند:{' '}
                {unmetPrerequisites.map((prerequisite, index) => (
                  <span key={prerequisite.id}>
                    {index > 0 && '، '}
                    <Link to={`/lessons/${prerequisite.id}`} dir="auto">{prerequisite.title}</Link>
                  </span>
                ))}
                . می‌توانی ادامه بدهی، اما مفاهیم این درس بر آن تمرین تکیه دارند.
              </p>
            </div>
          )}

          <div className="lesson-meta-grid">
            <section aria-labelledby="objectives-heading">
              <h2 id="objectives-heading">اهداف این درس</h2>
              <ul lang={contentLocale} dir={isPersian ? 'rtl' : 'ltr'}>
                {lesson.objectives.map((objective) => (
                  <li key={objective}>
                    <InlineText text={objective} />
                  </li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="prereq-heading">
              <h2 id="prereq-heading">پیش‌نیازها</h2>
              {lesson.prerequisites.length === 0 ? (
                <p className="muted-small">هیچ پیش‌نیاز اجباری وجود ندارد.</p>
              ) : (
                <ul>
                  {lesson.prerequisites.map((prerequisiteId) => {
                    const prerequisite = getLesson(prerequisiteId);
                    return (
                      <li key={prerequisiteId}>
                        {prerequisite ? (
                          <Link to={`/lessons/${prerequisite.id}`} dir="auto">{prerequisite.title}</Link>
                        ) : (
                          prerequisiteId
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
              <p className="muted-small">
                سطح {faNum(level.id)} · {faNum(levelProgress.masteredLessons)} از{' '}
                {faNum(levelProgress.authoredLessons)} درس مسلط
              </p>
            </section>
            <section>
              <h2>پیشرفت این درس</h2>
              <p>
                {faNum(exerciseStats.passed)} از {faNum(exerciseStats.total)} تمرین پاس شده است.
              </p>
              <ProgressBar
                value={exerciseStats.percent}
                label={`تسلط تمرین‌های ${lesson.title}`}
                tone="green"
              />
              <p className="muted-small">
                خواندن و تسلط جدا هستند. تسلط به پاس شدن همهٔ تمرین‌ها نیاز دارد.
              </p>
            </section>
          </div>
        </div>
      </header>

      <div className="container lesson-body">
        <div className="stage-tabs" role="tablist" aria-label="مراحل درس">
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
                <span className="sr-only">{visited ? 'تکمیل شده' : 'تکمیل نشده'}</span>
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

              <Blocks blocks={lesson.stages[stage]} locale={contentLocale} />

              {stage === 'understand' && (
                <aside className="analogy-card" lang={contentLocale} dir={isPersian ? 'rtl' : 'ltr'}>
                  <span className="eyebrow">تشبیه روزمره</span>
                  <p>
                    <InlineText text={lesson.analogy} />
                  </p>
                </aside>
              )}

              {stage === 'build' && lesson.examples.length > 0 && (
                <div className="examples-stack" lang={contentLocale}>
                  <h3>خودت اجرا کن</h3>
                  <p className="muted-small">
                    کد در مرورگر تو اجرا می‌شود. اولین اجرا محیط پایتون را بارگذاری می‌کند و در
                    اتصال کند ممکن است چند ثانیه طول بکشد. هر اجرا با فضای نام تازهٔ پایتون شروع
                    می‌شود.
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
                        <span className="eyebrow">ارزیابی درس</span>
                        <h3 id="assessment-heading">
                          {faNum(assessment.passed)} از {faNum(assessment.total)} بررسی پاس شده
                          است
                        </h3>
                      </div>
                      <span
                        className={`badge ${assessment.mastered ? 'badge-green' : 'badge-yellow'}`}
                      >
                        {assessment.mastered
                          ? 'دروازه پاس شد'
                          : `دروازه: ${faNum(assessment.passMark)}٪`}
                      </span>
                    </div>
                    <ProgressBar
                      value={assessment.percent}
                      label={`امتیاز ارزیابی ${lesson.title}`}
                      tone={assessment.mastered ? 'green' : 'yellow'}
                    />
                    <p className="muted-small" role="status" dir="auto">
                      <InlineText text={assessment.nextAction} />
                    </p>
                    <ul className="assessment-list">
                      {assessment.items.map((item, index) => (
                        <li key={item.exercise.id} className={`assessment-item is-${item.status}`}>
                          <span className="assessment-number" aria-hidden="true">
                            {faNum(index + 1)}
                          </span>
                          <span className="assessment-title">
                            <button
                              type="button"
                              className="link-button"
                              onClick={() => focusExercise(item.exercise.id)}
                              dir="auto"
                            >
                              {item.exercise.title}
                            </button>
                            <span className="muted-small">
                              {' '}
                              · {EXERCISE_TYPE_LABELS[item.exercise.type]}
                              {item.independent ? ' · مستقل' : ''}
                            </span>
                          </span>
                          <span className="assessment-status">
                            {item.status === 'passed'
                              ? 'پاس‌شده'
                              : item.status === 'attempted'
                                ? 'تلاش‌شده'
                                : 'امتحان‌نشده'}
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
                          رفتن به اولین تمرین ناتمام
                        </button>
                      )}
                      <span className="muted-small">
                        <InlineText text={revisionAdvice} />
                      </span>
                    </div>
                  </section>

                  {assessment.mastered && (
                    <div className="callout callout-success">
                      <strong>همهٔ تمرین‌ها پاس شدند. درس مسلط شد.</strong>
                      <p>
                        تسلط ثبت شد چون هر تمرین پاس شد. برای تقویت یادآوری می‌توانی هر بررسی را
                        دوباره انجام بدهی؛ تلاش دوبارهٔ ناموفق، پاس ثبت‌شده را پاک نمی‌کند.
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
                      ? 'مرحلهٔ بعدی'
                      : 'تکمیل مرحله و ادامه'}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="button button-primary"
                    onClick={() => completeStage(lesson.id, 'verify')}
                  >
                    {progress?.stages.includes('verify')
                      ? 'مرحلهٔ اثبات خوانده شده است'
                      : assessment.mastered
                        ? 'تکمیل مرحلهٔ اثبات'
                        : 'ثبت خواندن مرحلهٔ اثبات'}
                  </button>
                )}
                {readingComplete && (
                  <span className="stage-complete-note">هر چهار مرحله خوانده شده است.</span>
                )}
                {stage === 'verify' && !assessment.mastered && (
                  <span className="muted-small">
                    ثبت خواندن، تسلط نمی‌سازد؛ تسلط فقط با پاس شدن همهٔ تمرین‌ها ثبت می‌شود.
                  </span>
                )}
              </div>
            </section>
          );
        })}

        <div className="lesson-guide-grid">
          <KeyTerms lesson={lesson} locale={contentLocale} />
          <Walkthrough lesson={lesson} locale={contentLocale} />
          <CommonMistakes lesson={lesson} locale={contentLocale} />
          <RecapAndNext lesson={lesson} locale={contentLocale} />
          <References lesson={lesson} locale={contentLocale} />
        </div>

        <section className="perspectives" aria-labelledby="perspectives-heading">
          <span className="eyebrow">سه زاویهٔ دید</span>
          <h2 id="perspectives-heading">همان ایده در سه عمق</h2>
          <div className="perspective-grid">
            <article>
              <h3>مقدماتی</h3>
              <p lang={contentLocale} dir={isPersian ? 'rtl' : 'ltr'}>
                <InlineText text={lesson.perspectives.beginner} />
              </p>
            </article>
            <article>
              <h3>میانی</h3>
              <p lang={contentLocale} dir={isPersian ? 'rtl' : 'ltr'}>
                <InlineText text={lesson.perspectives.intermediate} />
              </p>
            </article>
            <article>
              <h3>پیشرفته</h3>
              <p lang={contentLocale} dir={isPersian ? 'rtl' : 'ltr'}>
                <InlineText text={lesson.perspectives.advanced} />
              </p>
            </article>
          </div>
        </section>

        <section className="lesson-summary-card" aria-labelledby="summary-heading">
          <h2 id="summary-heading">جمع‌بندی و شواهد</h2>
          <p lang={contentLocale} dir={isPersian ? 'rtl' : 'ltr'}>
            <InlineText text={lesson.summary} />
          </p>
          <ul className="evidence-list">
            <li>
              خواندن:{' '}
              {readingComplete
                ? 'هر چهار مرحله کامل است'
                : `${faNum(progress?.stages.length ?? 0)} از ۴ مرحله`}
              .
            </li>
            <li>
              ارزیابی: {faNum(assessment.passed)} از {faNum(assessment.total)} تمرین پاس شده (
              {faNum(assessment.percent)}٪).
            </li>
            <li dir="auto">مهارت‌ها: {lesson.skills.map(skillLabel).join(' · ')}.</li>
            <li>وضعیت: {LESSON_STATUS_LABELS[status]}.</li>
            <li>زبان محتوا: {isPersian ? 'فارسی' : 'انگلیسی'}.</li>
          </ul>
          <div className="button-row">
            <button type="button" className="button button-ghost button-small" onClick={handleReset}>
              بازنشانی این درس
            </button>
            {resetMessage && (
              <span className="muted-small" role="status">
                {resetMessage}
              </span>
            )}
          </div>
        </section>

        <nav className="lesson-pager" aria-label="ناوبری درس‌ها">
          {previousLesson ? (
            <Link className="pager-link" to={`/lessons/${previousLesson.id}`}>
              <span className="pager-direction">درس قبلی</span>
              <strong dir="auto">{previousLesson.title}</strong>
            </Link>
          ) : (
            <span />
          )}
          {nextLesson ? (
            <Link className="pager-link pager-next" to={`/lessons/${nextLesson.id}`}>
              <span className="pager-direction">درس بعدی</span>
              <strong dir="auto">{nextLesson.title}</strong>
            </Link>
          ) : (
            <Link className="pager-link pager-next" to="/progress">
              <span className="pager-direction">پایان درس‌های نوشته‌شده</span>
              <strong>پیشرفتت را مرور کن</strong>
            </Link>
          )}
        </nav>
      </div>
    </div>
  );
}
