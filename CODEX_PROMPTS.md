# 1-Hour Codex Execution Runbook (Copy-Paste Prompts)

Follow these 5 steps in order. Total time: **~45–60 minutes**.

---

## Step 0: Push Starter Repo to GitHub (5 mins)
```powershell
cd "c:\Users\Kunal\Desktop\ecoomerce ai\envguard"
git init
git add .
git commit -m "chore: stage 1-2 understand, plan, AGENTS.md, skill, and CI"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/envguard.git
git push -u origin main
```

---

## Step 1: Build Core + CLI + Tests via Codex (PR #1 — 15 mins)
- **Model**: Codex (`high` reasoning effort)
- **Branch**: `feat/core-and-cli`
- **Prompt to paste into Codex**:
> Read `AGENTS.md`, `docs/UNDERSTAND.md`, and `docs/PLAN.md`.
> Initialize `package.json`, `tsconfig.json`, `vitest.config.ts`, and implement:
> 1. `src/core/parser.ts`: Parse `.env` text into entries (`key`, `value`, `rawLine`, `lineNumber`, `isExported`, `quoteStyle`), preserving comments and detecting duplicate keys and malformed lines.
> 2. `src/core/diff.ts`: Compare `.env` vs `.env.example` to find missing keys, extra/undocumented keys, and empty values.
> 3. `src/core/secrets.ts`: Scan values for high-precision secret patterns (OpenAI `sk-...`, GitHub `ghp_`/`github_pat_`, AWS `AKIA...`, Stripe `sk_live_`/`rk_live_`, Private Keys `-----BEGIN ... PRIVATE KEY-----`, and DB URLs with embedded passwords) while ignoring obvious placeholders like `YOUR_..._HERE` or `EXAMPLE`.
> 4. `src/core/sanitize.ts`: Generate a safe `.env.example` preserving comments and replacing values with safe placeholders.
> 5. `src/cli/index.ts`: CLI supporting `check <envPath> <examplePath>` and `sanitize <envPath>`, with non-zero exit codes on drift or leaked secrets.
> 6. Comprehensive Vitest tests in `tests/` (at least 20 test cases total, including 2+ positive and 2+ negative per secret rule).
> 7. Add `.env.example` at repo root and ensure `npm run typecheck`, `npm test`, and `npm run envguard:self-check` all pass.

Open PR #1 on GitHub → comment **`@codex review`** → fix any review notes → merge!

---

## Step 2: Build Web Studio UI via Codex (PR #2 — 15 mins)
- **Model**: Codex (`medium` reasoning effort)
- **Branch**: `feat/web-studio`
- **Prompt to paste into Codex**:
> Read `AGENTS.md` and `src/core/index.ts`.
> Build the 100% client-side Vite + React + TypeScript + Tailwind Web Studio in `src/web/` (and `index.html`):
> - Clean dark/light developer-tool UI with a privacy badge ("100% Local — Zero Data Leaves Your Browser").
> - Dual-pane editor: Left = `.env` input, Right = `.env.example` input, plus a "Load Sample Scenario" button with realistic dummy drift + fake secret examples.
> - Live Audit Dashboard showing: Health Score (0-100), Missing Keys, Extra Keys, Empty Values, Duplicate Keys, and Secret Leak Alerts with line numbers.
> - "Generate Safe .env.example" tab with 1-click Copy and Download buttons.
> Ensure `npm run typecheck`, `npm test`, and `npm run build` pass.

Open PR #2 on GitHub → comment **`@codex review`** → merge!

---

## Step 3: Write README & Polish (PR #3 — 5 mins)
- **Model**: Codex (`low` reasoning effort)
- **Branch**: `docs/readme`
- **Prompt to paste into Codex**:
> Read `AGENTS.md`, `package.json`, `src/cli/index.ts`, and `src/web/App.tsx`.
> Create a clear, concise `README.md` covering: problem statement, features, 8-stage lifecycle summary, local setup (`npm install`, `npm run dev`, `npm test`), CLI usage examples, and privacy guarantee. Do not invent any flags or features not present in code.

---

## Step 4: Ship Live URL (5 mins)
1. Go to **vercel.com** (or Netlify / GitHub Pages) → Import your `envguard` GitHub repo → Deploy (`npm run build`, output `dist`).
2. Copy the Live URL!

---

## Step 5: Finalize Evidence Pack & Submit (5 mins)
1. Fill in the `<PASTE_...>` placeholders in `CODEX_EVIDENCE_PACK.md` (Repo URL, Live URL, PR links, exact Codex models used, and test counts) and push to `main`.
2. Submit the Google Form with:
   - GitHub Repo Link
   - Codex Evidence Pack Link (link directly to `https://github.com/<YOUR_USERNAME>/envguard/blob/main/CODEX_EVIDENCE_PACK.md`)
   - Live Project URL
