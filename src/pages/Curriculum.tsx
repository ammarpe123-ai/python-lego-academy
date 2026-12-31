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
import { LEVEL_BAND_LABELS } from '../types';
import { LEVEL_STATUS_LABELS } from '../i18n/labels';
import { faNum, faPercent } from '../i18n/fa';
import { useDocumentTitle } from '../lib/useDocumentTitle';

type Filter = 'all' | BookStatus;

export function Curriculum() {
  useDocumentTitle('برنامهٔ درسی');
  const { state } = useProgress();
  const [filter, setFilter] = useState<Filter>('all');

  const visibleBooks = useMemo(
    () => (filter === 'all' ? books : books.filter((book) => book.status === filter)),
    [filter],
  );

  const authoredCount = books.filter((book) => book.status === 'authored').length;
  const levelProgress = getAllLevelProgress(state);
  const visibleBookIds = new Set(visibleBooks.map((book) => book.id));
  const persianBookLessons = getLessonsForBook('programming-foundations').filter(
    (lesson) => lesson.contentLocale === 'fa',
  ).length;
  const levelTwoLessons = getLessonsForBook('object-oriented-python').length;
  const levelThreeLessons = getLessonsForBook('advanced-python').length;

  return (
    <div className="page">
      <header className="page-header">
        <div className="container">
          <span className="eyebrow">هفت سطح · دوازده کتاب</span>
          <h1>از اولین چاپ تا مهندسی ارشد.</h1>
          <p className="page-lede">
            مسیر از سطح ۰ برای کسی شروع می‌شود که هرگز یک خط کد ننوشته است. هر سطح پیش‌نیاز،
            دروازهٔ تسلط و روش مرور خودش را اعلام می‌کند. برچسب‌ها صادقانه‌اند: سطح‌های ۰ و ۱
            کامل‌اند، سطح ۲ کامل شده و سطح ۳ با نخستین درس آغاز شده است؛ در مجموع {faNum(TOTAL_AUTHORED_LESSONS)} درس
            منتشر شده است.
          </p>
          <dl className="summary-stats summary-stats-four">
            <div>
              <dt>سطح‌ها</dt>
              <dd>{faNum(LEVELS.length)}</dd>
            </div>
            <div>
              <dt>کتاب‌ها</dt>
              <dd>{faNum(books.length)}</dd>
            </div>
            <div>
              <dt>کتاب با درس</dt>
              <dd>{faNum(authoredCount)}</dd>
            </div>
            <div>
              <dt>درس نوشته‌شده</dt>
              <dd>{faNum(TOTAL_AUTHORED_LESSONS)}</dd>
            </div>
          </dl>
          <p className="muted-small">
            متن فارسی کتاب ۱ کامل است ({faNum(persianBookLessons)} درس). محتوای کتاب ۲ فعلاً
            انگلیسی است و در صفحهٔ درس با برچسب «انگلیسی» و جهت خواندن <bdi>LTR</bdi> نمایش داده
            می‌شود. چهار درس سطح ۲ ({faNum(levelTwoLessons)} درس) فارسی و کتاب ۳ را کامل می‌کنند؛ نخستین درس سطح ۳ ({faNum(levelThreeLessons)} درس) نیز فارسی است.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div className="filter-row" role="group" aria-label="صافی وضعیت کتاب‌ها">
            {(['all', 'authored', 'outline'] as Filter[]).map((value) => (
              <button
                key={value}
                type="button"
                className={`filter-button${filter === value ? ' is-active' : ''}`}
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
              >
                {value === 'all' ? 'همهٔ کتاب‌ها' : value === 'authored' ? 'درس دارد' : 'فقط فصل‌بندی'}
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
                <section
                  className="level-block"
                  key={progress.level.id}
                  id={`level-${progress.level.id}`}
                >
                  <header className="level-head">
                    <div className="level-number" aria-hidden="true">
                      {faNum(progress.level.id)}
                    </div>
                    <div className="level-heading">
                      <span className="eyebrow">سطح {faNum(progress.level.id)}</span>
                      <h2>{progress.level.name}</h2>
                      <p>{progress.level.goal}</p>
                      <p className="level-prereqs">
                        {progress.level.prerequisites.length === 0
                          ? 'پیش‌نیاز: ندارد. این نقطهٔ شروع مسیر است.'
                          : `پیش‌نیاز: ${progress.level.prerequisites
                              .map(
                                (id) =>
                                  `سطح ${faNum(id)} (${LEVELS[id]?.name ?? 'نامعلوم'})`,
                              )
                              .join('، ')}.`}
                      </p>
                      <p className="level-gate">
                        <strong>دروازهٔ تسلط:</strong> {progress.level.masteryGate}
                      </p>
                      <p className="level-gate">
                        <strong>اگر گیر کردی:</strong> {progress.level.revision}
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
                            {faNum(progress.masteredLessons)}/{faNum(progress.authoredLessons)} درس
                            مسلط · {faPercent(getLevelExercisePercent(progress))} تمرین
                          </span>
                          <ProgressBar
                            value={percent}
                            label={`تسلط سطح ${faNum(progress.level.id)}`}
                            tone="green"
                          />
                        </>
                      ) : (
                        <span className="muted-small">
                          فصل‌ها فقط طراحی شده‌اند. هنوز درس یا ارزیابی‌ای وجود ندارد.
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
                              {faNum(String(book.number).padStart(2, '0'))}
                            </div>
                            <div className="book-row-body">
                              <div className="book-row-title">
                                <h3>{book.title}</h3>
                                <BookStatusBadge status={book.status} />
                              </div>
                              <p>{book.summary}</p>
                              <div className="book-row-meta">
                                <span>{faNum(book.chapters.length)} فصل</span>
                                <span>{LEVEL_BAND_LABELS[book.level]}</span>
                                <span>{faNum(bookLessons.length)} درس نوشته‌شده</span>
                                <span>{faNum(stats.exercisesTotal)} تمرین</span>
                              </div>
                              {book.status === 'authored' ? (
                                <ProgressBar
                                  value={stats.percent}
                                  label={`تسلط ${book.title}`}
                                  tone="green"
                                />
                              ) : (
                                <p className="outline-note">
                                  فقط فصل‌بندی. هنوز هیچ محتوای درسی برای این کتاب منتشر نشده است.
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
