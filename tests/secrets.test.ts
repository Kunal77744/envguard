import { describe, expect, it } from 'vitest';
import { scanSecrets, scanValue } from '../src/core/secrets.js';

describe('secret rules', () => {
  it.each([
    ['openai sk token', 'sk-abcdefghijklmnopqrstuvwxyz1234567890', 'openai'],
    ['openai project token', 'sk-proj-abcdefghijklmnopqrstuvwxyz1234567890', 'openai'],
    ['github classic token', `ghp_${'a'.repeat(36)}`, 'github'],
    ['github fine-grained token', `github_pat_${'a'.repeat(30)}`, 'github'],
    ['aws key', 'AKIA1234567890ABCD12', 'aws'],
    ['second aws key', 'AKIAABCDEFGHIJKLMNOP', 'aws'],
    ['stripe secret key', `sk_live_${'a'.repeat(24)}`, 'stripe'],
    ['stripe restricted key', `rk_live_${'b'.repeat(24)}`, 'stripe'],
    ['private key block', '-----BEGIN PRIVATE KEY-----\nsynthetic', 'private-key'],
    ['RSA private key block', '-----BEGIN RSA PRIVATE KEY-----\nsynthetic', 'private-key'],
    ['postgres url password', 'postgres://user:strongpass@db.example.test/app', 'database-url'],
    ['mongodb url password', 'mongodb+srv://user:p%40ssword@db.example.test/app', 'database-url'],
  ])('detects %s', (_name, value, rule) => {
    expect(scanValue(value).map(({ rule: found }) => found)).toContain(rule);
  });

  it.each([
    ['short OpenAI prefix', 'sk-short'],
    ['OpenAI placeholder', 'YOUR_OPENAI_API_KEY_HERE'],
    ['short GitHub token', 'ghp_abc123'],
    ['GitHub example placeholder', 'github_pat_EXAMPLE'],
    ['AWS key with wrong length', 'AKIA1234567890ABC'],
    ['AWS lowercase lookalike', 'akia1234567890ABCD'],
    ['Stripe test key', `sk_test_${'a'.repeat(30)}`],
    ['short Stripe live key', 'sk_live_tiny'],
    ['public key block', '-----BEGIN PUBLIC KEY-----'],
    ['certificate block', '-----BEGIN CERTIFICATE-----'],
    ['database URL without password', 'postgres://user@db.example.test/app'],
    ['non-database URL', 'https://user:password@example.test/path'],
  ])('ignores %s', (_name, value) => {
    expect(scanValue(value)).toEqual([]);
  });

  it('scans parsed env entries and reports key and line without exposing values', () => {
    const findings = scanSecrets('# dummy\nTOKEN=ghp_' + 'a'.repeat(36));
    expect(findings).toMatchObject([{ key: 'TOKEN', lineNumber: 2, rule: 'github' }]);
    expect(JSON.stringify(findings)).not.toContain('ghp_');
  });
});
