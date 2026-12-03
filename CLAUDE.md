# Project rules (copied from the portfolio factory)

Follow the factory rules: TypeScript strict, tests with every change, conventional commits, one PR per task (squash). This repo uses npm (ADR-002) and keeps its original design (ADR-001).
Public repository and public demo. Never commit secrets, personal e-mail addresses or private data; the demo deployment stays read-only (PUBLIC_DEMO) where applicable. Never commit secrets; use `.env` (gitignored) and `.env.example`.
Definition of done: `npm run format:check`, `npm run lint`, `npx tsc -b`, `npm run test:coverage`, `npm run build`, `npm run e2e` all pass; reviewer approved; docs updated; build-log entry.
Log phases in docs/build-log.md and decisions in docs/decisions.md.

## Operating protocol (always on)

@docs/operating-protocol.md
Token efficiency: keep reports short (at most 15 lines), delegate heavy reading to subagents, test the affected scope per task and the full suite once per wave, do not re-plan on resume (rebuild state from the branch ledger and docs/decision-log.tsv).

## Lessons from teamboard-saas (retro)

- Use one docs file per task to avoid merge conflicts in shared logs.
- Reviewers must show every new test can fail (no `every()` on possibly-empty lists, no absence-only checks without a matching presence check).
- Never bypass a red check; fix or stabilise the gate and record an ADR.
- Tests must not depend on the calendar or on leftover state; select UI elements with exact names.
