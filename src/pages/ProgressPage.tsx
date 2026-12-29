import { Link } from 'react-router-dom';
import { books } from '../data/curriculum';
import { getLessonsForBook, lessons } from '../data/lessons';
import { getAchievements, getBookStats, getOverallStats, getSkillStats } from '../lib/analytics';
import { findNextLesson, getExerciseStats, getLessonStatus } from '../lib/progress';
import { useProgress } from '../lib/ProgressProvider';
import { ProgressBar } from '../components/ProgressBar';
import { LessonStatusBadge } from '../components/StatusBadge';

export function ProgressPage() {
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

  function handleResetAll() {
    if (!window.confirm('Delete all saved progress in this browser? This cannot be undone.')) return;
    resetAll();
  }

  return (
    <div className="page">
      <header className="page-header">
        <div className="container">
          <span className="eyebrow">Progress and skills</span>
          <h1>Evidence, not a completion badge.</h1>
          <p className="page-lede">
            Reading is tracked separately from practice and mastery. A lesson becomes mastered only
            when every exercise has passed. Opening a lesson changes nothing except its last-opened
            timestamp.
          </p>
          <dl className="summary-stats summary-stats-four">
            <div>
              <dt>Lessons mastered</dt>
              <dd>
                {overall.lessonsMastered}
                <span className="stat-denominator">/{overall.lessonsTotal}</span>
              </dd>
            </div>
            <div>
              <dt>Reading complete</dt>
              <dd>
                {overall.lessonsReadingComplete}
                <span className="stat-denominator">/{overall.lessonsTotal}</span>
              </dd>
            </div>
            <div>
              <dt>Exercises passed</dt>
              <dd>
                {overall.exercisesPassed}
                <span className="stat-denominator">/{overall.exercisesTotal}</span>
              </dd>
            </div>
            <div>
              <dt>Storage</dt>
              <dd className="storage-value">{storageMode === 'persistent' ? 'Local' : 'Tab only'}</dd>
            </div>
          </dl>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div className="section-heading split-heading">
            <div>
              <h2>Skill map</h2>
              <p>
                Skills are earned through authored lessons. A skill is complete when every lesson
                that teaches it has been mastered.
              </p>
            </div>
            {nextLesson && (
              <Link className="button button-primary" to={`/lessons/${nextLesson.id}`}>
                Continue: {nextLesson.title}
              </Link>
            )}
          </div>

          <div className="skill-grid">
            {skillStats.map((skill) => (
              <article className="skill-card" key={skill.skill}>
                <div className="skill-card-top">
                  <h3>{skill.skill}</h3>
                  <span className="skill-count">
                    {skill.masteredLessons}/{skill.lessons} lessons
                  </span>
                </div>
                <ProgressBar
                  value={skill.percent}
                  label={`${skill.skill} mastery`}
                  tone={skill.percent === 100 ? 'green' : 'blue'}
                />
                <p className="muted-small">
                  {skill.exercisesPassed} of {skill.exercisesTotal} exercises passed
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <h2 className="section-title">Book progress</h2>
          <div className="book-progress-list">
            {authoredBooks.map((book) => {
              const bookLessons = getLessonsForBook(book.id);
              const stats = getBookStats(book, bookLessons, state);
              return (
                <article className="book-progress-row" key={book.id}>
                  <div className="book-progress-heading">
                    <span className="book-number">Book {String(book.number).padStart(2, '0')}</span>
                    <h3>
                      <Link to={`/books/${book.id}`}>{book.title}</Link>
                    </h3>
                    <span className="muted-small">
                      {stats.masteredLessons}/{stats.authoredLessons} mastered ·{' '}
                      {stats.exercisesPassed}/{stats.exercisesTotal} exercises
                    </span>
                  </div>
                  <ProgressBar value={stats.percent} label={`${book.title} progress`} tone="green" />
                  <ul className="mini-lesson-list">
                    {bookLessons.map((lesson) => {
                      const lessonStatus = getLessonStatus(state, lesson);
                      const lessonStats = getExerciseStats(state, lesson);
                      return (
                        <li key={lesson.id}>
                          <Link to={`/lessons/${lesson.id}`}>{lesson.title}</Link>
                          <span className="mini-lesson-status">
                            {lessonStatus === 'mastered'
                              ? 'Mastered'
                              : `${lessonStats.passed}/${lessonStats.total} passed`}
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
            <h2>Achievements</h2>
            <p>
              Achievements are computed from your local progress. They are not a substitute for
              mastery, and they never unlock from opening a page.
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
                    {achievement.earned ? 'Earned' : 'Locked'}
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
                  label={`${achievement.title} progress`}
                  tone={achievement.earned ? 'green' : 'yellow'}
                />
                <span className="muted-small">
                  {achievement.current} / {achievement.target}
                </span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container danger-zone">
          <div>
            <h2>Local data</h2>
            <p>
              {storageMode === 'persistent'
                ? "Progress lives in this browser's localStorage. Clearing site data removes it. There is no account and no server copy, so it cannot be recovered."
                : 'Browser storage is unavailable, so progress is kept only in this tab and disappears when the tab closes. There is no account and no server copy.'}
            </p>
          </div>
          <button type="button" className="button button-danger" onClick={handleResetAll}>
            Reset all progress
          </button>
        </div>
      </section>
    </div>
  );
}
