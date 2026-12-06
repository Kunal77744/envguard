import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { diffEnv, scanSecrets, sanitizeEnv } from '../core/index.js';

function usage(): never {
  console.error('Usage:\n  envguard check <envPath> <examplePath>\n  envguard sanitize <envPath>');
  process.exit(2);
}

async function main(args: string[]): Promise<void> {
  const [command, ...paths] = args;
  if (command === 'check') {
    if (paths.length !== 2) usage();
    const [envPath, examplePath] = paths as [string, string];
    const [envText, exampleText] = await Promise.all([
      readFile(resolve(envPath), 'utf8'),
      readFile(resolve(examplePath), 'utf8'),
    ]);
    const drift = diffEnv(envText, exampleText);
    const findings = [...scanSecrets(envText), ...scanSecrets(exampleText)];
    let failed = false;
    if (drift.missingKeys.length || drift.extraKeys.length || drift.emptyValues.length || drift.duplicates.length || drift.malformedLines.length || drift.exampleDuplicates.length || drift.exampleMalformedLines.length) {
      failed = true;
      console.error('Configuration drift or format issues:');
      if (drift.missingKeys.length) console.error(`  Missing from .env: ${drift.missingKeys.join(', ')}`);
      if (drift.extraKeys.length) console.error(`  Undocumented in .env.example: ${drift.extraKeys.join(', ')}`);
      if (drift.emptyValues.length) console.error(`  Empty values: ${drift.emptyValues.map((item) => `${item.key} (line ${item.lineNumber})`).join(', ')}`);
      if (drift.duplicates.length) console.error(`  Duplicate keys: ${drift.duplicates.map(({ key }) => key).join(', ')}`);
      if (drift.malformedLines.length) console.error(`  Malformed lines: ${drift.malformedLines.map(({ lineNumber }) => lineNumber).join(', ')}`);
      if (drift.exampleDuplicates.length) console.error(`  Duplicate keys in .env.example: ${drift.exampleDuplicates.map(({ key }) => key).join(', ')}`);
      if (drift.exampleMalformedLines.length) console.error(`  Malformed lines in .env.example: ${drift.exampleMalformedLines.map(({ lineNumber }) => lineNumber).join(', ')}`);
    }
    if (findings.length) {
      failed = true;
      console.error('Potential secret leaks:');
      for (const finding of findings) console.error(`  ${finding.key} (line ${finding.lineNumber}): ${finding.message} [${finding.rule}]`);
    }
    if (failed) process.exitCode = 1;
    else console.log('EnvGuard: no drift, malformed lines, empty values, or known secret patterns found.');
    return;
  }
  if (command === 'sanitize') {
    if (paths.length !== 1) usage();
    const envPath = paths[0]!;
    const text = await readFile(resolve(envPath), 'utf8');
    const output = sanitizeEnv(text);
    const outputPath = resolve('.env.example');
    await writeFile(outputPath, output, 'utf8');
    console.log(`Sanitized example written to ${outputPath}`);
    return;
  }
  usage();
}

main(process.argv.slice(2)).catch((error: unknown) => {
  console.error(`EnvGuard: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 2;
});
