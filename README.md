# Storefront with Fake Checkout: a React storefront UI with a responsive product carousel

> Public repository. Live demo: https://storefront-fake-checkout.vercel.app (public; fake checkout, no real payments). The GIF and screenshots below show the same flow.

![Demo: scrolling from the hero to the Featured Products carousel and paging through the products with the arrow buttons](docs/demo.gif)

> **Portfolio:** this is one of ten projects. Case studies, architecture diagrams and proof for all of them: https://juanescobar.vercel.app

Static fallback: [home screenshot](docs/screenshots/home.png) · [products screenshot](docs/screenshots/products.png).

## At a glance

- **What it is:** a single-page e-commerce storefront front end (ShopHere): sticky header with navigation and search field, a hero section and a "Featured Products" carousel.
- **Problem it solves:** a practice storefront to explore responsive layout, carousel state and test coverage for a shop UI. The simulated checkout the name refers to is not built yet (see trade-offs).
- **Key capabilities:** responsive carousel (1, 2, 3 or 4 products per page by viewport width) with arrows, wrap-around and pagination dots; sale price computed from list price and discount; mobile navigation menu; header that compacts on scroll; labelled controls for assistive technology.
- **Tech stack:** React 19, TypeScript (strict), Vite, Tailwind CSS 4, react-icons, Vitest, Testing Library, Playwright, ESLint, Prettier, npm.
- **Results (measured 2026-12-02, local run; reproduce with `npm run test:coverage` and `npm run e2e`):** 21 unit tests passing; 100% statement, branch, function and line coverage of `src`; 2 Playwright e2e tests passing against the production build; lint, typecheck and format check clean.
- **Status and version:** 0.0.0 (unreleased), 2026-12-02.
- **Data:** synthetic. Eight hard-coded products with placeholder names; hero text is lorem ipsum.
- **Where to look:** [Decisions](docs/decisions.md) · [Build log](docs/build-log.md)

## Contents

[Why this exists](#why-this-exists) · [Screenshots](#screenshots) · [Features](#features) · [Architecture](#architecture) · [Key decisions](#key-decisions-why-x-over-y) · [Tech stack](#tech-stack) · [Quality](#quality) · [Built with agents](#built-with-agents) · [Run locally](#run-locally-in-under-5-minutes) · [Trade-offs](#trade-offs-and-what-i-would-do-next) · [Author](#author)

## Why this exists

A small storefront UI built to practise component structure, responsive behaviour and Tailwind CSS 4. It later gained a test suite and accessibility fixes so the code can be changed safely.

## Features

- Responsive featured-products carousel: page size follows the viewport (under 640 px: 1, under 768: 2, under 1024: 3, otherwise 4).
- Previous and next arrows that wrap around, plus pagination dots with accessible names and `aria-current`.
- Sale price = list price minus the discount percentage, with the list price struck through and a discount badge (none when the discount is 0).
- Sticky header with a navigation bar, a mobile menu (`aria-expanded`) and a bar that compacts on scroll.
- Hero section with headline and two calls to action.

## Screenshots

![Home page: ShopHere header with search and navigation, and the hero section with the headline "Discover the Best Deals on Top Products"](docs/screenshots/home.png)

![Featured Products carousel showing three discounted products with and star ratings](docs/screenshots/products.png)

Regenerate the GIF and screenshots from the production build, with all external requests blocked, using `npm run demo:gif` (needs `npx playwright install chromium` once).

## Architecture

```mermaid
flowchart LR
  main[main.tsx] --> App
  App --> Header
  App --> Hero
  App --> Products
  Products -->|hard-coded list| Data[Product array]
  Products -->|window resize| Pager[page size and slide state]
```

There is no backend, API or global state: each component owns its local state with `useState`. Decisions are in [docs/decisions.md](docs/decisions.md).

## Key decisions: why X over Y

- **Keep the original design over adopting a shared design system:** the look follows an external design brief ([ADR-001](docs/decisions.md)).
- **Keep npm over switching to pnpm:** the repo already had a lockfile and nothing needed pnpm ([ADR-002](docs/decisions.md)).
- **Vitest 3 over Vitest 4:** jest-dom 8 needs Vitest 5 and npm's resolver crashed on the Vitest 4 combination ([ADR-003](docs/decisions.md)).
- **Network-free e2e over live-service tests:** the Playwright spec aborts every non-local request ([ADR-004](docs/decisions.md)).

## Tech stack

- **UI:** React 19.1, Tailwind CSS 4.1 (via `@tailwindcss/vite`), react-icons 5.5
- **Language and build:** TypeScript 5.8 (strict), Vite 6.3
- **Testing:** Vitest 3 with v8 coverage, Testing Library, Playwright 1.65
- **Quality:** ESLint 9, Prettier 3
- **Package manager:** npm (versions from `package-lock.json`)

## Quality

| Metric                | Value (from real runs, 2026-12-02)                                                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit tests / coverage | 21 passing; 100% statements, branches, functions, lines (`npm run test:coverage`, 80% floor enforced)                                       |
| e2e                   | 2 Playwright tests on the production build, all external requests aborted (`npm run e2e`)                                                   |
| Lint / format / types | `npm run lint`, `npm run format:check`, `npx tsc -b` all clean                                                                              |
| Lighthouse            | not measured                                                                                                                                |
| CI                    | `.github/workflows/ci.yml` exists but has never run: GitHub Actions does not start jobs on this account (billing). Local runs are the gate. |

## Built with agents

The polish pass of 2026-12-02 ran unattended through an automated workflow on Claude Code: a Sonnet orchestrator and implementation, with a separate code-reviewer agent reviewing every pull request before merge. 4 pull requests (tests and CI, types and hygiene, docs, demo capture). On PR 2 the first review failed because the new format check did not pass on the head commit; it was fixed and re-verified locally. The owner made the scope decisions (keep the design, keep npm). Details: [docs/build-log.md](docs/build-log.md).

## Run locally in under 5 minutes

Requires Node 22 and npm.

```bash
git clone https://github.com/juanescobarsv/storefront-fake-checkout.git
cd storefront-fake-checkout
npm ci
npm run dev
```

Open the URL Vite prints (default http://localhost:5173).

To serve the production build in nginx instead (needs Docker, no secrets):

```bash
docker compose up --build
```

Then open http://localhost:8080. Stop with `docker compose down`.

Checks:

```bash
npm run lint && npx tsc -b && npm run test:coverage && npm run build
npx playwright install chromium   # first time only
npm run e2e
```

## Trade-offs and what I would do next

- The "fake checkout" is not implemented: no cart state, checkout flow or API. The cart, wishlist, user and add-to-cart buttons and the search box are static.
- Known visual typos in Tailwind classes (`justify between`, `max-x-7xl`, `flex-items-center`) and dead hero links (`/products`, `/offers`) were left to keep the look unchanged.
- Product cards are not keyboard-actionable elements; there is nothing to activate yet.
- Next: cart state with a simulated checkout, product search that filters the list, generated product data from a typed fixture or API, a Lighthouse run.
- Dev-tool advisories reported by `npm audit` are in the ESLint toolchain and were not upgraded this run.

## Release

v1.0.0. CI: GitHub Actions was unavailable at release time; release gated by local checks on 2026-12-02.

## Pull request history

The written trail of every merged pull request is in [docs/pr-history.md](docs/pr-history.md).

## Author

**Juan Escobar**

- Portfolio: https://juanescobar.vercel.app
- GitHub: https://github.com/juanescobarSV
- LinkedIn: https://www.linkedin.com/in/juanescobarsv/
- Other projects (all public):
  - https://github.com/juanescobarsv/agent-orchestrator
  - PR Review Copilot (pull request review tool): https://github.com/juanescobarsv/pr-review-copilot
  - Churn Radar (customer churn analytics): https://github.com/juanescobarsv/churn-radar
  - https://github.com/juanescobarsv/field-copilot-mobile
  - https://github.com/juanescobarsv/mcp-gateway
  - TeamBoard (team work-management SaaS): https://github.com/juanescobarsv/teamboard-saas
  - https://github.com/juanescobarsv/validated-todo-list
  - https://github.com/juanescobarsv/rick-and-morty-registry
  - https://github.com/juanescobarsv/kanban-graphql-board
