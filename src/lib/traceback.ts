/**
 * Pyodide traces include its own internal frames. A learner should see the
 * frames from their own code and the final exception, not the loader plumbing.
 */
export function cleanTraceback(message: string): string {
  const syntax = message.match(/^(SyntaxError|IndentationError|TabError):[\s\S]*$/m);
  if (syntax) return syntax[0];

  const lines = message.split('\n');
  if (!lines[0]?.startsWith('Traceback')) return message;

  const frames: string[] = [];
  let index = 1;
  while (index < lines.length) {
    if (!/^ {2}File /.test(lines[index]!)) break;
    const frame: string[] = [lines[index]!];
    index += 1;
    while (
      index < lines.length &&
      !/^ {2}File /.test(lines[index]!) &&
      !/^\w[\w.]*(Error|Exception|Interrupt|Exit):/.test(lines[index]!)
    ) {
      frame.push(lines[index]!);
      index += 1;
    }
    if (frame[0]!.includes('<your code>')) frames.push(...frame);
  }

  const tail = lines
    .slice(index)
    .filter((line) => line.trim() !== '')
    .join('\n');
  if (frames.length === 0) return tail;
  return [lines[0]!, ...frames, tail].filter(Boolean).join('\n');
}
