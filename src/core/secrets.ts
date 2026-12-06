import { parseEnv, type EnvEntry } from './parser.js';

export type SecretRule = 'openai' | 'github' | 'aws' | 'stripe' | 'private-key' | 'database-url';
export interface SecretFinding {
  id: SecretRule;
  name: string;
  severity: 'high' | 'medium';
  rule: SecretRule;
  key: string;
  lineNumber: number;
  message: string;
}

const PLACEHOLDER = /(?:YOUR_[A-Z0-9_]+_HERE|(?:^|[_\s-])EXAMPLE(?:$|[_\s-])|(?:^|[_\s-])CHANGEME(?:$|[_\s-])|REPLACE_ME)/i;
const RULES: Array<{ id: SecretRule; name: string; severity: 'high' | 'medium'; pattern: RegExp; message: string }> = [
  { id: 'openai', name: 'OpenAI API key', severity: 'high', pattern: /\bsk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{20,}\b/, message: 'OpenAI-style API key' },
  { id: 'github', name: 'GitHub personal access token', severity: 'high', pattern: /\b(?:ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{20,})\b/, message: 'GitHub personal access token' },
  { id: 'aws', name: 'AWS access key ID', severity: 'high', pattern: /\bAKIA[A-Z0-9]{16}\b/, message: 'AWS access key ID' },
  { id: 'stripe', name: 'Stripe live secret key', severity: 'high', pattern: /\b(?:sk|rk)_live_[A-Za-z0-9]{16,}\b/, message: 'Stripe live secret key' },
  { id: 'private-key', name: 'Private key PEM', severity: 'high', pattern: /-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----/, message: 'Private key PEM block' },
  { id: 'database-url', name: 'Database URL password', severity: 'high', pattern: /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis):\/\/[^\s/:@]+:([^\s@/]+)@/i, message: 'Database URL with embedded password' },
];

export function scanValue(value: string, key = 'VALUE', lineNumber = 1): SecretFinding[] {
  if (PLACEHOLDER.test(value)) return [];
  return RULES.filter(({ pattern }) => pattern.test(value)).map(({ id, name, severity, message }) => ({ id, rule: id, name, severity, key, lineNumber, message }));
}

export function scanSecrets(input: string | readonly EnvEntry[]): SecretFinding[] {
  const entries = typeof input === 'string' ? parseEnv(input).entries : input;
  return entries.flatMap(({ key, value, lineNumber }) => scanValue(value, key, lineNumber));
}
