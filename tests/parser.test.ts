import { describe, expect, it } from 'vitest';
import { parseEnv } from '../src/core/parser.js';

describe('parseEnv', () => {
  it('parses assignments and line metadata', () => {
    const result = parseEnv('A=one\nB=two');
    expect(result.entries.map(({ key, value, lineNumber }) => [key, value, lineNumber])).toEqual([['A', 'one', 1], ['B', 'two', 2]]);
  });
  it('parses export and preserves quote style', () => {
    const result = parseEnv("export A='hello world'\nB=\"quoted\"\nC=`ticks`");
    expect(result.entries.map(({ isExported, quoteStyle, value }) => [isExported, quoteStyle, value])).toEqual([[true, 'single', 'hello world'], [false, 'double', 'quoted'], [false, 'backtick', 'ticks']]);
  });
  it('preserves comment lines and inline comments', () => {
    const result = parseEnv('# heading\nA=value # note\nB="value # included"');
    expect(result.comments[0]?.rawLine).toBe('# heading');
    expect(result.entries.map(({ value }) => value)).toEqual(['value', 'value # included']);
  });
  it('detects duplicate keys with line numbers', () => {
    expect(parseEnv('A=1\nA=2').duplicates).toEqual([{ key: 'A', lineNumbers: [1, 2] }]);
  });
  it('flags malformed lines and unclosed quotes', () => {
    const result = parseEnv('not an assignment\nBAD-KEY=x\nA="open');
    expect(result.malformedLines).toHaveLength(3);
    expect(result.malformedLines.map(({ lineNumber }) => lineNumber)).toEqual([1, 2, 3]);
  });
  it('allows blank values and blank lines', () => {
    const result = parseEnv('\nEMPTY=\n');
    expect(result.entries).toHaveLength(1);
    expect(result.entries[0]?.value).toBe('');
  });
});
