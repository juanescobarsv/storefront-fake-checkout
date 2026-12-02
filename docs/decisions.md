# Decisions

## ADR-001: keep the original design

Status: accepted (2026-12-02). The visual design follows an external design brief, so it is preserved. The factory's Precision Console design system is not adopted. Rejected: restyling for consistency across projects.

## ADR-002: keep npm

Status: accepted (2026-12-02). The repo already uses npm with a committed `package-lock.json`. Rejected: switching to pnpm, which would add churn without benefit here.

## ADR-003: Vitest 3 with jest-dom 6

Status: accepted (2026-12-02). `@testing-library/jest-dom` 8 needs Vitest 5, and npm's resolver crashed on the Vitest 4 combination. Vitest 3 with jest-dom 6 installs cleanly. Revisit when upgrading test tooling.

## ADR-004: network-free tests

Status: accepted (2026-12-02). The e2e spec aborts every request that is not to the local preview server, so a run can never depend on the Internet.
