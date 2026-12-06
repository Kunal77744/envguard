# EnvGuard

EnvGuard checks `.env` files for configuration drift, formatting problems, and common secret leaks. It includes a browser-based Web Studio and a local CLI powered by the same TypeScript core.

## Features

- Compare `.env` with `.env.example` to find missing and undocumented keys, empty values, duplicate keys, and malformed lines.
- Scan values for common OpenAI, GitHub, AWS, Stripe, private-key PEM, and database-URL-with-password patterns.
- Generate a safer `.env.example` by replacing non-empty values with key-specific placeholders while retaining comments and layout.
- Edit both files in the Web Studio and see findings update live, including secret alert line numbers.
- Copy or download the generated example from the Web Studio.
- Run the same checks locally from the CLI.

## Local setup

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. The Web Studio starts with a synthetic sample scenario; choose **Clear** to begin with empty editors. Run the existing unit tests with:

```sh
npm test
```

To build both outputs, run `npm run build`. The Web Studio is written to `dist/`; the compiled CLI and shared core are written to `dist-cli/`.

## CLI

Check an environment file against its example:

```sh
npm run envguard -- check .env .env.example
```

The check reports key drift, empty values, duplicate or malformed lines, and known secret patterns in either file. It exits with code `1` when it finds issues, and code `2` for invalid usage or file errors.

Create a sanitized example from an environment file:

```sh
npm run envguard -- sanitize .env
```

This writes `.env.example` in the current working directory. Non-empty values become `YOUR_<KEY_NAME>_HERE` placeholders; empty values remain empty.

## Privacy

**100% Local — Zero Data Leaves Your Browser.** The Web Studio runs parsing, comparison, secret scanning, and sanitization in the browser with the shared core. It does not upload `.env` contents to a server or analytics service. The CLI reads only the file paths you pass to it and performs the same work locally.

## Eight-stage project lifecycle

1. **Understand** — Define config drift, secret-leak risks, and the local-only privacy requirement (`docs/UNDERSTAND.md`).
2. **Plan** — Set the shared-core architecture and implementation stages (`docs/PLAN.md`).
3. **Build** — Implement the parser, drift checks, secret scanner, sanitizer, Web Studio, and CLI.
4. **Test** — Check the core behavior with the Vitest suite.
5. **Review** — Review proposed changes and resolve findings before merging.
6. **Document** — Keep setup, usage, and project guidance clear and aligned with the implementation.
7. **Ship** — Build the static Web Studio and CLI outputs; deploy or distribute them from your chosen release workflow.
8. **Automate** — GitHub Actions runs typecheck, tests, build, and the repository self-check (`.github/workflows/ci.yml`).
