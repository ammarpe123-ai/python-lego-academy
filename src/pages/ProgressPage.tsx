import { Link } from 'react-router-dom';
import { books } from '../data/curriculum';
import { getLessonsForBook, lessons } from '../data/lessons';
import { getAchievements, getBookStats, getOverallStats, getSkillStats } from '../lib/analytics';
import { findNextLesson, getExerciseStats, getLessonStatus } from '../lib/progress';
import { useProgress } from '../lib/ProgressProvider';
import { ProgressBar } from '../components/ProgressBar';
import { LessonStatusBadge } from '../components/StatusBadge';
import { skillLabel } from '../i18n/labels';
import { BidiText } from '../components/Blocks';
import { useDocumentTitle } from '../lib/useDocumentTitle';
import { faNum } from '../i18n/fa';

export function ProgressPage() {
  useDocumentTitle('پیشرفت و مهارت‌ها');
  const { state, resetAll, storageMode } = useProgress();
  const overall = getOverallStats(lessons, state);
  const skillStats = getSkillStats(lessons, state);
  const nextLesson = findNextLesson(lessons, state);

  const achievements = getAchievements(state, {
    lessons,
    foundationsLessons: getLessonsForBook('programming-foundations'),
    coreLessons: getLessonsForBook('python-core'),
  });

  const authoredBooks = books.filter((book) => book.status === 'authored');
  const partialBooks = authoredBooks.filter((book) =>
    book.chapters.some((chapter) => chapter.lessonIds.length === 0),
  );

  function handleResetAll() {
    if (!window.confirm('همهٔ پیشرفت ذخیره‌شده در این مرورگر پاک شود؟ این کار برگشت‌پذیر نیست.'))
      return;
    resetAll();
  }

  return (
    <div className="page">
      <header className="page-header">
        <div className="container">
          <span className="eyebrow">پیشرفت و مهارت‌ها</span>
          <h1>شواهد، نه نشان تکمیل.</h1>
          <p className="page-lede">
            <BidiText text="خواندن جدا از تمرین و تسلط ثبت می‌شود. یک درس فقط زمانی مسلط می‌شود که همهٔ تمرین‌ها پاس شوند. باز کردن درس هیچ چیزی جز زمان آخرین باز شدن را تغییر نمی‌دهد." />
          </p>
          <dl className="summary-stats summary-stats-four">
            <div>
              <dt>درس مسلط‌شده</dt>
              <dd>
                {faNum(overall.lessonsMastered)}
                <span className="stat-denominator">/{faNum(overall.lessonsTotal)}</span>
              </dd>
            </div>
            <div>
              <dt>خواندن کامل</dt>
              <dd>
                {faNum(overall.lessonsReadingComplete)}
                <span className="stat-denominator">/{faNum(overall.lessonsTotal)}</span>
              </dd>
            </div>
            <div>
              <dt>تمرین پاس‌شده</dt>
              <dd>
                {faNum(overall.exercisesPassed)}
                <span className="stat-denominator">/{faNum(overall.exercisesTotal)}</span>
              </dd>
            </div>
            <div>
              <dt>ذخیره‌سازی</dt>
              <dd className="storage-value">
                {storageMode === 'persistent' ? 'محلی' : 'فقط این زبانه'}
              </dd>
            </div>
          </dl>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div className="section-heading split-heading">
            <div>
              <h2>نقشهٔ مهارت‌ها</h2>
              <p>
                مهارت‌ها از درس‌های نوشته‌شده به دست می‌آیند. یک مهارت زمانی کامل است که همهٔ
                درس‌هایی که آن را آموزش می‌دهند مسلط شده باشند.
              </p>
            </div>
            {nextLesson && (
              <Link className="button button-primary" to={`/lessons/${nextLesson.id}`}>
                ادامه: <bdi>{nextLesson.title}</bdi>
              </Link>
            )}
          </div>

          <div className="skill-grid">
            {skillStats.map((skill) => (
              <article className="skill-card" key={skill.skill}>
                <div className="skill-card-top">
                  <h3 dir="auto">{skillLabel(skill.skill)}</h3>
                  <span className="skill-count">
                    {faNum(skill.masteredLessons)}/{faNum(skill.lessons)} درس
                  </span>
                </div>
                <ProgressBar
                  value={skill.percent}
                  label={`تسلط ${skillLabel(skill.skill)}`}
                  tone={skill.percent === 100 ? 'green' : 'blue'}
                />
                <p className="muted-small">
                  {faNum(skill.exercisesPassed)} از {faNum(skill.exercisesTotal)} تمرین پاس شده
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <h2 className="section-title">پیشرفت کتاب</h2>
          {partialBooks.length > 0 && (
            <p className="muted-small">
              درصد این کتاب‌ها فقط درس‌های نوشته‌شده را می‌سنجد؛{' '}
              {partialBooks.map((book) => book.title).join('، ')} هنوز فصل‌های بدون درس دارند.
            </p>
          )}
          <div className="book-progress-list">
            {authoredBooks.map((book) => {
              const bookLessons = getLessonsForBook(book.id);
              const stats = getBookStats(book, bookLessons, state);
              return (
                <article className="book-progress-row" key={book.id}>
                  <div className="book-progress-heading">
                    <span className="book-number">
                      کتاب {faNum(String(book.number).padStart(2, '0'))}
                    </span>
                    <h3>
                      <Link to={`/books/${book.id}`}>{book.title}</Link>
                    </h3>
                    <span className="muted-small">
                      {faNum(stats.masteredLessons)}/{faNum(stats.authoredLessons)} مسلط ·{' '}
                      {faNum(stats.exercisesPassed)}/{faNum(stats.exercisesTotal)} تمرین
                    </span>
                  </div>
                  <ProgressBar value={stats.percent} label={`پیشرفت ${book.title}`} tone="green" />
                  <ul className="mini-lesson-list">
                    {bookLessons.map((lesson) => {
                      const lessonStatus = getLessonStatus(state, lesson);
                      const lessonStats = getExerciseStats(state, lesson);
                      return (
                        <li key={lesson.id}>
                          <Link to={`/lessons/${lesson.id}`} dir="auto">
                            {lesson.title}
                          </Link>
                          <span className="mini-lesson-status">
                            {lessonStatus === 'mastered'
                              ? 'مسلط'
                              : `${faNum(lessonStats.passed)}/${faNum(lessonStats.total)} پاس‌شده`}
                          </span>
                          <LessonStatusBadge status={lessonStatus} />
                        </li>
                      );
                    })}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-heading">
            <h2>دستاوردها</h2>
            <p>
              دستاوردها از پیشرفت محلی تو محاسبه می‌شوند. جایگزین تسلط نیستند و هرگز با باز کردن یک
              صفحه باز نمی‌شوند.
            </p>
          </div>
          <div className="achievement-grid">
            {achievements.map((achievement) => (
              <article
                className={`achievement-card${achievement.earned ? ' is-earned' : ''}`}
                key={achievement.id}
              >
                <div className="achievement-top">
                  <span className="achievement-mark" aria-hidden="true">
                    {achievement.earned ? '★' : '☆'}
                  </span>
                  <span className={`badge ${achievement.earned ? 'badge-green' : 'badge-neutral'}`}>
                    {achievement.earned ? 'کسب‌شده' : 'قفل'}
                  </span>
                </div>
                <h3>{achievement.title}</h3>
                <p>{achievement.description}</p>
                <ProgressBar
                  value={
                    achievement.target === 0
                      ? 0
                      : (achievement.current / achievement.target) * 100
                  }
                  label={`پیشرفت ${achievement.title}`}
                  tone={achievement.earned ? 'green' : 'yellow'}
                />
                <span className="muted-small">
                  {faNum(achievement.current)} / {faNum(achievement.target)}
                </span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container danger-zone">
          <div>
            <h2>دادهٔ محلی</h2>
            <p>
              {storageMode === 'persistent' ? (
                <>
                  پیشرفت در <bdi>localStorage</bdi> همین مرورگر زندگی می‌کند. پاک کردن دادهٔ سایت
                  آن را حذف می‌کند. حساب کاربری و نسخهٔ سروری وجود ندارد؛ بنابراین بازیابی ممکن
                  نیست.
                </>
              ) : (
                'ذخیره‌سازی پایدار در این مرورگر ممکن نیست، بنابراین پیشرفت فقط در این زبانه نگه داشته می‌شود و با بستن زبانه از بین می‌رود. حساب کاربری و نسخهٔ سروری وجود ندارد.'
              )}
            </p>
          </div>
          <button type="button" className="button button-danger" onClick={handleResetAll}>
            پاک کردن همهٔ پیشرفت
          </button>
        </div>
      </section>
    </div>
  );
}
