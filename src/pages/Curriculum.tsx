import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { books } from '../data/curriculum';
import { getLessonsForBook } from '../data/lessons';
import { getBookStats } from '../lib/analytics';
import { useProgress } from '../lib/ProgressProvider';
import { BookStatusBadge } from '../components/StatusBadge';
import { ProgressBar } from '../components/ProgressBar';
import type { BookStatus } from '../types';

type Filter = 'all' | BookStatus;

export function Curriculum() {
  const { state } = useProgress();
  const [filter, setFilter] = useState<Filter>('all');

  const visibleBooks = useMemo(
    () => (filter === 'all' ? books : books.filter((book) => book.status === filter)),
    [filter],
  );

  const authoredCount = books.filter((book) => book.status === 'authored').length;

  return (
    <div className="page">
      <header className="page-header">
        <div className="container">
          <span className="eyebrow">Curriculum map</span>
          <h1>From first statement to senior engineering.</h1>
          <p className="page-lede">
            Twelve books, each with a real chapter outline. Two books contain authored lessons
            today; together they publish nine lessons. The rest are visible as a roadmap, not sold
            as finished content. You can inspect every outline before you invest time.
          </p>
          <dl className="summary-stats summary-stats-three">
            <div>
              <dt>Books</dt>
              <dd>{books.length}</dd>
            </div>
            <div>
              <dt>With lessons</dt>
              <dd>{authoredCount}</dd>
            </div>
            <div>
              <dt>Outlines only</dt>
              <dd>{books.length - authoredCount}</dd>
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

          <ol className="book-list">
            {visibleBooks.map((book) => {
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
                        <h2>{book.title}</h2>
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
                          Chapter outline only. No lesson content is published for this book yet.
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
        </div>
      </section>
    </div>
  );
}
