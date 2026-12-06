# Stage 1: Understand — EnvGuard

## The Problem
Every developer runs into the same frustrating failure loop when working with `.env` files:
1. **Config Drift**: A teammate adds `REDIS_URL` or `STRIPE_WEBHOOK_SECRET` to `.env`, forgets to update `.env.example`, and the next developer or CI build crashes at runtime.
2. **Accidental Secret Leaks**: Real keys (`sk-proj-...`, `ghp_...`, `AKIA...`, `postgres://user:pass@...`) get pasted into `.env.example`, `README.md`, or committed to Git.
3. **Silent Format Bugs**: Trailing spaces, unquoted `#` comments inside values, duplicate keys, or empty required values cause subtle bugs that waste hours.
4. **Trust Barrier**: Existing online `.env` formatters/validators upload your secrets to a remote server — which no security-conscious developer should ever do.

## Target Users & Jobs-to-be-Done
- **Solo developers & students**: Want to verify `.env` vs `.env.example` before pushing and generate a clean `.env.example` in one click without exposing secrets.
- **Small teams & hackathon builders**: Want an automated GitHub Action that fails a PR if `.env.example` has drifted or contains secret-like values.

## Threat Model & Non-Goals
- **Privacy Guarantee**: 100% client-side in Web Studio (no backend, no telemetry on `.env` inputs) and 100% offline in CLI.
- **Non-Goals**:
  - Not a secret vault or KMS replacement (e.g., Doppler, Vault).
  - Does not execute user code or read system-wide environment variables unless explicitly passed a file path in CLI.

## Success Criteria
1. Parse `.env` files accurately (comments, quotes, multiline-safe basics, `export ` prefix, duplicate key detection, inline `#` handling).
2. Detect **missing keys**, **extra/undocumented keys**, **empty values**, **duplicate keys**, and **leaked secret patterns** (OpenAI, GitHub, AWS, Stripe, JWT, Private Keys, DB URLs with embedded passwords).
3. One-click **Sanitized `.env.example` Generator** that strips real secrets into safe placeholders (`YOUR_OPENAI_API_KEY_HERE`) while preserving comments and structure.
4. Works identically in **Web Studio** (live URL) and **CLI** (`envguard check`), plus **GitHub Action** on every PR.
