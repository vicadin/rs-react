# Decision log — Mini-shop (Task 3)

## 2026-12-27 — Inspect repository & record architectural decisions

- **Did:** Inspected the starter repository (`package.json`, `tsconfig.json`, `vite.config.ts`, `.oxlintrc.json`, `.oxfmtrc.json`, `playwright.config.ts`, `vitest.setup.ts`), verified base branch `state-management`, and created the working branch `state-management_stepwise` (rename to `state-management_<github-account>` before pushing). Recorded all four mandatory decision points prior to implementation.
- **Options considered:**
  - Decision 1 (State library): Redux Toolkit (→ RTK Query in Task 4) vs Zustand (→ TanStack Query in Task 4).
  - Decision 2 (Store structure): Separate stores (`useProductsStore`, `useCartStore`) vs single combined store with slices; normalized `Record<number, number>` (`productId -> quantity`) + pure derived selectors vs snapshot cart items.
  - Decision 3 (Context vs. store): Application theme in React Context API vs putting theme in the store; cart/products in dedicated store vs Context.
  - Decision 4 (E2E scope & structure): 4 core journeys only vs core + remove/reload/empty state; single `shop.spec.ts` vs feature-grouped specs; inline accessible locators vs Page Objects.
- **Decision & justification:**
  1. **Zustand** — selected by the user (without custom written phrasing yet; trade-off acknowledged: lower boilerplate and built-in selective subscriptions without `<Provider>`, paired with TanStack Query in Task 4, whereas RTK enforces stricter slice/reducer conventions and includes Immer and RTK Query).
  2. **Separate stores + normalized cart map + pure derived selectors** (delegated by user: "выбери оптимальную структуру и опиши это решение в логах") — `useProductsStore` stays isolated for effortless Task 4 migration to TanStack Query, only `useCartStore` persists to `localStorage`, storing only `productId -> quantity` prevents stale prices/totals, and pure selector functions enable narrow subscriptions.
  3. **Theme in Context API, products & cart in Zustand** (confirmed by user) — theme changes rarely and applies globally (`document.documentElement.dataset.theme` updated inside `useEffect`), while cart changes frequently and benefits from selective subscriptions.
  4. **Core + extras, feature-grouped specs, inline accessible locators** (delegated by user: "сделай как оптимальнее") — `e2e/cart.spec.ts`, `e2e/navigation.spec.ts`, `e2e/theme.spec.ts` covering add, quantity change, remove, empty cart, navigation persistence, reload persistence, and theme switching using accessible selectors (`getByRole`, `getByLabel`, `getByText`).
- **Concepts explained:** How state library choice shapes Task 4 server-state tooling; normalized state vs duplicated snapshots; why Context lacks native selective subscriptions; how accessible E2E locators avoid brittle selectors.
- **TODO:** Project setup verification (`zustand`, TypeScript, Oxlint, Oxfmt, Husky).

## 2026-12-27 — Metadata, fonts, dual-theme tokens & layout CSS

- **Did:** Updated `index.html` with Mini-Shop metadata and Google Fonts (`Fraunces`, `Plus Jakarta Sans`, `IBM Plex Mono`). Imported global stylesheet in `src/main.tsx` and added dual-theme design tokens (`:root` and `:root[data-theme='dark']`), resets, focus rings, and responsive layout styles in `src/index.css`.
- **Options considered:** Installing Tailwind CSS or a component library vs plain semantic CSS with custom properties.
- **Decision & justification:** Plain semantic CSS keeps the starter dependency footprint minimal, obeys the no-component-library rule, and cleanly separates visual theme variables from React state.
- **Concepts explained:** Using `data-theme` CSS custom properties for light/dark parity, `tabular-nums` for aligned prices/quantities, accessible focus outlines, and `prefers-reduced-motion` support.
- **TODO:** Add `ThemeContext` provider (`src/context/ThemeContext.tsx`) that toggles `data-theme` inside `useEffect`.

## 2026-12-27 — Shop domain types

- **Did:** Added shared TypeScript types in `src/types/shop.ts` (`ProductCategory`, `FilterCategory`, `AppView`, `Theme`, `LoadStatus`, `Product`, `CartItemsMap`, `CartLine`).
- **Options considered:** TypeScript `enum` vs string literal union types.
- **Decision & justification:** Used string literal unions to comply with `erasableSyntaxOnly: true` in `tsconfig.json` and explicit `import type` (`verbatimModuleSyntax: true`).
- **Concepts explained:** Modeling normalized cart state (`Record<number, number>`) separately from derived display lines (`CartLine`).
- **TODO:** Add deterministic local product catalog and bundled studio images.

## 2026-12-27 — Local product catalog & bundled images

- **Did:** Added deterministic local catalog (`src/data/products.json`) with 6 products and mapped static ES imports for studio photographs (`src/data/productImages.ts`, `src/assets/images/*`).
- **Options considered:** External FakeStore API vs local deterministic `products.json`.
- **Decision & justification:** Used local JSON with Vite-bundled ES imports so images never break offline, builds remain self-contained, and unit/E2E tests stay deterministic.
- **Concepts explained:** Static ES imports allow Vite to fingerprint and emit assets into `dist/assets/` cleanly across dev, preview, and static hosting.
- **TODO:** Implement Zustand stores (`useProductsStore`, `useCartStore`) and derived cart selectors.

## 2026-12-27 — Zustand stores & derived cart selectors

- **Did:** Added isolated `src/store/useProductsStore.ts` (catalog + category filter), `src/store/useCartStore.ts` (immutable `addItem`, `removeItem`, `updateQuantity`, `clearCart`), pure derived selectors in `src/store/cartSelectors.ts`, and unit tests (`src/store/useProductsStore.test.ts`, `src/store/useCartStore.test.ts`).
- **Options considered:** Single combined store vs separate stores; storing precomputed totals in state vs deriving them via selectors; mutating state directly vs shallow-copied immutable updates.
- **Decision & justification:** Kept products isolated for easy Task 4 migration to TanStack Query, stored only `productId -> quantity` to avoid stale totals, and returned unchanged state references on no-ops to prevent extra re-renders.
- **Concepts explained:** Immutable updates, referential equality in Zustand subscriptions, input guards for invalid IDs/decimals/`NaN`, and pure derived selectors.
- **TODO:** Add `ThemeContext` provider (`src/context/ThemeContext.tsx`) with `useEffect` attribute sync.

## 2026-12-28 — ThemeContext provider with useEffect attribute sync

- **Did:** Added `src/context/ThemeContext.tsx` exporting `ThemeProvider`, `useTheme`, and `THEME_STORAGE_KEY`. Initializes theme safely from `localStorage` (defaulting to `'light'`), toggles between `'light'` and `'dark'`, persists changes, and updates `document.documentElement.dataset.theme` solely inside `useEffect`.
- **Options considered:** Storing theme inside Zustand alongside cart state vs isolating theme in React Context API.
- **Decision & justification:** Kept theme exclusively in React Context API per assignment requirement and architectural boundary: theme changes rarely and affects the entire app, while keeping it separate from the store preserves clear separation of concerns.
- **Concepts explained:** Memoizing context value with `useMemo` and callbacks with `useCallback`, throwing a clear error when `useTheme` is called outside `ThemeProvider`, and confining direct DOM attribute updates strictly to `useEffect`.
- **TODO:** Build `Header`, `ProductCard`, and `ProductList` components.

## 2026-12-28 — Header, ProductCard & ProductList components

- **Did:** Added `src/components/Header.tsx` (navigation links, Context-based theme toggle button, and cart trigger subscribed only to total quantity), `src/components/ProductCard.tsx` (memoized card with per-product selective subscription, image fallback, and add/stepper controls), and `src/components/ProductList.tsx` (hero heading, semantic `<fieldset>` category filters, and responsive product grid).
- **Options considered:** Passing cart props down from `App` vs subscribing inside each component with Zustand selectors; leaving `ProductCard` unmemoized vs wrapping in `React.memo`.
- **Decision & justification:** Used narrow selectors (`selectItemQuantity(state.items, product.id)` and `selectCartTotalQuantity(state.items)`) together with `React.memo` on `ProductCard` so changing one item's quantity does not re-render unrelated product cards.
- **Concepts explained:** Selective subscriptions in Zustand, avoiding prop drilling, semantic HTML (`<fieldset>` instead of `role="group"`), accessible button labels, and graceful image error fallbacks.
- **TODO:** Add `CartFlyout`, `CartPage`, `AboutPage`, and wire everything in `src/App.tsx`.

## 2026-12-28 — CartFlyout, CartPage & App navigation

- **Did:** Added `src/components/CartFlyout.tsx` (semantic `<dialog open>` slide-over summary showing distinct items, total quantity, total price, quantity steppers, item removal, clear cart, and Escape/backdrop close), `src/components/CartPage.tsx` (full cart view with sticky order summary and empty state), and wired `ThemeProvider`, `Header`, Catalog/Cart view switching, and `CartFlyout` in `src/App.tsx`. Removed the extra `AboutPage` to keep only the required views (`Catalog` and `Cart`).
- **Options considered:** Adding an informational `About` page vs keeping strictly `Catalog` and `Cart` views with a persistent `CartFlyout`.
- **Decision & justification:** Keeping only `Catalog` and `Cart` matches the assignment scope cleanly without extra pages; cart persistence across navigation is still verified between `Catalog` and `Cart` as well as via `CartFlyout`.
- **Concepts explained:** Using semantic `<dialog open>` instead of `<aside role="dialog">`, handling `Escape` cleanly via `useEffect` listener cleanup, and deriving totals on demand from `useCartStore` + `useProductsStore`.
- **TODO:** Add `localStorage` persistence with safe payload sanitization to `useCartStore` and persistence tests.

## 2026-12-28 — Cart persistence in localStorage

- **Did:** Wrapped `useCartStore` with Zustand `persist` middleware (`mini-shop-cart`), added `createSafeStorage` for restricted/quota storage errors, implemented `sanitizeCartItems` to discard invalid IDs/quantities during `merge`, and expanded `src/store/useCartStore.test.ts` with persistence, sanitization, and corrupted-JSON rehydration tests.
- **Options considered:** Manual `useEffect` subscription syncing `localStorage` vs Zustand's built-in `persist` middleware with `partialize` and custom `merge`.
- **Decision & justification:** `persist` middleware keeps persistence inside the store layer (no synchronization bugs in components), persists only `items` via `partialize` (never actions or catalog data), and safely ignores malformed stored JSON.
- **Concepts explained:** Hydrating and validating untrusted client storage (`localStorage`), keeping storage writes out of React render paths, and testing `useCartStore.persist.rehydrate()` deterministically.
- **TODO:** Add `ThemeContext` and Mini-Shop UI integration unit tests and verify coverage thresholds.

## 2026-12-28 — ThemeContext & Mini-Shop UI unit tests with coverage

- **Did:** Added `src/context/ThemeContext.test.tsx` (default light theme, toggle/explicit set, restoring saved theme, ignoring invalid storage values, throwing outside `ThemeProvider`) and `src/App.test.tsx` (catalog rendering, category filtering, add/quantity/remove/clear flows, CartFlyout sync and Escape close, navigation persistence between Catalog and Cart, empty states, and theme toggle). Verified coverage with `vitest run --coverage`.
- **Options considered:** Snapshot tests vs observable behavior tests using React Testing Library and `userEvent`.
- **Decision & justification:** Tested real user interactions with accessible queries (`getByRole`, `within`) so tests stay resilient to markup refactoring and directly verify accessibility labels.
- **Concepts explained:** Isolating tests with `localStorage.clear()` and store resets in `beforeEach`, silencing expected `console.error` output in the missing-provider boundary test, and enforcing coverage thresholds via `vitest` V8 provider.
- **Coverage:** 4/4 test files passed (20/20 tests) — Statements **94.20%** (≥80%), Branches **93.00%** (≥50%), Functions **90.80%** (≥50%), Lines **93.54%** (≥80%).
- **TODO:** Add feature-grouped Playwright E2E specs (`e2e/cart.spec.ts`, `e2e/navigation.spec.ts`, `e2e/theme.spec.ts`) and run them against the built preview server.

## 2026-12-28 — Feature-grouped Playwright E2E specs

- **Did:** Added `e2e/cart.spec.ts` (empty cart state, add item, change quantity, remove item, reload persistence), `e2e/navigation.spec.ts` (cart persists across Catalog and Cart views), and `e2e/theme.spec.ts` (light/dark toggle and reload persistence). Built the production bundle and executed all four journeys headlessly in Chromium against `vite preview --port 4173` with zero page errors.
- **Options considered:** Single combined spec file vs feature-grouped specs; Page Object helpers vs inline accessible locators.
- **Decision & justification:** Feature-grouped specs keep failures isolated and readable, while inline accessible locators (`getByRole`, `exact: true` where labels overlap, `getByTestId` for numeric summaries) avoid premature abstraction.
- **Concepts explained:** Testing the production preview build rather than only the dev server, clearing `localStorage` before each test for deterministic isolation, and resolving strict-mode Playwright locator collisions with `exact: true`.
- **Verification:** `oxfmt e2e/` clean; `oxlint` 0 errors (11 warnings); `vite build` succeeded (317ms); 4/4 headless Chromium journeys passed via `/ms-playwright/chromium_headless_shell-1247` (since Playwright 1.63 defaults to revision 1243; `playwright.config.ts` left untouched).
- **TODO:** Add `README.md` with the Context-vs-Zustand rationale and run final verification checks.
