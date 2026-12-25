# Storefront with Fake Checkout

[![CI](https://github.com/juanescobarsv/storefront-fake-checkout/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/juanescobarsv/storefront-fake-checkout/actions/workflows/ci.yml)

> Public repository. Live demo: https://storefront-fake-checkout.vercel.app (public). The checkout is fake: no payment is taken and nothing is sent.

![Demo: paging through the Featured Products carousel, adding two products to the cart, filling in the fake checkout and reaching the fake order confirmation](docs/demo.gif)

> **Portfolio:** this is one of ten projects. Case studies, architecture diagrams and proof for all of them: https://juanescobar.vercel.app

Static fallback: [home screenshot](docs/screenshots/home.png) · [products screenshot](docs/screenshots/products.png) · [checkout screenshot](docs/screenshots/checkout.png).

## At a glance

- **What it is:** a single-page e-commerce storefront front end (ShopHere): sticky header with navigation and search field, a hero section, a "Featured Products" carousel, a cart and a fake checkout.
- **Problem it solves:** a practice storefront to explore responsive layout, cart state, form validation and test coverage for a shop UI, without touching real payments.
- **Key capabilities:** responsive carousel (1, 2, 3 or 4 products per page by viewport width) with arrows, wrap-around and pagination dots; sale price computed from list price and discount; search that filters the products; cart with quantities; fake checkout with validation, a declined-card path and an order confirmation; mobile navigation menu; header that compacts on scroll; labelled controls for assistive technology.
- **Tech stack:** React 19, TypeScript (strict), Vite, Tailwind CSS 4, react-icons, Vitest, Testing Library, Playwright, ESLint, Prettier, npm.
- **Results (measured 2026-12-24; reproduce with `npm run test:coverage` and `npm run e2e`):** 66 unit tests passing; 100% statement, branch, function and line coverage of `src`; 9 Playwright e2e tests passing against the production build; lint, typecheck and format check clean.
- **Status and version:** 1.1.0, 2026-12-24.
- **Data:** synthetic. Eight hard-coded products. The cart lives in memory and is lost on reload; nothing you type is stored or sent.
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
- Search box that filters the carousel by product name, with a message when nothing matches.
- Wishlist hearts that show their state, and cart and wishlist counters in the header.
- Cart: change quantities, remove products, see the total. Totals are computed in whole cents.
- Fake checkout, labelled as fake on every step: delivery form with inline errors, a choice between an approved and a declined test card (there is no card form), and an order confirmation.
- The browser Back and Forward buttons step through shop, cart, checkout and confirmation; the cart and the form keep what is in them.
- Hero section with headline and two calls to action.

## Screenshots

![Home page: ShopHere header with search and navigation, and the hero section with the headline "Discover the Best Deals on Top Products"](docs/screenshots/home.png)

![Featured Products carousel showing products with sale prices, discount badges and star ratings](docs/screenshots/products.png)

![Fake checkout page: a notice that this is a demo, the delivery form with sample details and the order summary](docs/screenshots/checkout.png)

Regenerate the GIF and screenshots from the production build, with all external requests blocked, using `npm run demo:gif` (needs `npx playwright install chromium` once).

## Architecture

```mermaid
flowchart LR
  main[main.tsx] --> App
  App --> Header
  App --> Hero
  App --> Products
  App --> Footer
  App -->|cart lines| Cart
  App -->|cart lines| Checkout
  Checkout -->|valid details, approved card| App
  App -->|order| Confirmation
  App --> Rules[checkout.ts: cart maths and validation]
  Checkout --> Rules
  Products -->|hard-coded list| Data[products.ts]
  Products -->|window resize| Pager[page size and slide state]
```

There is no backend or API. `App` owns the cart, the wishlist and the delivery details, and reads the current view from the URL hash ([ADR-007](docs/decisions.md)); the carousel keeps its own local state. Decisions are in [docs/decisions.md](docs/decisions.md).

## Key decisions: why X over Y

- **Keep the original design over adopting a shared design system:** the look follows an external design brief ([ADR-001](docs/decisions.md)).
- **Keep npm over switching to pnpm:** the repo already had a lockfile and nothing needed pnpm ([ADR-002](docs/decisions.md)).
- **Vitest 5 with jest-dom 8 over staying on Vitest 3:** Vitest 3 and its tooling carried the last open `npm audit` advisories ([ADR-003](docs/decisions.md)).
- **No card form over a mock one:** a page that asks for card numbers could collect real ones by mistake, so the payment step only picks an outcome ([ADR-006](docs/decisions.md)).
- **Network-free e2e over live-service tests:** the Playwright spec aborts every non-local request ([ADR-004](docs/decisions.md)).

## Tech stack

- **UI:** React 19.3, Tailwind CSS 4.3 (via `@tailwindcss/vite`), react-icons 5.7
- **Language and build:** TypeScript 5.9 (strict), Vite 6.4
- **Testing:** Vitest 5 with v8 coverage, Testing Library, Playwright 1.66
- **Quality:** ESLint 9, Prettier 3
- **Package manager:** npm (versions from `package-lock.json`)

## Quality

| Metric                | Value (from real runs, 2026-12-24)                                                                    |
| --------------------- | ----------------------------------------------------------------------------------------------------- |
| Unit tests / coverage | 66 passing; 100% statements, branches, functions, lines (`npm run test:coverage`, 80% floor enforced) |
| e2e                   | 9 Playwright tests on the production build, all external requests aborted (`npm run e2e`)             |
| Lint / format / types | `npm run lint`, `npm run format:check`, `npx tsc -b` all clean                                        |
| Lighthouse            | mobile accessibility 100, performance about 95 (local, 2026-12-02, before the checkout was added)     |
| CI                    | `.github/workflows/ci.yml` runs all of the above on every pull request and push to `main`.            |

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

- The cart is not saved: a reload empties it. That keeps the promise that nothing is stored.
- Product cards are not links; there is no product page.
- Next: a Lighthouse run that covers the checkout.
- `npm audit` reports no advisories (2026-12-24). Major upgrades still open: Vite 8 with `@vitejs/plugin-react` 6, and ESLint 10.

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
