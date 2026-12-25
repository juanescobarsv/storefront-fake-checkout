# Build log

## Baseline (2026-12-02, before any change)

Installed with the public registry (`npm ci`, Node 22.23.4, npm 10.9.9). Lockfile URLs are all registry.npmjs.org.

Real stack from the lockfile: React 19.1.0, react-dom 19.1.0, react-icons 5.5.0, Tailwind CSS 4.1.6 (`@tailwindcss/vite` 4.1.6), Vite 6.3.5, TypeScript 5.8.3, ESLint 9.26.0, `@vitejs/plugin-react` 4.4.1. Package manager: npm (ADR-002).

| Check                      | Result                                                                            |
| -------------------------- | --------------------------------------------------------------------------------- |
| `npm run lint`             | passes                                                                            |
| `tsc -b` / `npm run build` | **fails**: TS6133 unused `React` import in 4 files                                |
| tests                      | none existed                                                                      |
| `npm audit`                | moderate/high advisories in dev tooling only (eslint chain); not touched this run |

README claims vs code: the README was the untouched Vite template text. It makes no product claims, but it also says nothing true about the project. The code is a single-page storefront UI (header, hero, a product carousel) with hard-coded data. There is **no cart state, no checkout flow, no API or network call**. The cart, wishlist and user buttons and the search box are static.

Known defects found (not fixed in the tests PR): `"sroll"` typo means the header never shrinks on scroll; icon-only buttons without accessible names, a duplicate `Wishlist` label on the cart button, unlabeled search input and pagination dots; Tailwind typos (`justify between`, `max-x-7xl`, `flex-items-center`, `*:rounded-full`); dead links `/products` and `/offers` in the hero; commented-out imports and unused assets.

## Decisions

- ADR-001: keep the original design (it follows an external design brief). No Precision Console restyle.
- ADR-002: keep npm as the package manager.
- ADR-003: Vitest 3 rather than 4: `@testing-library/jest-dom` 8 needs Vitest 5, and npm's resolver crashed (`edgesOut`) on the Vitest 4 combination. jest-dom 6 and Vitest 3 install cleanly.

## polish/types-hygiene (2026-12-02)

Prettier + eslint-config-prettier, `Product` interface with the data hoisted out of the component, removed commented-out imports, fixed the `"sroll"` listener typo (the header now compacts on scroll as intended), accessible names for the search field, cart, wishlist and add-to-cart buttons and pagination dots (`aria-current`), `aria-expanded` on the menu toggle. The app has no GraphQL or network layer, so there are no operations to type. Left alone on purpose (visual): the Tailwind typos `justify between`, `max-x-7xl`, `flex-items-center`, `*:rounded-full`, and the dead hero links `/products` and `/offers`.

## polish/docs (2026-12-02)

README rewritten (sections that do not apply, such as evals, zero-config Docker demo and walkthrough, are omitted rather than padded), LICENSE, SECURITY.md, dependabot, llms.txt, CLAUDE.md, decisions (ADR-001..004). PR 3 (feature) skipped: the app has no API, so a search feature would be new behaviour, not an upgrade.

## polish/demo-gif (2026-12-02)

`npm run demo:gif` (`scripts/demo-gif.mjs`): builds, serves the production build, drives it with Playwright with external requests aborted, encodes frames with pinned `gifenc` and `pngjs`. Output: `docs/demo.gif` (10 frames, 7 s, 441 KB) and two 960x540 screenshots. The feature PR was skipped, so the UI is final.

## chore/docker-compose (2026-12-02)

`docker-compose.yml` and a multi-stage `Dockerfile` (node build, nginx serves `dist`), bound to 127.0.0.1:8080, no secrets. `.claude/` added to `.gitignore`. Verified with `docker compose up -d --build` and a curl (200).

## release/v1.0.0 (2026-12-02)

Merged #11 (docker-compose) and Dependabot #4, #6, #8, #10 after local gates; closed #7 (ESLint 10 fails lint) and #9 (jest-dom 8 vs Vitest 3). README release note added; gated locally, see ADR-005.

## PR: accessibility fixes (2026-12-02)

- Lighthouse mobile accessibility 90 to 100 (local static server, 3 runs, measured on this branch alone: performance 78, best practices 96, SEO 91, unchanged; the images PR handles performance).
- Badge contrast: red-500 became red-700 on the cart and wishlist count badges and the discount badge (5.49:1 and 6.42:1 against white).
- The Wishlist and Cart buttons now have accessible names that include the visible count; the search button and the carousel dots have 24 px targets. The Header test was updated for the new names.
- Not done: SEO meta description, cache headers and unused-JavaScript audits (out of scope).

## PR: images to WebP (2026-12-02)

- The nine images the app uses were resized to their display size and re-encoded as WebP (each under 65 kB); `dist` went from about 2.9 MB to about 0.5 MB. README and docs media are untouched.
- The hero image has explicit width and height and `fetchpriority="high"`; product images are lazy with explicit width and height. Tests pin these attributes.
- Lighthouse mobile on the production build (local static server, 3 runs): performance 78 to about 95, LCP 5.7 s to about 2.4 to 2.9 s; accessibility 90, best practices 96 and SEO 91 unchanged (the accessibility PR handles the first). Note: on mobile the LCP element is the hero paragraph, not the image, so the priority hint helps desktop mostly; the gain comes from the lighter files.
- Gates, local only (GitHub Actions is billing-blocked): lint, typecheck, unit tests, build, e2e.

## PR: fake checkout and audit fixes (2026-12-24)

- The repository was named after a checkout it did not have. It now has one: cart, delivery form with validation, approved or declined test card, confirmation. It is labelled as fake on every step. An e2e test asserts that the flow makes no network request and stores nothing.
- Dead controls: the search button scrolls to the products, the cart button opens the cart, the hearts show their state. The user button is gone and the wishlist icon is now a plain counter.
- Fixed the Tailwind typos left in earlier (`justify between`, `max-x-7xl`, `flex-items-center`, `*:rounded-full`).
- Page title, description and icon replaced the Vite template ones; `/vite.svg` was a 404.
- Removed 205 unused image files from `src/assets` (83 MB to 240 kB). They remain in the git history.
- `npm audit`: 30 advisories to 7, none in production dependencies. `tailwindcss` and its Vite plugin moved to dev dependencies.
- Internal agent protocol files removed. GitHub Actions runs again, so the notes that said otherwise are gone.

## PR: second audit pass, as a visitor (2026-12-24)

- The mobile menu closes when a link is followed, a search is submitted or the view changes. It used to stay open over the products, the cart and the confirmation.
- Placing an order clears the search, so "Back to the shop" lists every product again.
- A long unbroken name or city wraps on the confirmation page. At 390px it made the page scroll sideways.
- Tests: 50 unit, 7 e2e. The new tests failed before the fixes.

## Dependency update (2026-12-24)

- In-range updates, TypeScript 5.9, Vitest 3 to 5 and jest-dom 6 to 8. `npm audit`: 7 advisories to 0.
- Left for a separate change: Vite 8 with `@vitejs/plugin-react` 6, ESLint 10.

## PR: code review fixes (2026-12-24)

- On a phone, Next stopped working after a search or a rotation left fewer pages than the current one: the arrows counted from a hidden page number. They now count from the page on screen.
- The browser Back button left the site and emptied the cart. Each step now has a URL hash (ADR-007). The delivery form keeps its text when the visitor leaves the checkout and returns.
- An error message goes away once its field or the test card changes. Removing a product moves focus to the heading instead of dropping it.
- Prices are whole cents, so a half cent always rounds up.
- Tests that could not fail were replaced: rounding, filled stars, the second order number and every page of the phone carousel. Each of the four faults found by the review now fails a test.
- Tests: 66 unit, 9 e2e. The new behaviour tests failed before the fixes.

## Shorter demo GIF (2026-12-24)

- `docs/demo.gif` runs 9.86 s instead of 11.9 s: the same 17 frames at 580 ms each instead of 700 ms.
