# AGENTS.md — EnvGuard

## Project Overview
EnvGuard is a local-first, zero-backend `.env` Drift, Secret-Leak, and Config Contract Auditor with:
1. **Web Studio** (`src/web/`): 100% client-side Vite + React + TypeScript app (deploys to Vercel / GitHub Pages).
2. **Shared Core** (`src/core/`): Pure TypeScript parser, drift detector, secret-pattern scanner, and `.env.example` sanitizer.
3. **CLI** (`src/cli/`): Node.js CLI (`envguard check`) for local pre-commit and CI checks.

## Hard Rules
- **Zero network calls for user `.env` data**: All parsing, diffing, and secret scanning MUST run 100% locally in-browser or in-CLI. Never send `.env` contents to any external API or analytics.
- **No real credentials in repo**: Never commit real API keys, tokens, or secrets. Test fixtures must use clearly synthetic dummy values (e.g., `sk_test_EXAMPLE_DUMMY_000000`).
- **Pure core**: `src/core/` must remain runtime-agnostic (no `fs`, no `window`, no `process` inside core modules) so both Web Studio and CLI share the exact same logic.

## Commands
- Install: `npm install`
- Dev server: `npm run dev`
- Typecheck: `npm run typecheck`
- Tests: `npm test`
- Build web + CLI: `npm run build`
- Self-audit CLI: `npm run envguard:self-check`

## Code & PR Conventions
- Keep functions small, pure, and well-typed (strict TypeScript, no `any`).
- Every new rule in `src/core/secrets.ts` MUST include at least 2 positive and 2 negative unit test cases in `tests/`.
- Before opening or merging any PR:
  1. Run `npm run typecheck`, `npm test`, and `npm run build`.
  2. Trigger `@codex review` on the PR and resolve all findings.
  3. Update `CODEX_EVIDENCE_PACK.md` with the PR link, model, and reasoning effort used.
