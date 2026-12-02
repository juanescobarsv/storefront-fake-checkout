# Build log

## Baseline (2026-12-02, before any change)
Installed with the public registry (`npm ci`, Node 22.23.4, npm 10.9.9). Lockfile URLs are all registry.npmjs.org.

Real stack from the lockfile: React 19.1.0, react-dom 19.1.0, react-icons 5.5.0, Tailwind CSS 4.1.6 (`@tailwindcss/vite` 4.1.6), Vite 6.3.5, TypeScript 5.8.3, ESLint 9.26.0, `@vitejs/plugin-react` 4.4.1. Package manager: npm (ADR-002).

| Check | Result |
|---|---|
| `npm run lint` | passes |
| `tsc -b` / `npm run build` | **fails**: TS6133 unused `React` import in 4 files |
| tests | none existed |
| `npm audit` | moderate/high advisories in dev tooling only (eslint chain); not touched this run |

README claims vs code: the README was the untouched Vite template text. It makes no product claims, but it also says nothing true about the project. The code is a single-page storefront UI (header, hero, a product carousel) with hard-coded data. There is **no cart state, no checkout flow, no API or network call**, although the registry showcases `cart-state` and `checkout-flow`. The cart, wishlist and user buttons and the search box are static. Registry `ideas`, `polish_prs` and `live_url` were copied from another project and do not apply here.

Known defects found (not fixed in the tests PR): `"sroll"` typo means the header never shrinks on scroll; icon-only buttons without accessible names, a duplicate `Wishlist` label on the cart button, unlabeled search input and pagination dots; Tailwind typos (`justify between`, `max-x-7xl`, `flex-items-center`, `*:rounded-full`); dead links `/products` and `/offers` in the hero; commented-out imports and unused assets.

## Decisions
- ADR-001: keep the original design (it follows an external design brief). No Precision Console restyle.
- ADR-002: keep npm as the package manager.
- ADR-003: Vitest 3 rather than 4: `@testing-library/jest-dom` 8 needs Vitest 5, and npm's resolver crashed (`edgesOut`) on the Vitest 4 combination. jest-dom 6 and Vitest 3 install cleanly.

## Branch ledger
| Branch | PR | State |
|---|---|---|
| polish/tests-ci | pending | in progress |
