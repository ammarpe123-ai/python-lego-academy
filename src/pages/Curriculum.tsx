import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { books } from '../data/curriculum';
import { LEVELS } from '../data/levels';
import { getLessonsForBook, TOTAL_AUTHORED_LESSONS } from '../data/lessons';
import { getBookStats } from '../lib/analytics';
import { getAllLevelProgress, getLevelExercisePercent } from '../lib/levels';
import { useProgress } from '../lib/ProgressProvider';
import { BookStatusBadge } from '../components/StatusBadge';
import { ProgressBar } from '../components/ProgressBar';
import type { BookStatus } from '../types';

type Filter = 'all' | BookStatus;

const LEVEL_STATUS_LABELS = {
  complete: 'Level complete',
  'in-progress': 'In progress',
  available: 'Ready to start',
  locked: 'Locked until prerequisite',
  unavailable: 'No authored lessons yet',
} as const;

export function Curriculum() {
  const { state } = useProgress();
  const [filter, setFilter] = useState<Filter>('all');

  const visibleBooks = useMemo(
    () => (filter === 'all' ? books : books.filter((book) => book.status === filter)),
    [filter],
  );

  const authoredCount = books.filter((book) => book.status === 'authored').length;
  const levelProgress = getAllLevelProgress(state);
  const visibleBookIds = new Set(visibleBooks.map((book) => book.id));

  return (
    <div className="page">
      <header className="page-header">
        <div className="container">
          <span className="eyebrow">Seven levels · twelve books</span>
          <h1>From first print to senior engineering.</h1>
          <p className="page-lede">
            The path starts at Level 0 for someone who has never written a line of code. Each level
            states its prerequisites, its mastery gate, and how to revise. Labels are honest: only
            Levels 0 and 1 contain authored lessons today, and {TOTAL_AUTHORED_LESSONS} lessons are
            published in total.
          </p>
          <dl className="summary-stats summary-stats-four">
            <div>
              <dt>Levels</dt>
              <dd>{LEVELS.length}</dd>
            </div>
            <div>
              <dt>Books</dt>
              <dd>{books.length}</dd>
            </div>
            <div>
              <dt>Books with lessons</dt>
              <dd>{authoredCount}</dd>
            </div>
            <div>
              <dt>Authored lessons</dt>
              <dd>{TOTAL_AUTHORED_LESSONS}</dd>
            </div>
          </dl>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div className="filter-row" role="group" aria-label="Filter books by status">
            {(['all', 'authored', 'outline'] as Filter[]).map((value) => (
              <button
                key={value}
                type="button"
                className={`filter-button${filter === value ? ' is-active' : ''}`}
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
              >
                {value === 'all' ? 'All books' : value === 'authored' ? 'Lessons available' : 'Outlined'}
              </button>
            ))}
          </div>

          <div className="level-stack">
            {levelProgress.map((progress) => {
              const levelBooks = progress.books.filter((book) => visibleBookIds.has(book.id));
              if (levelBooks.length === 0) return null;
              const percent =
                progress.authoredLessons === 0
                  ? 0
                  : Math.round((progress.masteredLessons / progress.authoredLessons) * 100);
              return (
                <section className="level-block" key={progress.level.id} id={`level-${progress.level.id}`}>
                  <header className="level-head">
                    <div className="level-number" aria-hidden="true">
                      {progress.level.id}
                    </div>
                    <div className="level-heading">
                      <span className="eyebrow">Level {progress.level.id}</span>
                      <h2>{progress.level.name}</h2>
                      <p>{progress.level.goal}</p>
                      <p className="level-prereqs">
                        {progress.level.prerequisites.length === 0
                          ? 'Prerequisite: none. This is the on-ramp.'
                          : `Prerequisite: ${progress.level.prerequisites
                              .map((id) => `Level ${id} (${LEVELS[id]?.name ?? 'unknown'})`)
                              .join(', ')}.`}
                      </p>
                      <p className="level-gate">
                        <strong>Mastery gate:</strong> {progress.level.masteryGate}
                      </p>
                      <p className="level-gate">
                        <strong>If you are stuck:</strong> {progress.level.revision}
                      </p>
                    </div>
                    <div className="level-status">
                      <span
                        className={`badge ${
                          progress.status === 'complete'
                            ? 'badge-green'
                            : progress.status === 'in-progress'
                              ? 'badge-blue'
                              : progress.status === 'available'
                                ? 'badge-yellow'
                                : 'badge-neutral'
                        }`}
                      >
                        {LEVEL_STATUS_LABELS[progress.status]}
                      </span>
                      {progress.authoredLessons > 0 ? (
                        <>
                          <span className="muted-small">
                            {progress.masteredLessons}/{progress.authoredLessons} lessons mastered ·{' '}
                            {getLevelExercisePercent(progress)}% exercises
                          </span>
                          <ProgressBar
                            value={percent}
                            label={`Level ${progress.level.id} mastery`}
                            tone="green"
                          />
                        </>
                      ) : (
                        <span className="muted-small">
                          Chapters are outlined. No lesson or assessment exists yet.
                        </span>
                      )}
                    </div>
                  </header>

                  <ol className="book-list">
                    {levelBooks.map((book) => {
                      const bookLessons = getLessonsForBook(book.id);
                      const stats = getBookStats(book, bookLessons, state);
                      return (
                        <li key={book.id}>
                          <Link className="book-row" to={`/books/${book.id}`}>
                            <div className="book-row-number" aria-hidden="true">
                              {String(book.number).padStart(2, '0')}
                            </div>
                            <div className="book-row-body">
                              <div className="book-row-title">
                                <h3>{book.title}</h3>
                                <BookStatusBadge status={book.status} />
                              </div>
                              <p>{book.summary}</p>
                              <div className="book-row-meta">
                                <span>{book.chapters.length} chapters</span>
                                <span>{book.level}</span>
                                <span>{bookLessons.length} lessons authored</span>
                                <span>{stats.exercisesTotal} exercises</span>
                              </div>
                              {book.status === 'authored' ? (
                                <ProgressBar
                                  value={stats.percent}
                                  label={`${book.title} mastery`}
                                  tone="green"
                                />
                              ) : (
                                <p className="outline-note">
                                  Chapter outline only. No lesson content is published for this book
                                  yet.
                                </p>
                              )}
                            </div>
                            <span className="book-row-arrow" aria-hidden="true">
                              →
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ol>
                </section>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
