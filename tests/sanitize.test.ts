import { describe, expect, it } from 'vitest';
import { sanitizeEnv } from '../src/core/sanitize.js';
import { scanSecrets } from '../src/core/secrets.js';

describe('sanitizeEnv', () => {
  it('replaces values and preserves comments, exports, and quote styles', () => {
    const output = sanitizeEnv('# heading\nexport API_KEY="secret value" # inline\nTOKEN=abc');
    expect(output).toBe('# heading\nexport API_KEY="YOUR_API_KEY_HERE" # inline\nTOKEN=YOUR_TOKEN_HERE');
  });
  it('leaves empty assignments empty', () => {
    expect(sanitizeEnv('EMPTY=')).toBe('EMPTY=');
  });
  it('retains values that are already safe placeholders as normalized placeholders', () => {
    expect(sanitizeEnv('KEY=EXAMPLE')).toBe('KEY=YOUR_KEY_HERE');
  });
  it('keeps generated example free of detectable secret patterns', () => {
    const output = sanitizeEnv('OPENAI_API_KEY=sk-abcdefghijklmnopqrstuvwxyz1234567890\nDATABASE_URL=postgres://u:p@host/db');
    expect(scanSecrets(output)).toEqual([]);
  });
});
