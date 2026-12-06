import { parseEnv } from './parser.js';

/** Keep keys, formatting, and comments while replacing every non-empty value. */
export function sanitizeEnv(envText: string): string {
  const parsed = parseEnv(envText);
  const byLine = new Map(parsed.entries.map((entry) => [entry.lineNumber, entry]));
  const lines = envText.split(/\r\n|\n|\r/);
  return lines.map((line, index) => {
    const entry = byLine.get(index + 1);
    if (!entry || entry.value.trim() === '') return line;
    const placeholder = `YOUR_${entry.key.toUpperCase()}_HERE`;
    const left = line.slice(0, entry.valueStart);
    const right = line.slice(entry.valueEnd);
    const replacement = entry.quoteStyle === 'none' ? placeholder : `${line[entry.valueStart]}${placeholder}${line[entry.valueEnd - 1]}`;
    return `${left}${replacement}${right}`;
  }).join('\n');
}
