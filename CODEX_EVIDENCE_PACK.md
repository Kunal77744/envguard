# Codex Evidence Pack — EnvGuard

- **Builder**: Kunal Deshmukh (`deshmukhkunal813@gmail.com`)
- **Workshop Attendance Date**: 2026-11-28
- **Repository**: `https://github.com/Kunal77744/envguard`
- **Live URL**: `<PASTE_VERCEL_OR_GITHUB_PAGES_URL>`

---

## 1. Eight-Stage Lifecycle Coverage

| # | Stage | What Was Done | Evidence / Link |
|---|---|---|---|
| 1 | **Understand** | Defined config drift, secret leak vectors, and zero-backend privacy threat model | [`docs/UNDERSTAND.md`](./docs/UNDERSTAND.md) |
| 2 | **Plan** | Designed shared pure TypeScript core (`src/core/`) powering Web Studio, CLI, and CI + model/effort plan | [`docs/PLAN.md`](./docs/PLAN.md) |
| 3 | **Build** | Implemented `src/core/`, `src/cli/`, and `src/web/` in structured feature branches/PRs | `<PASTE_PR_1_AND_PR_2_LINKS>` |
| 4 | **Test** | Built Vitest unit & edge-case test suite covering parser, drift diff, secret scanner, and sanitizer | [`tests/`](./tests) |
| 5 | **Review** | Triggered `@codex review` on GitHub PRs and resolved all flagged edge cases before merge | `<PASTE_PR_REVIEW_COMMENT_LINKS>` |
| 6 | **Document** | Authored `README.md`, `AGENTS.md`, lifecycle docs, and `.env.example` | [`README.md`](./README.md), [`AGENTS.md`](./AGENTS.md) |
| 7 | **Ship** | Deployed Web Studio to Live URL and verified CLI (`envguard check`) | `<PASTE_LIVE_URL>` |
| 8 | **Automate** | Added GitHub Actions CI + self-audit dogfooding + custom Codex skill `envguard-audit` | [`.github/workflows/ci.yml`](./.github/workflows/ci.yml), [`.agents/skills/envguard-audit/SKILL.md`](./.agents/skills/envguard-audit/SKILL.md) |

---

## 2. Codex Capabilities Used
- **`AGENTS.md`**: Enforced pure `src/core/` boundary, zero-network privacy rule, and test/review gates.
- **Custom Skill (`.agents/skills/envguard-audit/SKILL.md`)**: Guided safe secret-rule additions and `.env.example` hygiene.
- **GitHub PR Reviews (`@codex review`)**: Caught parser/scanner edge cases and CLI exit-code bugs prior to merging.
- **Codex CLI / Web**: Used across implementation, test generation, and documentation stages.

---

## 3. Model & Reasoning-Effort Discipline Log
*(Update the exact Codex model names you selected during execution)*

| Stage / Task | Model Used | Reasoning Effort | Rationale | Outcome / Notes |
|---|---|---|---|---|
| Understand & Plan | `<e.g. gpt-5.3-codex / o3>` | `high` | Architectural boundaries & threat model require deep upfront reasoning | Clean 3-surface split (`core`, `cli`, `web`) |
| Core Parser & Secret Scanner | `<e.g. gpt-5.3-codex>` | `high` | Regex precision & `.env` quote/comment edge cases are bug-prone | Zero false positives on placeholder values |
| Web Studio UI | `<e.g. gpt-5.3-codex>` | `medium` | Straightforward React + Tailwind layout from clear core API | Fast iteration, clean dual-pane UX |
| Unit Tests (Vitest) | `<e.g. gpt-5.3-codex>` | `medium` | Systematic coverage of parser/diff/secrets/sanitize contracts | All tests passing |
| PR Review (`@codex review`) | Codex GitHub Review | `high` | Independent second pass to catch regressions & edge cases | `<SUMMARY_OF_FINDING_FIXED>` |
| README & Docs | `<e.g. gpt-5.1-codex-mini>` | `low` | Low-complexity prose generation from verified code | Concise, accurate setup docs |

---

## 4. Verification Summary
- `npm run typecheck` — `<PASS>`
- `npm test` — `<X/X tests passing>`
- `npm run build` — `<PASS>`
- Live URL smoke test — `<PASS>`
