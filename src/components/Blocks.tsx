import type { Block } from '../types';
import { faNum } from '../i18n/fa';

const LATIN_RUN = /([A-Za-z0-9][\x21-\x7E]*(?:[ \t]+[\x21-\x7E]+)*)/g;

export function BidiText({ text }: { text: string }) {
  return (
    <>
      {text.split(LATIN_RUN).map((part, index) =>
        index % 2 === 1 ? <bdi key={index}>{part}</bdi> : part,
      )}
    </>
  );
}

export function InlineText({ text }: { text: string }) {
  const parts = text.split('`');
  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <code key={index} dir="ltr" lang="en">
            {part}
          </code>
        ) : (
          <BidiText key={index} text={part} />
        ),
      )}
    </>
  );
}

function CodeBlock({ code, caption }: { code: string; caption?: string }) {
  return (
    <figure className="code-block">
      {caption && <figcaption>{caption}</figcaption>}
      <pre dir="ltr" lang="en" tabIndex={0}>
        <code>{code}</code>
      </pre>
    </figure>
  );
}

function OutputBlock({ text, caption }: { text: string; caption?: string }) {
  return (
    <figure className="output-block">
      <figcaption>{caption ?? 'خروجی'}</figcaption>
      <pre dir="ltr" lang="en" tabIndex={0}>
        <code>{text}</code>
      </pre>
    </figure>
  );
}

export function BlockView({ block }: { block: Block }) {
  switch (block.kind) {
    case 'p':
      return (
        <p>
          <InlineText text={block.text} />
        </p>
      );
    case 'h':
      return (
        <h3>
          <InlineText text={block.text} />
        </h3>
      );
    case 'list': {
      const Tag = block.ordered ? 'ol' : 'ul';
      return (
        <Tag>
          {block.items.map((item, index) => (
            <li key={index}>
              <InlineText text={item} />
            </li>
          ))}
        </Tag>
      );
    }
    case 'code':
      return <CodeBlock code={block.code} caption={block.caption} />;
    case 'output':
      return <OutputBlock text={block.text} caption={block.caption} />;
    case 'callout':
      return (
        <aside className={`callout callout-${block.tone}`}>
          <strong>
            <InlineText text={block.title} />
          </strong>
          <p>
            <InlineText text={block.text} />
          </p>
        </aside>
      );
    case 'table':
      return (
        <div className="table-scroll" role="region" aria-label="جدول درس" tabIndex={0}>
          <table>
            <thead>
              <tr>
                {block.headers.map((header) => (
                  <th key={header} scope="col">
                    <InlineText text={header} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex}>
                      <InlineText text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'steps':
      return (
        <ol className="steps">
          {block.items.map((item, index) => (
            <li key={index}>
              <span className="step-number" aria-hidden="true">
                {faNum(index + 1)}
              </span>
              <span>
                <strong>
                  <InlineText text={item.title} />
                </strong>
                <span className="step-text">
                  <InlineText text={item.text} />
                </span>
              </span>
            </li>
          ))}
        </ol>
      );
    default:
      return null;
  }
}

export function Blocks({ blocks, locale = 'fa' }: { blocks: Block[]; locale?: 'fa' | 'en' }) {
  return (
    <div className={`prose prose-${locale}`} lang={locale} dir={locale === 'en' ? 'ltr' : 'rtl'}>
      {blocks.map((block, index) => (
        <BlockView block={block} key={index} />
      ))}
    </div>
  );
}
