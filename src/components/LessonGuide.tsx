import type { Lesson } from '../types';
import { InlineText } from './Blocks';

export function KeyTerms({ lesson }: { lesson: Lesson }) {
  return (
    <section className="lesson-guide-card" aria-labelledby="key-terms-heading">
      <h2 id="key-terms-heading">Words used in this lesson</h2>
      <p className="muted-small">
        Every new term is defined here in plain language. You do not need to memorise them before
        reading; come back when a word feels unclear.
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
      <h2 id="walkthrough-heading">Line by line</h2>
      <p>{lesson.walkthrough.description}</p>
      <ol className="walkthrough-list">
        {lesson.walkthrough.lines.map((line, index) => (
          <li key={index}>
            <pre>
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
      <h2 id="mistakes-heading">Common mistakes and the fix</h2>
      <ul className="mistake-list">
        {lesson.commonMistakes.map((item) => (
          <li key={item.mistake}>
            <strong>What goes wrong: </strong>
            <InlineText text={item.mistake} />
            <span className="mistake-fix">
              <strong>Fix: </strong>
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
      <h2 id="recap-heading">Recap and next steps</h2>
      <h3>You can now explain</h3>
      <ul>
        {lesson.recap.map((item) => (
          <li key={item}>
            <InlineText text={item} />
          </li>
        ))}
      </ul>
      <h3>Next</h3>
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
      <h2 id="references-heading">Where these claims come from</h2>
      <p className="muted-small">
        These are official or primary references. The lesson prose is original and is not copied
        from them.
      </p>
      <ul className="reference-list">
        {lesson.references.map((reference) => (
          <li key={reference.url}>
            <a href={reference.url} target="_blank" rel="noreferrer">
              {reference.title}
            </a>
            {reference.note && <span className="muted-small"> — {reference.note}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
