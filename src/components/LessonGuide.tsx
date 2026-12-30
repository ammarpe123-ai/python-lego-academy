import type { Lesson } from '../types';
import { InlineText } from './Blocks';

export function KeyTerms({ lesson }: { lesson: Lesson }) {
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
            <dt>{term.term}</dt>
            <dd>
              <InlineText text={term.definition} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Walkthrough({ lesson }: { lesson: Lesson }) {
  return (
    <section className="lesson-guide-card" aria-labelledby="walkthrough-heading">
      <h2 id="walkthrough-heading">خط‌به‌خط</h2>
      <p>{lesson.walkthrough.description}</p>
      <ol className="walkthrough-list">
        {lesson.walkthrough.lines.map((line, index) => (
          <li key={index}>
            <pre dir="ltr" lang="en">
              <code>{line.code}</code>
            </pre>
            <p>
              <InlineText text={line.explanation} />
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function CommonMistakes({ lesson }: { lesson: Lesson }) {
  return (
    <section className="lesson-guide-card" aria-labelledby="mistakes-heading">
      <h2 id="mistakes-heading">اشتباه‌های رایج و راه اصلاح</h2>
      <ul className="mistake-list">
        {lesson.commonMistakes.map((item) => (
          <li key={item.mistake}>
            <strong>چه چیزی خراب می‌شود: </strong>
            <InlineText text={item.mistake} />
            <span className="mistake-fix">
              <strong>اصلاح: </strong>
              <InlineText text={item.fix} />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function RecapAndNext({ lesson }: { lesson: Lesson }) {
  return (
    <section className="lesson-guide-card" aria-labelledby="recap-heading">
      <h2 id="recap-heading">جمع‌بندی و گام‌های بعدی</h2>
      <h3>اکنون می‌توانی توضیح بدهی</h3>
      <ul>
        {lesson.recap.map((item) => (
          <li key={item}>
            <InlineText text={item} />
          </li>
        ))}
      </ul>
      <h3>بعدی</h3>
      <ul>
        {lesson.nextSteps.map((item) => (
          <li key={item}>
            <InlineText text={item} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function References({ lesson }: { lesson: Lesson }) {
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
            {reference.note && <span className="muted-small"> — {reference.note}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
