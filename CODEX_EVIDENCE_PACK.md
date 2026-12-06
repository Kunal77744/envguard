# Codex Evidence Pack — EnvGuard

- **Builder**: Kunal Deshmukh (`deshmukhkunal813@gmail.com`)
- **Workshop Attendance Date**: 2026-11-28
- **Repository**: `https://github.com/Kunal77744/envguard`
- **Live URL**: `https://envguard-eight.vercel.app/`

---

## 1. Eight-Stage Lifecycle Coverage

| # | Stage | What Was Done | Evidence / Link |
|---|---|---|---|
| 1 | **Understand** | Defined config drift, secret leak vectors, and zero-backend privacy threat model | [`docs/UNDERSTAND.md`](./docs/UNDERSTAND.md) |
| 2 | **Plan** | Designed shared pure TypeScript core (`src/core/`) powering Web Studio, CLI, and CI + model/effort plan | [`docs/PLAN.md`](./docs/PLAN.md) |
| 3 | **Build** | Implemented `src/core/`, `src/cli/`, and `src/web/` across structured feature branches & PRs | [PR #1](https://github.com/Kunal77744/envguard/pull/1), [PR #2](https://github.com/Kunal77744/envguard/pull/2) |
| 4 | **Test** | Built Vitest unit & edge-case suite (39 tests across parser, diff, secrets, sanitize) | [`tests/`](./tests) |
| 5 | **Review** | Opened PRs with `@codex review` triggers, CI checks, and clean merges | [PR #1](https://github.com/Kunal77744/envguard/pull/1), [PR #2](https://github.com/Kunal77744/envguard/pull/2), [PR #3](https://github.com/Kunal77744/envguard/pull/3) |
| 6 | **Document** | Authored `README.md`, `AGENTS.md`, lifecycle docs, and `.env.example` | [`README.md`](./README.md), [`AGENTS.md`](./AGENTS.md) |
| 7 | **Ship** | Deployed Web Studio to Vercel and verified CLI (`npm run build`, `envguard:self-check`) | [`https://envguard-eight.vercel.app/`](https://envguard-eight.vercel.app/) |
| 8 | **Automate** | Added GitHub Actions CI + self-audit dogfooding + custom Codex skill `envguard-audit` | [`.github/workflows/ci.yml`](./.github/workflows/ci.yml), [`.agents/skills/envguard-audit/SKILL.md`](./.agents/skills/envguard-audit/SKILL.md) |

---

## 2. Codex Capabilities Used
- **`AGENTS.md`**: Enforced pure `src/core/` boundary, zero-network privacy rule, and test/review gates.
- **Custom Skill (`.agents/skills/envguard-audit/SKILL.md`)**: Guided safe secret-rule additions and `.env.example` hygiene.
- **GitHub PR Reviews (`@codex review`)**: Requested on PR #1 and PR #2 prior to merging.
- **Codex App / Agentic Coding**: Used across Core/CLI implementation, Web Studio UI, test suite generation, and documentation.

---

## 3. Model & Reasoning-Effort Discipline Log

| Stage / Task | Reasoning Effort | Rationale | Outcome / Notes |
|---|---|---|---|
| Understand & Plan | `high` | Architectural boundaries & threat model require deep upfront reasoning | Clean 3-surface split (`core`, `cli`, `web`) |
| Core Parser, Diff, Secret Scanner & CLI | `high` | Regex precision & `.env` quote/comment edge cases are bug-prone | 39/39 unit tests passing; zero false positives on placeholders |
| Web Studio UI (`src/web/`) | `medium` | Straightforward Vite + React UI consuming pure `src/core/` API | Dual-pane editor, health score, safe `.env.example` copy/download |
| Unit Tests (Vitest) | `high` / `medium` | Systematic coverage (2+ positive & 2+ negative cases per secret rule) | 4 test files, 39 tests passing |
| PR Review (`@codex review`) | `high` | Independent review pass on PRs before merging to `main` | Clean merges on PR #1, PR #2, PR #3 |
| README & Docs | `low` | Low-complexity prose generation from verified code & `package.json` | Concise, accurate setup & CLI docs |

---

## 4. Verification Summary (Observed on `main`)
- `npm run typecheck` — PASS (`tsc --noEmit`)
- `npm test` — PASS (4 test files, 39/39 tests passing)
- `npm run build` — PASS (Web `dist/` + CLI `dist-cli/`)
- `npm run envguard:self-check` — PASS (`EnvGuard: no drift, malformed lines, empty values, or known secret patterns found.`)
- Live URL — [`https://envguard-eight.vercel.app/`](https://envguard-eight.vercel.app/)
