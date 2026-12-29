import type { Block } from '../types';

export function InlineText({ text }: { text: string }) {
  const parts = text.split('`');
  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1 ? <code key={index}>{part}</code> : <span key={index}>{part}</span>,
      )}
    </>
  );
}

function CodeBlock({ code, caption }: { code: string; caption?: string }) {
  return (
    <figure className="code-block">
      {caption && <figcaption>{caption}</figcaption>}
      <pre>
        <code>{code}</code>
      </pre>
    </figure>
  );
}

function OutputBlock({ text, caption }: { text: string; caption?: string }) {
  return (
    <figure className="output-block">
      <figcaption>{caption ?? 'Output'}</figcaption>
      <pre>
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
      return <h3>{block.text}</h3>;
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
          <strong>{block.title}</strong>
          <p>
            <InlineText text={block.text} />
          </p>
        </aside>
      );
    case 'table':
      return (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                {block.headers.map((header) => (
                  <th key={header} scope="col">
                    {header}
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
                {index + 1}
              </span>
              <span>
                <strong>{item.title}</strong>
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

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="prose">
      {blocks.map((block, index) => (
        <BlockView block={block} key={index} />
      ))}
    </div>
  );
}
