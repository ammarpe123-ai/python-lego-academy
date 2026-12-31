import { Link, useParams } from 'react-router-dom';
import { books, getBook } from '../data/curriculum';
import { getLevel } from '../data/levels';
import { getLesson, getLessonsForBook } from '../data/lessons';
import { getBookStats } from '../lib/analytics';
import { getExerciseStats, getLessonStatus } from '../lib/progress';
import { useProgress } from '../lib/ProgressProvider';
import { BookStatusBadge, LessonStatusBadge } from '../components/StatusBadge';
import { ProgressBar } from '../components/ProgressBar';
import { LEVEL_BAND_LABELS } from '../types';
import { faMinutes, faNum } from '../i18n/fa';
import { skillLabel } from '../i18n/labels';
import { NotFound } from './NotFound';
import { useDocumentTitle } from '../lib/useDocumentTitle';

export function BookPage() {
  const { bookId } = useParams<{ bookId: string }>();
  const { state } = useProgress();
  const book = bookId ? getBook(bookId) : undefined;
  useDocumentTitle(book ? book.title : 'صفحه پیدا نشد');

  if (!book) return <NotFound />;

  const bookLessons = getLessonsForBook(book.id);
  const stats = getBookStats(book, bookLessons, state);
  const level = getLevel(book.levelId);
  const bookIndex = books.findIndex((candidate) => candidate.id === book.id);
  const previousBook = bookIndex > 0 ? books[bookIndex - 1] : undefined;
  const nextBook = bookIndex >= 0 && bookIndex < books.length - 1 ? books[bookIndex + 1] : undefined;
  const persianLessons = bookLessons.filter((lesson) => lesson.contentLocale === 'fa').length;
  const outlineChapters = book.chapters.filter((chapter) => chapter.lessonIds.length === 0).length;

  return (
    <div className="page">
      <header className="page-header book-header">
        <div className="container">
          <nav className="breadcrumb" aria-label="مسیر صفحه">
            <Link to="/curriculum">برنامهٔ درسی</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">کتاب {faNum(book.number)}</span>
          </nav>
          <div className="book-header-top">
            <span className="eyebrow">
              سطح {faNum(level.id)} · {level.name} · کتاب{' '}
              {faNum(String(book.number).padStart(2, '0'))} · {LEVEL_BAND_LABELS[book.level]}
            </span>
            <BookStatusBadge status={book.status} />
          </div>
          <h1>{book.title}</h1>
          <p className="book-tagline">{book.tagline}</p>
          <p className="page-lede">{book.summary}</p>
          <div className="callout callout-info">
            <strong>دروازهٔ تسلط سطح {faNum(level.id)}</strong>
            <p>
              {level.masteryGate} {level.revision}
            </p>
          </div>

          <ul className="tag-list" aria-label="مهارت‌های این کتاب">
            {book.skills.map((skill) => (
              <li key={skill} className="tag" dir="auto">
                {skillLabel(skill)}
              </li>
            ))}
          </ul>

          {book.status === 'authored' ? (
            <div className="book-progress-panel">
              <div>
                <strong>
                  {faNum(stats.masteredLessons)} از {faNum(stats.authoredLessons)} درس نوشته‌شده
                  مسلط شده است
                </strong>
                <span>
                  {faNum(stats.exercisesPassed)} از {faNum(stats.exercisesTotal)} تمرین پاس شده است
                </span>
                <span className="muted-small">
                  زبان محتوای {faNum(persianLessons)} درس فارسی و{' '}
                  {faNum(bookLessons.length - persianLessons)} درس انگلیسی است.
                </span>
                {outlineChapters > 0 && (
                  <span className="muted-small">
                    {faNum(outlineChapters)} فصل این کتاب هنوز درس نوشته‌شده ندارد؛ درصد تسلط فقط
                    درس‌های موجود را می‌سنجد.
                  </span>
                )}
              </div>
              <ProgressBar value={stats.percent} label={`تسلط ${book.title}`} tone="green" />
            </div>
          ) : (
            <div className="callout callout-info">
              <strong>این کتاب فقط فصل‌بندی است، نه محتوای نوشته‌شده.</strong>
              <p>
                ساختار فصل‌ها منتشر شده تا مسیر مورد نظر را ببینی. در نسخهٔ فعلی هیچ درس یا تمرینی
                برای این کتاب وجود ندارد.
              </p>
            </div>
          )}
        </div>
      </header>

      <section className="section">
        <div className="container">
          <h2 className="section-title">فصل‌ها</h2>
          <ol className="chapter-list">
            {book.chapters.map((chapter) => {
              const chapterLessons = chapter.lessonIds
                .map((lessonId) => getLesson(lessonId))
                .filter((lesson) => lesson !== undefined);
              return (
                <li className="chapter-card" key={chapter.id}>
                  <div className="chapter-heading">
                    <span className="chapter-number">فصل {faNum(chapter.number)}</span>
                    <h3>{chapter.title}</h3>
                    <p>{chapter.summary}</p>
                  </div>
                  {chapterLessons.length > 0 ? (
                    <ul className="lesson-list">
                      {chapterLessons.map((lesson) => {
                        const status = getLessonStatus(state, lesson);
                        const passed = getExerciseStats(state, lesson).passed;
                        const persian = lesson.contentLocale === 'fa';
                        return (
                          <li key={lesson.id}>
                            <Link className="lesson-row" to={`/lessons/${lesson.id}`}>
                              <span className="lesson-row-number">
                                {faNum(String(lesson.number).padStart(2, '0'))}
                              </span>
                              <span className="lesson-row-body">
                                <strong dir="auto">{lesson.title}</strong>
                                <span className="lesson-row-meta">
                                  {faMinutes(lesson.durationMinutes)} ·{' '}
                                  {faNum(lesson.exercises.length)} تمرین
                                  {passed > 0 && ` · ${faNum(passed)} پاس‌شده`} ·{' '}
                                  {persian ? 'محتوای فارسی' : 'محتوای انگلیسی'}
                                </span>
                              </span>
                              <LessonStatusBadge status={status} />
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="outline-note">فصل طراحی‌شده. درس‌ها هنوز نوشته نشده‌اند.</p>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <nav className="container book-pager" aria-label="ناوبری کتاب‌ها">
        {previousBook ? (
          <Link className="pager-link" to={`/books/${previousBook.id}`}>
            <span className="pager-direction">کتاب قبلی</span>
            <strong>{previousBook.title}</strong>
          </Link>
        ) : (
          <span />
        )}
        {nextBook && (
          <Link className="pager-link pager-next" to={`/books/${nextBook.id}`}>
            <span className="pager-direction">کتاب بعدی</span>
            <strong>{nextBook.title}</strong>
          </Link>
        )}
      </nav>
    </div>
  );
}
