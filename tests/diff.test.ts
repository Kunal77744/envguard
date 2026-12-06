import { describe, expect, it } from 'vitest';
import { diffEnv } from '../src/core/diff.js';

describe('diffEnv', () => {
  it('finds undocumented env keys and missing example keys', () => {
    expect(diffEnv('A=1\nC=3', 'A=example\nB=example')).toMatchObject({ missingKeys: ['B'], extraKeys: ['C'] });
  });
  it('reports empty values', () => {
    expect(diffEnv('A=\nB=ok', 'A=x\nB=x').emptyValues).toEqual([{ key: 'A', lineNumber: 1 }]);
  });
  it('is clean for matching keys with values', () => {
    expect(diffEnv('A=1\nB=2', 'A=x\nB=y')).toMatchObject({ missingKeys: [], extraKeys: [], emptyValues: [], duplicates: [], malformedLines: [], exampleDuplicates: [], exampleMalformedLines: [] });
  });
  it('keeps missing and extra directions explicit', () => {
    const result = diffEnv('LOCAL=1', 'REQUIRED=example');
    expect(result.missingKeys).toEqual(['REQUIRED']);
    expect(result.extraKeys).toEqual(['LOCAL']);
  });
});
