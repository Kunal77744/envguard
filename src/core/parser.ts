export type QuoteStyle = 'none' | 'single' | 'double' | 'backtick';

export interface EnvEntry {
  key: string;
  value: string;
  rawLine: string;
  lineNumber: number;
  isExported: boolean;
  quoteStyle: QuoteStyle;
  /** Start and end offsets of the value token in rawLine (end is exclusive). */
  valueStart: number;
  valueEnd: number;
}

export interface EnvIssue {
  lineNumber: number;
  rawLine: string;
  reason: string;
  key?: string;
}

export interface ParsedEnv {
  entries: EnvEntry[];
  comments: Array<{ lineNumber: number; rawLine: string }>;
  malformedLines: EnvIssue[];
  duplicates: Array<{ key: string; lineNumbers: number[] }>;
}

const KEY_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/;

/** Parse .env syntax without reading files or depending on a runtime API. */
export function parseEnv(text: string): ParsedEnv {
  const entries: EnvEntry[] = [];
  const comments: ParsedEnv['comments'] = [];
  const malformedLines: EnvIssue[] = [];
  const lineNumbersByKey = new Map<string, number[]>();
  const lines = text.split(/\r\n|\n|\r/);

  lines.forEach((rawLine, index) => {
    const lineNumber = index + 1;
    const trimmed = rawLine.trim();
    if (trimmed === '') return;
    if (trimmed.startsWith('#')) {
      comments.push({ lineNumber, rawLine });
      return;
    }

    let cursor = rawLine.search(/\S/);
    if (cursor < 0) return;
    let isExported = false;
    const exportMatch = /^export\s+/.exec(rawLine.slice(cursor));
    if (exportMatch) {
      isExported = true;
      cursor += exportMatch[0].length;
    }

    const assignment = /^([A-Za-z_][A-Za-z0-9_]*)\s*=/.exec(rawLine.slice(cursor));
    if (!assignment) {
      const possibleKey = /^([^\s=]+)\s*=/.exec(rawLine.slice(cursor))?.[1];
      malformedLines.push({
        lineNumber,
        rawLine,
        reason: possibleKey ? `Invalid environment key "${possibleKey}"` : 'Expected KEY=value assignment',
        ...(possibleKey === undefined ? {} : { key: possibleKey }),
      });
      return;
    }

    const key = assignment[1]!;
    if (!KEY_PATTERN.test(key)) {
      malformedLines.push({ lineNumber, rawLine, reason: `Invalid environment key "${key}"`, key });
      return;
    }
    const valueStart = cursor + assignment[0].length;
    let tokenStart = valueStart;
    while (/\s/.test(rawLine[tokenStart] ?? '') && tokenStart < rawLine.length) tokenStart++;

    let valueEnd = rawLine.length;
    let value = '';
    let quoteStyle: QuoteStyle = 'none';
    const first = rawLine[tokenStart];
    const quoteMap: Record<string, QuoteStyle> = { "'": 'single', '"': 'double', '`': 'backtick' };
    if (first && quoteMap[first]) {
      quoteStyle = quoteMap[first]!;
      const closing = rawLine.indexOf(first, tokenStart + 1);
      if (closing < 0) {
        malformedLines.push({ lineNumber, rawLine, reason: 'Unclosed quoted value', key });
        return;
      }
      const afterQuote = rawLine.slice(closing + 1);
      if (afterQuote.trim() !== '' && !/^\s+#/.test(afterQuote)) {
        malformedLines.push({ lineNumber, rawLine, reason: 'Unexpected text after quoted value', key });
        return;
      }
      value = rawLine.slice(tokenStart + 1, closing);
      valueEnd = closing + 1;
    } else {
      let commentAt = -1;
      for (let i = tokenStart; i < rawLine.length; i++) {
        if (rawLine[i] === '#' && (i === tokenStart || /\s/.test(rawLine[i - 1] ?? ''))) {
          commentAt = i;
          break;
        }
      }
      valueEnd = commentAt < 0 ? rawLine.length : commentAt;
      while (valueEnd > tokenStart && /\s/.test(rawLine[valueEnd - 1] ?? '')) valueEnd--;
      value = rawLine.slice(tokenStart, valueEnd);
    }

    entries.push({ key, value, rawLine, lineNumber, isExported, quoteStyle, valueStart: tokenStart, valueEnd });
    const seen = lineNumbersByKey.get(key) ?? [];
    seen.push(lineNumber);
    lineNumbersByKey.set(key, seen);
  });

  const duplicates = [...lineNumbersByKey.entries()]
    .filter(([, lineNumbers]) => lineNumbers.length > 1)
    .map(([key, lineNumbers]) => ({ key, lineNumbers }));
  return { entries, comments, malformedLines, duplicates };
}
