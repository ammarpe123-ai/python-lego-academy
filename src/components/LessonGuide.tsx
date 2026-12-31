import type { Lesson } from '../types';
import { InlineText } from './Blocks';

type GuideProps = { lesson: Lesson; locale?: 'fa' | 'en' };

function textDirection(locale: 'fa' | 'en') {
  return locale === 'fa' ? 'rtl' : 'ltr';
}

export function KeyTerms({ lesson, locale = 'fa' }: GuideProps) {
  return (
    <section className="lesson-guide-card" aria-labelledby="key-terms-heading">
      <h2 id="key-terms-heading">واژه‌های این درس</h2>
      <p className="muted-small">
        هر واژهٔ تازه اینجا با زبان ساده تعریف شده است. لازم نیست پیش از خواندن آن‌ها را حفظ کنی؛
        هر وقت واژه‌ای مبهم شد به این بخش برگرد.
      </p>
      <dl className="key-terms">
        {lesson.keyTerms.map((term) => (
          <div key={term.term}>
            <dt dir="auto">{term.term}</dt>
            <dd lang={locale} dir={textDirection(locale)}>
              <InlineText text={term.definition} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Walkthrough({ lesson, locale = 'fa' }: GuideProps) {
  return (
    <section className="lesson-guide-card" aria-labelledby="walkthrough-heading">
      <h2 id="walkthrough-heading">خط‌به‌خط</h2>
      <p lang={locale} dir={textDirection(locale)}>
        <InlineText text={lesson.walkthrough.description} />
      </p>
      <ol className="walkthrough-list">
        {lesson.walkthrough.lines.map((line, index) => (
          <li key={index}>
            <pre dir="ltr" lang="en" tabIndex={0}>
              <code>{line.code}</code>
            </pre>
            <p lang={locale} dir={textDirection(locale)}>
              <InlineText text={line.explanation} />
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function CommonMistakes({ lesson, locale = 'fa' }: GuideProps) {
  return (
    <section className="lesson-guide-card" aria-labelledby="mistakes-heading">
      <h2 id="mistakes-heading">اشتباه‌های رایج و راه اصلاح</h2>
      <ul className="mistake-list">
        {lesson.commonMistakes.map((item) => (
          <li key={item.mistake}>
            <strong>چه چیزی خراب می‌شود: </strong>
            <span lang={locale} dir={textDirection(locale)}>
              <InlineText text={item.mistake} />
            </span>
            <span className="mistake-fix">
              <strong>اصلاح: </strong>
              <span lang={locale} dir={textDirection(locale)}>
                <InlineText text={item.fix} />
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function RecapAndNext({ lesson, locale = 'fa' }: GuideProps) {
  return (
    <section className="lesson-guide-card" aria-labelledby="recap-heading">
      <h2 id="recap-heading">جمع‌بندی و گام‌های بعدی</h2>
      <h3>اکنون می‌توانی توضیح بدهی</h3>
      <ul lang={locale} dir={textDirection(locale)}>
        {lesson.recap.map((item) => (
          <li key={item}>
            <InlineText text={item} />
          </li>
        ))}
      </ul>
      <h3>بعدی</h3>
      <ul lang={locale} dir={textDirection(locale)}>
        {lesson.nextSteps.map((item) => (
          <li key={item}>
            <InlineText text={item} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function References({ lesson, locale = 'fa' }: GuideProps) {
  return (
    <section className="lesson-guide-card" aria-labelledby="references-heading">
      <h2 id="references-heading">منبع این ادعاها</h2>
      <p className="muted-small">
        این‌ها منابع رسمی یا اولیه‌اند. متن درس اصل است و از آن‌ها کپی نشده است.
      </p>
      <ul className="reference-list">
        {lesson.references.map((reference) => (
          <li key={reference.url}>
            <a href={reference.url} target="_blank" rel="noreferrer" dir="ltr" lang="en">
              {reference.title}
            </a>
            {reference.note && (
              <span className="muted-small" lang={locale} dir={textDirection(locale)}>
                {' '}
                — {reference.note}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
