import { Link } from 'react-router-dom';
import { books, getBook } from '../data/curriculum';
import { getLevel } from '../data/levels';
import { TOTAL_AUTHORED_LESSONS, TOTAL_EXERCISES, lessons } from '../data/lessons';
import { getOverallStats } from '../lib/analytics';
import { findNextLesson, getExerciseStats, getLessonProgress } from '../lib/progress';
import { useProgress } from '../lib/ProgressProvider';
import { BookStatusBadge } from '../components/StatusBadge';
import { ProgressBar } from '../components/ProgressBar';
import { STAGES, STAGE_META } from '../types';

export function Home() {
  const { state } = useProgress();
  const overall = getOverallStats(lessons, state);
  const nextLesson = findNextLesson(lessons, state);
  const nextProgress = nextLesson ? getLessonProgress(state, nextLesson.id) : undefined;
  const nextBook = nextLesson ? getBook(nextLesson.bookId) : undefined;

  return (
    <div className="page home-page">
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">Seven levels · 12 books · 100% in your browser</span>
            <h1>
              Build real Python skill,
              <span className="accent"> one brick at a time.</span>
            </h1>
            <p className="hero-lede">
              PYTHON BRICKS is a mobile-first learning platform with structured lessons, graded
              exercises, and a real Python runtime. No account. No backend. No pretending you
              learned something because you scrolled past it.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary button-large" to={nextLesson ? `/lessons/${nextLesson.id}` : '/curriculum'}>
                {nextLesson && (nextProgress?.lastOpenedAt || nextProgress?.stages.length)
                  ? 'Continue learning'
                  : 'Start Level 0'}
              </Link>
              <Link className="button button-secondary button-large" to="/lab">
                Open Python Lab
              </Link>
            </div>
            <dl className="hero-stats">
              <div>
                <dt>Books mapped</dt>
                <dd>{books.length}</dd>
              </div>
              <div>
                <dt>Lessons authored</dt>
                <dd>{TOTAL_AUTHORED_LESSONS}</dd>
              </div>
              <div>
                <dt>Graded exercises</dt>
                <dd>{TOTAL_EXERCISES}</dd>
              </div>
              <div>
                <dt>Lessons mastered</dt>
                <dd>
                  {overall.lessonsMastered}
                  <span className="stat-denominator">/{overall.lessonsTotal}</span>
                </dd>
              </div>
            </dl>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="brick-stack">
              {STAGES.map((stage, index) => (
                <div className={`build-brick build-brick-${index + 1}`} key={stage}>
                  <span className="build-brick-stud" />
                  <span className="build-brick-number">{STAGE_META[stage].short}</span>
                  <span className="build-brick-label">{STAGE_META[stage].label}</span>
                </div>
              ))}
            </div>
            <div className="hero-terminal">
              <div className="terminal-bar">
                <span />
                <span />
                <span />
              </div>
              <pre>
                <code>{`>>> bricks = [
...     "understand",
...     "analyze",
...     "build",
...     "verify",
... ]
>>> len(bricks)
4
>>> "mastery" in bricks
False`}</code>
              </pre>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">The learning loop</span>
            <h2>Reading is not mastery. The loop is.</h2>
            <p>
              Every lesson follows the same four-stage build. You read a model, analyse real code,
              write something that runs, then prove it with graded exercises.
            </p>
          </div>
          <ol className="loop-grid">
            {STAGES.map((stage, index) => (
              <li className="loop-card" key={stage}>
                <span className="loop-number">{index + 1}</span>
                <h3>{STAGE_META[stage].label}</h3>
                <p>{STAGE_META[stage].description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-heading split-heading">
            <div>
              <span className="eyebrow">Curriculum</span>
              <h2>Twelve books across seven levels, honestly labelled.</h2>
              <p>
                Level 0 starts from zero and Level 1 builds core Python. Together they contain every
                authored lesson in this release. Levels 2–6 have real chapter outlines and
                explicitly stated mastery gates, but no lesson content yet.
              </p>
            </div>
            <Link className="button button-ghost" to="/curriculum">
              See the full roadmap
            </Link>
          </div>
          <div className="book-grid book-grid-home">
            {books.slice(0, 4).map((book) => (
              <Link className="book-card" to={`/books/${book.id}`} key={book.id}>
                <div className="book-card-top">
                  <span className="book-number">Book {String(book.number).padStart(2, '0')}</span>
                  <BookStatusBadge status={book.status} />
                </div>
                <h3>{book.title}</h3>
                <p>{book.tagline}</p>
                <span className="book-meta">
                  Level {book.levelId} · {getLevel(book.levelId).name} · {book.chapters.length}{' '}
                  chapters
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container feature-grid">
          <article className="feature-card">
            <span className="feature-icon" aria-hidden="true">
              ▶
            </span>
            <h3>A real Python runtime</h3>
            <p>
              Code runs in a Web Worker using Pyodide, compiled to WebAssembly. Exercises check real
              assertions, not string matching.
            </p>
            <Link to="/lab">Try the lab</Link>
          </article>
          <article className="feature-card">
            <span className="feature-icon" aria-hidden="true">
              ◆
            </span>
            <h3>Progress that tells the truth</h3>
            <p>
              Reading, practice, and mastery are separate states. Opening a lesson never awards
              mastery. All exercises must pass.
            </p>
            <Link to="/progress">View progress model</Link>
          </article>
          <article className="feature-card">
            <span className="feature-icon" aria-hidden="true">
              ⌂
            </span>
            <h3>Local by default</h3>
            <p>
              Progress is stored in your browser. No account, no analytics, no server. If storage is
              blocked, the app says so and keeps going.
            </p>
            <Link to="/about">Read the limitations</Link>
          </article>
        </div>
      </section>

      <section className="section">
        <div className="container continue-panel">
          <div>
            <span className="eyebrow">Your next brick</span>
            {nextLesson ? (
              <>
                <h2>{nextLesson.title}</h2>
                <p>
                  {nextBook ? `Book ${nextBook.number}` : 'Lesson'} · {nextLesson.durationMinutes}{' '}
                  minutes · {nextLesson.level}
                </p>
                <ProgressBar
                  value={getExerciseStats(state, nextLesson).percent}
                  label={`${nextLesson.title} exercise progress`}
                  tone="yellow"
                />
              </>
            ) : (
              <h2>All authored lessons mastered. Impressive.</h2>
            )}
          </div>
          {nextLesson && (
            <Link className="button button-primary button-large" to={`/lessons/${nextLesson.id}`}>
              Open lesson
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
