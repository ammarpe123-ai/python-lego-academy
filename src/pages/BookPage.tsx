import { Link, useParams } from 'react-router-dom';
import { books, getBook } from '../data/curriculum';
import { getLevel } from '../data/levels';
import { getLesson, getLessonsForBook } from '../data/lessons';
import { getBookStats } from '../lib/analytics';
import { getExerciseStats, getLessonStatus } from '../lib/progress';
import { useProgress } from '../lib/ProgressProvider';
import { BookStatusBadge, LessonStatusBadge } from '../components/StatusBadge';
import { ProgressBar } from '../components/ProgressBar';
import { NotFound } from './NotFound';

export function BookPage() {
  const { bookId } = useParams<{ bookId: string }>();
  const { state } = useProgress();
  const book = bookId ? getBook(bookId) : undefined;

  if (!book) return <NotFound />;

  const bookLessons = getLessonsForBook(book.id);
  const stats = getBookStats(book, bookLessons, state);
  const level = getLevel(book.levelId);
  const bookIndex = books.findIndex((candidate) => candidate.id === book.id);
  const previousBook = bookIndex > 0 ? books[bookIndex - 1] : undefined;
  const nextBook = bookIndex >= 0 && bookIndex < books.length - 1 ? books[bookIndex + 1] : undefined;

  return (
    <div className="page">
      <header className="page-header book-header">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/curriculum">Curriculum</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Book {book.number}</span>
          </nav>
          <div className="book-header-top">
            <span className="eyebrow">
              Level {level.id} · {level.name} · Book {String(book.number).padStart(2, '0')} ·{' '}
              {book.level}
            </span>
            <BookStatusBadge status={book.status} />
          </div>
          <h1>{book.title}</h1>
          <p className="book-tagline">{book.tagline}</p>
          <p className="page-lede">{book.summary}</p>
          <div className="callout callout-info">
            <strong>Level {level.id} mastery gate</strong>
            <p>
              {level.masteryGate} {level.revision}
            </p>
          </div>

          <ul className="tag-list" aria-label="Skills in this book">
            {book.skills.map((skill) => (
              <li key={skill} className="tag">
                {skill}
              </li>
            ))}
          </ul>

          {book.status === 'authored' ? (
            <div className="book-progress-panel">
              <div>
                <strong>{stats.masteredLessons} of {stats.authoredLessons} lessons mastered</strong>
                <span>
                  {stats.exercisesPassed} of {stats.exercisesTotal} exercises passed
                </span>
              </div>
              <ProgressBar value={stats.percent} label={`${book.title} mastery`} tone="green" />
            </div>
          ) : (
            <div className="callout callout-info">
              <strong>This book is an outline, not authored content.</strong>
              <p>
                The chapter structure is published so you can see the intended path. No lessons or
                exercises exist for this book in the current release.
              </p>
            </div>
          )}
        </div>
      </header>

      <section className="section">
        <div className="container">
          <h2 className="section-title">Chapters</h2>
          <ol className="chapter-list">
            {book.chapters.map((chapter) => {
              const chapterLessons = chapter.lessonIds
                .map((lessonId) => getLesson(lessonId))
                .filter((lesson) => lesson !== undefined);
              return (
                <li className="chapter-card" key={chapter.id}>
                  <div className="chapter-heading">
                    <span className="chapter-number">Chapter {chapter.number}</span>
                    <h3>{chapter.title}</h3>
                    <p>{chapter.summary}</p>
                  </div>
                  {chapterLessons.length > 0 ? (
                    <ul className="lesson-list">
                      {chapterLessons.map((lesson) => {
                        const status = getLessonStatus(state, lesson);
                        const passed = getExerciseStats(state, lesson).passed;
                        return (
                          <li key={lesson.id}>
                            <Link className="lesson-row" to={`/lessons/${lesson.id}`}>
                              <span className="lesson-row-number">
                                {String(lesson.number).padStart(2, '0')}
                              </span>
                              <span className="lesson-row-body">
                                <strong>{lesson.title}</strong>
                                <span className="lesson-row-meta">
                                  {lesson.durationMinutes} min · {lesson.exercises.length} exercises
                                  {passed > 0 && ` · ${passed} passed`}
                                </span>
                              </span>
                              <LessonStatusBadge status={status} />
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="outline-note">Outlined chapter. Lessons are not authored yet.</p>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <nav className="container book-pager" aria-label="Book navigation">
        {previousBook ? (
          <Link className="pager-link" to={`/books/${previousBook.id}`}>
            <span className="pager-direction">Previous book</span>
            <strong>{previousBook.title}</strong>
          </Link>
        ) : (
          <span />
        )}
        {nextBook && (
          <Link className="pager-link pager-next" to={`/books/${nextBook.id}`}>
            <span className="pager-direction">Next book</span>
            <strong>{nextBook.title}</strong>
          </Link>
        )}
      </nav>
    </div>
  );
}
