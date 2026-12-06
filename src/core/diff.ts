import type { EnvEntry, ParsedEnv } from './parser.js';
import { parseEnv } from './parser.js';

export interface EnvDiff {
  /** Keys present in .env.example but absent from .env. */
  missingKeys: string[];
  /** Keys present in .env but absent from .env.example. */
  extraKeys: string[];
  emptyValues: Array<{ key: string; lineNumber: number }>;
  duplicates: ParsedEnv['duplicates'];
  malformedLines: ParsedEnv['malformedLines'];
  exampleDuplicates: ParsedEnv['duplicates'];
  exampleMalformedLines: ParsedEnv['malformedLines'];
}

export function diffEnv(envText: string, exampleText: string): EnvDiff {
  const env = parseEnv(envText);
  const example = parseEnv(exampleText);
  const envKeys = new Set(env.entries.map((entry) => entry.key));
  const exampleKeys = new Set(example.entries.map((entry) => entry.key));
  return {
    missingKeys: [...exampleKeys].filter((key) => !envKeys.has(key)),
    extraKeys: [...envKeys].filter((key) => !exampleKeys.has(key)),
    emptyValues: env.entries.filter((entry: EnvEntry) => entry.value.trim() === '').map(({ key, lineNumber }) => ({ key, lineNumber })),
    duplicates: env.duplicates,
    malformedLines: env.malformedLines,
    exampleDuplicates: example.duplicates,
    exampleMalformedLines: example.malformedLines,
  };
}
