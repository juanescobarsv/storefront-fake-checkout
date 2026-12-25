# Decisions

## ADR-001: keep the original design

Status: accepted (2026-12-02). The visual design follows an external design brief, so it is preserved. Rejected: restyling it to match other projects.

## ADR-002: keep npm

Status: accepted (2026-12-02). The repo already uses npm with a committed `package-lock.json`. Rejected: switching to pnpm, which would add churn without benefit here.

## ADR-003: Vitest 3 with jest-dom 6

Status: accepted (2026-12-02). `@testing-library/jest-dom` 8 needs Vitest 5, and npm's resolver crashed on the Vitest 4 combination. Vitest 3 with jest-dom 6 installs cleanly. Revisit when upgrading test tooling. Superseded on 2026-12-24: Vitest 5 with jest-dom 8, which clears the 7 remaining `npm audit` advisories.

## ADR-004: network-free tests

Status: accepted (2026-12-02). The e2e spec aborts every request that is not to the local preview server, so a run can never depend on the Internet.

## ADR-005: local gate while Actions is unavailable

Status: accepted (2026-12-02). The Actions quota for private repos was used up, so CI could not run. v1.0.0 and the Dependabot merges were gated by the same checks run locally on the PR head: format, lint, tsc, unit tests with coverage, build, e2e and `docker compose config`, plus a separate reviewer. Superseded on 2026-12-24: Actions runs on every pull request again.

## ADR-006: the checkout takes no card details

Status: accepted (2026-12-24). The payment step only picks an outcome, approved or declined. Rejected: a realistic card form, because a visitor could type a real card number into a demo. The form data stays in memory, is never sent and is gone after a reload.

## ADR-007: the view is in the URL hash

Status: accepted (2026-12-24). `#cart`, `#checkout` and `#confirmation` open those views; any other hash is a section of the shop. The browser Back button then works, and the cart survives because the page never reloads. A finished order replaces the checkout in the history. Rejected: a router, a new dependency for four views.
