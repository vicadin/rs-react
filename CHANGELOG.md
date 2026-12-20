# Decision log — Character Catalog (Task 2)

## 2026-12-19 — Install React Router & record architectural decisions

- **Did:** Created working branch `routing_vicadin` from `routing` (GitHub: `vicadin`) and installed `react-router`.
- **Options considered:**
  - Decision 1 (Router): React Router vs TanStack Router.
  - Decision 2 (React Router mode): Declarative mode (`<BrowserRouter>` / `<Routes>`) vs Data mode (`createBrowserRouter` + `<RouterProvider>`).
  - Decision 3 (URL schema): Query-only (`/?page=2&search=rick&details=1`) vs path-only (`/:page/:id`) vs hybrid (`/characters?page=1&search=rick` and `/characters/:id?page=1&search=rick`).
  - Decision 4 (E2E strategy): Single spec vs feature-grouped specs; inline assertions vs full Page Objects; mocked network (`page.route()`) vs live API.
- **Decision & justification:** Delegated by user ("нет. ты исполнитель"). Selected:
  1. **React Router** (`react-router`) — optimal for _this_ assignment because:
     - **Lower setup complexity:** a single unified package with plain `RouteObject[]` configuration — no route-tree codegen, extra Vite plugin, or schema library required for just 4 routes (`/`, `/characters`, `/characters/:id`, `/about`, `*`).
     - **Direct alignment with task requirements:** nested layout and master-detail views map directly to `<Outlet />`, and dynamic `:id` params + `useSearchParams` cover pagination, search, and detail state without extra abstractions.
     - **Straightforward testing:** `createMemoryRouter` makes Vitest + React Testing Library integration tests fast, isolated, and readable without extra router-mocking harnesses.
     - **Ecosystem & future flexibility:** widely documented standard that pairs cleanly with either Redux Toolkit/Zustand or TanStack Query in later modules.
     - _Trade-off acknowledged:_ search params (`?page=`, `?search=`) are validated manually via pure helpers (`catalogParams.ts`), whereas TanStack Router provides stronger compile-time typed search params out of the box (more beneficial in larger, multi-route apps).
  2. **Data mode** (`createBrowserRouter` + `<RouterProvider>`) for clear route configuration and `createMemoryRouter` unit testability.
  3. **Hybrid URL schema** (`/characters?page=1&search=...` and `/characters/:id?page=1&search=...`) so `?page=1` is always present, details use a dynamic route parameter via `<Outlet />`, pagination/search survive open/close/reload, and unknown nested paths hit `404`.
  4. **Feature-grouped Playwright specs with `page.route()` API mocking** (`catalog`, `details`, `search`, `routing`) and a small helper for repeatable headless tests against the built preview app.
- **Concepts explained:** How router selection shapes data/query tooling; trade-offs between React Router and TanStack Router (setup overhead vs compile-time search-param typing); query/path/hybrid URL schemas; deterministic E2E network interception.
- **TODO:** update `index.html` metadata/fonts and add `src/styles/tokens.css` + `src/styles/base.css`.

## 2026-12-19 — Metadata, fonts, design tokens & base CSS

- **Did:** Updated `index.html` with meta description and Google Fonts. Added `src/styles/tokens.css` and `src/styles/base.css` (reset, typography).
- **Options considered:** Installing a CSS framework/component library vs modular semantic CSS custom properties.
- **Decision & justification:** Modular CSS avoids unnecessary dependencies and aligns with the assignment's no-component-library rule.
- **Concepts explained:** CSS custom properties as design tokens, keyboard focus rings, and tabular numerals for numeric alignment.
- **TODO:** add `src/types/character.ts` and `src/api/rickAndMorty.ts`.

## 2026-12-20 — Character types & Rick and Morty API client

- **Did:** Added strict domain types (`src/types/character.ts`) and fetch client (`src/api/rickAndMorty.ts`) with `fetchCharacters`, `fetchCharacterById`, `ApiError`, `isAbortError`, `AbortSignal` support, and mapping list `404` responses to `null`.
- **Options considered:** TypeScript `enum` vs string literal union types.
- **Decision & justification:** Used string literal unions (`erasableSyntaxOnly: true` in `tsconfig.json`) and explicit `import type` (`verbatimModuleSyntax: true`).
- **Concepts explained:** Race-condition cancellation with `AbortController` and distinguishing empty search results (`404` on `/character`) from server/network errors.
- **TODO:** add URL query and pagination utilities (`src/utils/catalogParams.ts`).

## 2026-12-20 — Step 4: URL query & pagination utilities

- **Did:** Created `src/utils/catalogParams.ts` with `DEFAULT_PAGE`, `parsePageParam`, `buildCatalogSearch`, `parseCatalogParams`, `parseCharacterId`, and `getPaginationRange`.
- **Options considered:** Parsing URL params inline inside page components vs pure helper functions.
- **Decision & justification:** Pure helpers guarantee canonical `?page=1` normalization, strict positive-integer validation (rejecting `0`, negative numbers, and non-numeric IDs), and simple unit testing.
- **Concepts explained:** Keeping the URL as the single source of truth via canonical query serialization and computing compact pagination ranges with ellipses.
- **TODO:** add shared `AppLayout`, `LoadingIndicator`, `StateMessage`, and `src/styles/layout.css`.

## 2026-12-20 — Shared AppLayout & UI state components

- **Did:** Added `src/components/LoadingIndicator.tsx`, `src/components/StateMessage.tsx`, `src/components/AppLayout.tsx` (3-zone header with `Link`/`NavLink`, `<Outlet />`, footer), and `src/styles/layout.css`.
- **Options considered:** Repeating header/footer per page vs a single layout route rendering child routes via `<Outlet />`.
- **Decision & justification:** Used a shared layout route so navigation persists across route changes and active link highlighting works cleanly via `NavLink` (`aria-current="page"`).
- **Concepts explained:** Layout routes with `<Outlet />`, accessible live regions (`role="status"` / `role="alert"`), and keeping all navigation inside React Router APIs.
- **TODO:** add `src/pages/AboutPage.tsx`, `src/pages/NotFoundPage.tsx`, and `src/styles/pages.css`.

## 2026-12-20 — About & 404 pages

- **Did:** Added `src/pages/AboutPage.tsx` (split into `AboutAuthorList` and `AboutPage` to stay under the 50-line function limit, with author `vicadin` and RS School React course link), `src/pages/NotFoundPage.tsx` (`404` page with link back to `/characters?page=1`), and `src/styles/pages.css`.
- **Options considered:** Inline fallback elements vs dedicated page modules.
- **Decision & justification:** Dedicated modules keep route configuration readable and ensure unknown routes never render regular catalog content.
- **Concepts explained:** Using a catch-all `*` route for unmatched paths and navigating back via React Router `<Link>`.
- **TODO:** add `CharacterCard`, `SearchForm`, `Pagination`, and `src/styles/catalog.css`.

## 2026-12-20 — CharacterCard, SearchForm & Pagination components

- **Did:** Added `src/components/CharacterCard.tsx` (unboxed metadata, image error fallback), `src/components/SearchForm.tsx` (semantic `<search>` landmark, submit and clear controls, key-based state reset), `src/components/Pagination.tsx` (split into `PageButtonList` and `Pagination` to keep functions under 50 lines), and `src/styles/catalog.css`.
- **Options considered:** `<form role="search">` and `useEffect`-driven input sync vs semantic `<search>` and keying `SearchForm` by URL query value.
- **Decision & justification:** Used semantic `<search>` to satisfy `jsx-a11y(prefer-tag-over-role)` and keyed `SearchForm` in parent to avoid `react(set-state-in-effect)` and cascading renders.
- **Concepts explained:** Semantic landmarks, key-based React state reset, `aria-current="page"`, and graceful image fallbacks.
- **TODO:** add `src/pages/CatalogPage.tsx`.

## 2026-12-20 — CatalogPage

- **Did:** Added `src/pages/CatalogPage.tsx`, split into `useCharactersQuery`, `CatalogHeader`, `CatalogResults`, and `CatalogPage` (each under 50 lines). Drives fetches strictly from URL params (`?page=&search=`), normalizes missing/invalid `?page=` via `<Navigate replace />`, cancels stale requests with `AbortController`, derives loading state from `requestKey`, resets pagination to page `1` on search changes, and renders `<Outlet />` beside the list for details.
- **Options considered:** Single monolithic page component vs extracting `useCharactersQuery` and `CatalogResults`; calling `setState({ status: 'loading' })` in `useEffect` vs deriving loading state via `requestKey`.
- **Decision & justification:** Small focused helpers keep every function under the 50-line lint rule, and `requestKey` derivation avoids `react(set-state-in-effect)` cascading renders.
- **Concepts explained:** Custom fetch hook with `AbortController`, URL as single source of truth, `<Navigate replace />` normalization, and split master-detail rendering through `<Outlet />`.
- **TODO:** Step 9 — add `src/pages/CharacterDetailPage.tsx`

## 2026-12-20 CharacterDetailPage

- **Did:** Added `src/pages/CharacterDetailPage.tsx`, split into `useCharacterDetail`, `DetailHeader`, `DetailFacts`, `DetailContent`, `CharacterDetailBody`, and `CharacterDetailPage` (each under 50 lines). Displays loading indicator while fetching, preserves `?page=&search=` in the `Close` link, handles invalid and nonexistent character IDs gracefully, supports retry on server errors, and provides portrait image error fallback.
- **Options considered:** Conditional modal inside `CatalogPage` vs nested route rendered through `<Outlet />`; storing image error flag as boolean vs tracking `failedImageId`.
- **Decision & justification:** Nested route matches the assignment's master-detail `<Outlet />` requirement; tracking `failedImageId` avoids resetting state inside `useEffect` when switching between characters.
- **Concepts explained:** Reading dynamic route param `:id` via `useParams`, preserving query params across `<Link>` open/close transitions, and keying error flags by entity ID.
- **TODO:** wire `src/router/routes.tsx`, `src/App.tsx`, and `src/main.tsx`.

## 2026-12-20 — Wire React Router Data mode routes & entry point

- **Did:** Added `src/router/routes.tsx` with `appRoutes: RouteObject[]` (`/` redirecting to `/characters?page=1`, `/characters` with nested `:id` child route, `/about`, and `*` catch-all `NotFoundPage`), updated `src/App.tsx` to render `<RouterProvider router={router} />` with `createBrowserRouter(appRoutes)`, and imported modular stylesheets in `src/main.tsx`.
- **Options considered:** Wrapping `App` in `<BrowserRouter>` (Declarative mode) vs `createBrowserRouter` + `<RouterProvider>` (Data mode).
- **Decision & justification:** Kept `appRoutes` as a plain exported `RouteObject[]` so production (`createBrowserRouter`) and unit tests (`createMemoryRouter`) share the exact same route definition.
- **Concepts explained:** Sharing route objects between browser and memory routers, nesting master-detail routes under `/characters`, and ensuring over-nested unknown paths fall through to `*` (`404`).
- **TODO:** add unit tests for URL helpers and API client

## 2026-12-20 — Unit tests for URL helpers & API client

- **Did:** Added `src/utils/catalogParams.test.ts` (5 tests covering page parsing, canonical normalization, search query serialization, character ID validation, and pagination ellipsis ranges) and `src/api/rickAndMorty.test.ts` (5 tests covering list fetch with search, `404`→`null`, server errors, single-character fetch/errors, and abort detection) with mocked `globalThis.fetch`.
- **Options considered:** Mocking API module functions vs spying on `globalThis.fetch`.
- **Decision & justification:** Spied on `globalThis.fetch` so the real URL construction, error mapping, and response parsing inside `rickAndMorty.ts` are tested directly with zero real network calls.
- **Concepts explained:** Pure-function unit testing and deterministic network stubbing via `vi.spyOn(globalThis, 'fetch')`.
- **TODO:** replace starter smoke test `src/App.test.tsx` with full routing/pagination/search/detail/About/404 integration tests and check coverage thresholds.

## 2026-12-21 — Integration tests for routing, pagination, search & details

- **Did:** Replaced the starter smoke test in `src/App.test.tsx` with 13 Vitest + React Testing Library integration tests using `createMemoryRouter(appRoutes)` and mocked `globalThis.fetch`. Covered `/` redirect, missing `?page=` normalization, pagination, search and clear flow, empty/error retry flows, master-detail open/close/loading, invalid/nonexistent IDs, image fallbacks, `AboutPage` (`vicadin` + RS School link), and `404` catch-all routes.
- **Options considered:** Testing components in isolation vs end-to-end integration tests with `createMemoryRouter`.
- **Decision & justification:** `createMemoryRouter` tests real route transitions, `<Outlet />` composition, and URL synchronization together without touching the network.
- **Concepts explained:** Using `createMemoryRouter` for Data-mode route tests and asserting user-visible behavior via Testing Library queries.
- **TODO:** configure Playwright (`playwright.config.ts`) and add E2E specs under `e2e/`.

## 2026-12-21 — API mock helper

- **Did:** Added `e2e/helpers/mockApi.ts` (split into `fulfillJson`, `handleDetailRoute`, `handleListRoute`, and `mockRickAndMortyApi` under 50 lines each).
- **Options considered:** Live Rick and Morty API in E2E tests vs deterministic `page.route()` mocking.
- **Decision & justification:** Mocked API routes keep E2E specs fast, repeatable, and resilient to external rate limits or downtime while still exercising the built SPA end-to-end.
- **Concepts explained:** Running Playwright against the production preview server (`webServer`) instead of the dev server and intercepting HTTP requests via `page.route()`.
- **TODO:** add E2E specs (`e2e/catalog.spec.ts`, `e2e/details.spec.ts`, `e2e/search.spec.ts`, `e2e/routing.spec.ts`) and run `npm run e2e`.

## 2026-12-21 Playwright E2E specs for all core user journeys

- **Did:** Added feature-grouped E2E specs under `e2e/`: `catalog.spec.ts` (pagination, URL sync, reload), `details.spec.ts` (open, loading indicator, reload, close preserving query params), `search.spec.ts` (search resetting to page 1, URL sync, reload restore, clear search with `{ name: 'Search', exact: true }`), and `routing.spec.ts` (About page with `vicadin` + RS School link, unknown route `404`, back to catalog).
- **Options considered:** One combined spec file vs separate feature specs.
- **Decision & justification:** Grouped specs by user journey so failures are isolated and easier to maintain as more tasks build on the app.
- **Concepts explained:** Using strict accessible locators (`exact: true` to distinguish `Search` from `Clear search`) and asserting both URL state and visible UI behavior.

## 2026-12-21 — Configure router `basename` from Vite `BASE_URL` for subpath deploy

- **Did:** Updated `src/App.tsx` to pass `{ basename: routerBasename }` derived from `import.meta.env.BASE_URL.replace(/\/+$/u, '') || '/'` into `createBrowserRouter(appRoutes, { basename: routerBasename })`. Removed the redundant `.github/workflows/deploy.yml` so the repository relies solely on the starter "Deploy course modules to Pages" workflow (which builds with `--base="${BASE_PATH%/}/$MODULE/"` and publishes to `https://vicadin.github.io/rs-react/routing/` with `site/404.html`).
- **Options considered:** Hardcoding `basename="/rs-react/routing"` vs deriving it from `import.meta.env.BASE_URL`; keeping a custom `deploy.yml` vs using the starter course deployment workflow.
- **Decision & justification:** Deriving `basename` from `import.meta.env.BASE_URL` keeps local development, Vitest, and Playwright working at `/`, while subpath GitHub Pages builds (`--base=/rs-react/routing/`) automatically match `/rs-react/routing/...` instead of falling through to the `404` catch-all route. Removing the extra `deploy.yml` prevents conflicting deployments to `github-pages`.
- **Concepts explained:** How Vite exposes `--base` via `import.meta.env.BASE_URL`, why React Router needs a matching `basename` when hosted under a repository subpath, and why stripping a trailing slash handles both `/rs-react/routing` and `/rs-react/routing/` cleanly.
- **TODO:** Push to `routing_vicadin` so the course workflow deploys to `https://vicadin.github.io/rs-react/routing/`, verify redirect to `/rs-react/routing/characters?page=1` plus reloads on `/characters/1?page=1`, `/about`, and an unknown route under `/rs-react/routing/`, then open the final Pull Request targeting `routing`.
