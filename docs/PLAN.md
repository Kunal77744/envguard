# Stage 2: Plan — EnvGuard

## Architecture Overview
A single TypeScript codebase powering three surfaces from one pure core:

```text
envguard/
├── src/
│   ├── core/
│   │   ├── parser.ts       # .env parser (comments, quotes, export, duplicates, line numbers)
│   │   ├── diff.ts         # .env vs .env.example drift & empty-value detector
│   │   ├── secrets.ts      # High-precision secret pattern scanner (AWS, OpenAI, GitHub, Stripe, DB URIs, PEM)
│   │   ├── sanitize.ts     # Safe .env.example generator preserving comments & keys
│   │   └── index.ts        # Public core API & types
│   ├── cli/
│   │   └── index.ts        # Node CLI: check, sanitize, scan commands with exit codes
│   └── web/
│       ├── App.tsx         # Dual-pane .env & .env.example auditor + live findings + safe export
│       ├── components/     # FindingsTable, SecretBadge, SanitizedOutput, PresetLoader
│       └── main.tsx
├── tests/
│   ├── parser.test.ts
│   ├── diff.test.ts
│   ├── secrets.test.ts
│   └── sanitize.test.ts
├── .agents/skills/envguard-audit/SKILL.md
├── .github/workflows/ci.yml
├── AGENTS.md
├── CODEX_EVIDENCE_PACK.md
└── README.md
```

## Model & Reasoning-Effort Strategy (Discipline Plan)
| Lifecycle Stage | Task | Codex Model Choice | Reasoning Effort | Why This Choice Fits |
|---|---|---|---|---|
| Understand | Threat model & edge cases | Frontier reasoning | `high` | Needs careful edge-case & security analysis |
| Plan | Module boundaries & contracts | Frontier reasoning | `high` | Architecture decisions affect all 3 surfaces |
| Build (Core) | Parser, drift diff, secret regexes | Coding-optimized | `high` | Regex precision & parser edge cases need deep thought |
| Build (Web UI) | React components & Tailwind layout | Coding-optimized | `medium` | Standard UI wiring with clear spec |
| Test | Vitest unit & edge-case suite | Coding-optimized | `medium` | Systematic coverage of defined rules |
| Review | `@codex review` on GitHub PRs | Review-capable | `high` | Catching regressions, false positives, exit-code bugs |
| Document | README & usage examples | Fast/light model | `low` | Straightforward prose from verified code |
| Automate | CI workflow & custom Codex skill | Coding-optimized | `medium` | Structured YAML and skill instructions |

## 8-Stage Execution Checklist
- [x] **1. Understand**: Problem, threat model, success criteria (`docs/UNDERSTAND.md`)
- [x] **2. Plan**: Shared core architecture & model discipline (`docs/PLAN.md`)
- [ ] **3. Build**: Implement `src/core/`, `src/cli/`, and `src/web/` via Codex PRs
- [ ] **4. Test**: Comprehensive Vitest suite (>90% core coverage)
- [ ] **5. Review**: PRs reviewed with `@codex review` and findings resolved
- [ ] **6. Document**: Complete `README.md` with setup, CLI flags, and architecture
- [ ] **7. Ship**: Deploy Web Studio to Vercel/GitHub Pages + tag `v1.0.0` release
- [ ] **8. Automate**: GitHub Actions CI + self-audit + `.agents/skills/envguard-audit/`
