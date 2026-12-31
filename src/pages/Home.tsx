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
import { BidiText } from '../components/Blocks';
import { useDocumentTitle } from '../lib/useDocumentTitle';
import { faMinutes, faNum } from '../i18n/fa';

export function Home() {
  useDocumentTitle();
  const { state } = useProgress();
  const overall = getOverallStats(lessons, state);
  const nextLesson = findNextLesson(lessons, state);
  const nextProgress = nextLesson ? getLessonProgress(state, nextLesson.id) : undefined;
  const nextBook = nextLesson ? getBook(nextLesson.bookId) : undefined;
  const persianLessons = lessons.filter((lesson) => lesson.contentLocale === 'fa').length;

  return (
    <div className="page home-page">
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">هفت سطح · ۱۲ کتاب · همه‌چیز در مرورگر تو</span>
            <h1>
              مهارت واقعی پایتون را بساز،
              <span className="accent"> آجر به آجر.</span>
            </h1>
            <p className="hero-lede">
              <BidiText text="پایتون بریکس یک مسیر یادگیری ساختاریافته با درس‌های گام‌به‌گام، تمرین نمره‌دار و اجرای واقعی پایتون است. بدون حساب کاربری، بدون بک‌اند و بدون این‌که صرفاً با رد کردن متن، القای یادگیری شود." />
            </p>
            <div className="hero-actions">
              <Link
                className="button button-primary button-large"
                to={nextLesson ? `/lessons/${nextLesson.id}` : '/curriculum'}
              >
                {nextLesson && (nextProgress?.lastOpenedAt || nextProgress?.stages.length)
                  ? 'ادامهٔ یادگیری'
                  : nextLesson
                    ? `شروع از سطح ${faNum(nextBook?.levelId ?? 0)}`
                    : 'شروع از سطح ۰'}
              </Link>
              <Link className="button button-secondary button-large" to="/lab">
                باز کردن آزمایشگاه پایتون
              </Link>
            </div>
            <dl className="hero-stats">
              <div>
                <dt>کتاب در نقشهٔ راه</dt>
                <dd>{faNum(books.length)}</dd>
              </div>
              <div>
                <dt>درس نوشته‌شده</dt>
                <dd>{faNum(TOTAL_AUTHORED_LESSONS)}</dd>
              </div>
              <div>
                <dt>تمرین نمره‌دار</dt>
                <dd>{faNum(TOTAL_EXERCISES)}</dd>
              </div>
              <div>
                <dt>درس مسلط‌شده</dt>
                <dd>
                  {faNum(overall.lessonsMastered)}
                  <span className="stat-denominator">/{faNum(overall.lessonsTotal)}</span>
                </dd>
              </div>
            </dl>
            <p className="muted-small">
              {faNum(persianLessons)} درس از {faNum(TOTAL_AUTHORED_LESSONS)} درس با متن کامل فارسی
              منتشر شده است. زبان محتوای هر درس در فهرست و صفحهٔ درس صریح نشان داده می‌شود.
            </p>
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
              <pre dir="ltr" lang="en">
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
            <span className="eyebrow">چرخهٔ یادگیری</span>
            <h2>خواندن، تسلط نیست. چرخه، تسلط می‌سازد.</h2>
            <p>
              هر درس از همان چهار مرحله پیروی می‌کند. یک مدل ذهنی می‌خوانی، کد واقعی را تحلیل
              می‌کنی، چیزی می‌نویسی که اجرا می‌شود، و بعد با تمرین نمره‌دار آن را ثابت می‌کنی.
            </p>
          </div>
          <ol className="loop-grid">
            {STAGES.map((stage, index) => (
              <li className="loop-card" key={stage}>
                <span className="loop-number">{faNum(index + 1)}</span>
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
              <span className="eyebrow">برنامهٔ درسی</span>
              <h2>دوازده کتاب در هفت سطح، با برچسب صادقانه.</h2>
              <p>
                سطح ۰ از صفر شروع می‌شود و سطح ۱ هستهٔ پایتون را می‌سازد. سطح ۲ کامل شده و سطح ۳ با پنج درس مولدها، دکوراتورها، مدیران زمینه، تایپ/پروتکل و هم‌زمانی/async
                آغاز شده است؛ سطح‌های ۴ تا ۶ فصل‌بندی واقعی و دروازهٔ تسلط اعلام‌شده دارند،
                اما هنوز درس نوشته‌شده ندارند. در این نسخه، کتاب ۱ متن کامل فارسی دارد،
                محتوای کتاب ۲ فعلاً به انگلیسی ارائه می‌شود؛ چهار درس سطح ۲ و پنج درس سطح ۳ فارسی‌اند.
              </p>
            </div>
            <Link className="button button-ghost" to="/curriculum">
              دیدن نقشهٔ کامل
            </Link>
          </div>
          <div className="book-grid book-grid-home">
            {books.slice(0, 4).map((book) => (
              <Link className="book-card" to={`/books/${book.id}`} key={book.id}>
                <div className="book-card-top">
                  <span className="book-number">کتاب {faNum(String(book.number).padStart(2, '0'))}</span>
                  <BookStatusBadge status={book.status} />
                </div>
                <h3>{book.title}</h3>
                <p>{book.tagline}</p>
                <span className="book-meta">
                  سطح {faNum(book.levelId)} · {getLevel(book.levelId).name} ·{' '}
                  {faNum(book.chapters.length)} فصل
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
            <h3>یک محیط اجرای واقعی پایتون</h3>
            <p>
              <BidiText text="کد در یک Web Worker با Pyodide اجرا می‌شود؛ پایتونی که به WebAssembly کامپایل شده است. تمرین‌های کدنویسی با اجرای تست‌های واقعی بررسی می‌شوند؛ تمرین‌های مفهومی هم بازخورد توضیحی دارند." />
            </p>
            <Link to="/lab">آزمایشگاه را امتحان کن</Link>
          </article>
          <article className="feature-card">
            <span className="feature-icon" aria-hidden="true">
              ◆
            </span>
            <h3>پیشرفتی که راست می‌گوید</h3>
            <p>
              خواندن، تمرین و تسلط سه حالت جدا هستند. باز کردن درس هرگز تسلط نمی‌سازد و تسلط فقط با
              پاس شدن همهٔ تمرین‌ها به دست می‌آید.
            </p>
            <Link to="/progress">مدل پیشرفت را ببین</Link>
          </article>
          <article className="feature-card">
            <span className="feature-icon" aria-hidden="true">
              ⌂
            </span>
            <h3>به‌طور پیش‌فرض محلی</h3>
            <p>
              پیشرفت در مرورگر تو ذخیره می‌شود. حساب، تحلیل و سروری وجود ندارد. اگر ذخیره‌سازی
              مسدود باشد، برنامه صریح می‌گوید و به کار ادامه می‌دهد.
            </p>
            <Link to="/about">محدودیت‌ها را بخوان</Link>
          </article>
        </div>
      </section>

      <section className="section">
        <div className="container continue-panel">
          <div>
            <span className="eyebrow">آجر بعدی تو</span>
            {nextLesson ? (
              <>
                <h2
                  lang={nextLesson.contentLocale ?? 'en'}
                  dir={nextLesson.contentLocale === 'fa' ? 'rtl' : 'ltr'}
                >
                  {nextLesson.title}
                </h2>
                <p>
                  {nextBook ? `کتاب ${faNum(nextBook.number)}` : 'درس'} ·{' '}
                  {faMinutes(nextLesson.durationMinutes)} · سطح {faNum(nextBook?.levelId ?? 0)}
                </p>
                <ProgressBar
                  value={getExerciseStats(state, nextLesson).percent}
                  label={`پیشرفت تمرین‌های ${nextLesson.title}`}
                  tone="yellow"
                />
              </>
            ) : (
              <h2>همهٔ درس‌های نوشته‌شده را مسلط شده‌ای. عالی است.</h2>
            )}
          </div>
          {nextLesson && (
            <Link className="button button-primary button-large" to={`/lessons/${nextLesson.id}`}>
              باز کردن درس
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
