# Pull request history

This repository was rebuilt from a cleaned copy of its Git history. The original pull request pages live in a private archive, so this file keeps the written trail: one entry per merged pull request, in order, with the stated reason for the change.

Merged pull requests: 8. Dependabot updates are left out.

## #1 test: Vitest, Testing Library, Playwright e2e and CI workflow (2026-12-02)

The repo had no tests and `npm run build` was broken (`tsc -b` failed on unused `React` imports).

## #2 refactor: typed product data, Prettier and accessible names (2026-12-02)

Types and hygiene pass: icon-only controls had no accessible names (and the cart button was labelled "Wishlist"), the search field and pagination dots were unlabeled, and the scroll handler listened to a misspelled `sroll` event so the header never compacted.

## #3 docs: README, LICENSE, SECURITY, dependabot, llms.txt and decisions (2026-12-02)

The README was the untouched Vite template and the repo lacked license, security policy, dependency updates and a machine-readable summary.

## #5 docs: demo GIF, screenshots and demo:gif capture script (2026-12-02)

The README had no demo. The repo is private and nothing is hosted, so a GIF and screenshots are the demo.

## #11 chore(infra): add docker-compose (2026-12-02)

Adds `docker-compose.yml` plus a multi-stage `Dockerfile` (node build, nginx serves `dist`). No secrets. - Documented under Run locally in the README (`docker compose up --build`, port 8080). - `.dockerignore` added; `.claude/` added to `.gitignore` (untracked local noise). - Verified: `docker compose config`, `up -d...

## #12 docs: add release note for v1.0.0 (2026-12-02)

README release note. Actions quota exhausted, so gated locally on this head: format:check, lint, tsc -b, test:coverage, build, playwright (2 passed), docker compose config: all pass. ADR-005 and build-log entry added.

## #13 perf(images): convert product and hero images to resized WebP (2026-12-03)

Mobile Lighthouse baseline: performance 78, LCP 5.7 s; build was about 3 MB, mostly oversized PNGs (2.png 1.5 MB, 3.png 440 kB, 4.png 306 kB, hero1.png 218 kB).

## #14 fix(a11y): fix contrast, accessible names and target sizes (2026-12-03)

Mobile Lighthouse accessibility was 90 with three failing audits: color-contrast, label-content-name-mismatch and target-size.
