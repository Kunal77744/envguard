---
name: envguard-audit
description: Audit .env and .env.example files for config drift, leaked secrets, and formatting bugs using EnvGuard rules, or safely add new secret detection rules with tests.
---

# EnvGuard Audit Skill

Use this skill when:
- Reviewing or updating `.env.example` or environment configuration docs in a PR.
- Adding a new secret detection pattern to `src/core/secrets.ts`.
- Running pre-release config hygiene checks.

## Checklist
1. **Never expose real secrets**: Replace any real-looking token with `YOUR_<KEY_NAME>_HERE` or `sk_test_EXAMPLE_DUMMY_000000`.
2. **Keep `src/core/` pure**: No Node `fs`/`process` or browser `window` APIs inside `src/core/`.
3. **Rule Validation**: When adding a secret regex to `src/core/secrets.ts`:
   - Add `id`, `name`, `severity` (`high` | `medium`), and `pattern`.
   - Add at least 2 positive (must match) and 2 negative (must NOT match placeholder/example) unit tests in `tests/secrets.test.ts`.
4. **Verify locally**:
   - `npm run typecheck`
   - `npm test`
   - `npm run build`
