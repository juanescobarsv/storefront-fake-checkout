# Project rules

TypeScript strict, tests with every change, conventional commits, one PR per task (squash). This repo uses npm (ADR-002) and keeps its original design (ADR-001).
Public repository and public demo. Never commit secrets, personal e-mail addresses or private data. The checkout stays fake: no card fields, no network calls, nothing stored (ADR-006).
Definition of done: `npm run format:check`, `npm run lint`, `npx tsc -b`, `npm run test:coverage`, `npm run build`, `npm run e2e` all pass; reviewer approved; docs updated; build-log entry.
Log phases in docs/build-log.md and decisions in docs/decisions.md.

## Lessons

- Use one docs file per task to avoid merge conflicts in shared logs.
- Reviewers must show every new test can fail (no `every()` on possibly-empty lists, no absence-only checks without a matching presence check).
- Never bypass a red check; fix or stabilise the gate and record an ADR.
- Tests must not depend on the calendar or on leftover state; select UI elements with exact names.
