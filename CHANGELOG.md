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
- **Verification:** `npm run build` (`tsc --noEmit && vite build`) + Husky pre-commit (`oxlint` + `oxfmt --check .`).
- **Commit:** `chore: install react-router and record architectural decisions`
- **TODO:** update `index.html` metadata/fonts and add `src/styles/tokens.css` + `src/styles/base.css`.

## 2026-12-19 — Metadata, fonts, design tokens & base CSS

- **Did:** Updated `index.html` with meta description and Google Fonts. Added `src/styles/tokens.css` and `src/styles/base.css` (reset, typography).
- **Options considered:** Installing a CSS framework/component library vs modular semantic CSS custom properties.
- **Decision & justification:** Modular CSS avoids unnecessary dependencies and aligns with the assignment's no-component-library rule.
- **Concepts explained:** CSS custom properties as design tokens, keyboard focus rings, and tabular numerals for numeric alignment.
- **Verification:** `npm run build` (`tsc --noEmit && vite build`) + Husky pre-commit (`oxlint` + `oxfmt --check .`).
- **Commit:** `style: add metadata, fonts, design tokens, and base styles`
- **TODO:** add `src/types/character.ts` and `src/api/rickAndMorty.ts`.

## 2026-12-20 — Character types & Rick and Morty API client

- **Did:** Added strict domain types (`src/types/character.ts`) and fetch client (`src/api/rickAndMorty.ts`) with `fetchCharacters`, `fetchCharacterById`, `ApiError`, `isAbortError`, `AbortSignal` support, and mapping list `404` responses to `null`.
- **Options considered:** TypeScript `enum` vs string literal union types.
- **Decision & justification:** Used string literal unions (`erasableSyntaxOnly: true` in `tsconfig.json`) and explicit `import type` (`verbatimModuleSyntax: true`).
- **Concepts explained:** Race-condition cancellation with `AbortController` and distinguishing empty search results (`404` on `/character`) from server/network errors.
- **Verification:** `npm run build` (`tsc --noEmit && vite build`) + Husky pre-commit (`oxlint` + `oxfmt --check .`).
- **Commit:** `feat: add character types and Rick and Morty API client`
- **TODO:** add URL query and pagination utilities (`src/utils/catalogParams.ts`).

## 2026-12-20 — Step 4: URL query & pagination utilities

- **Did:** Created `src/utils/catalogParams.ts` with `DEFAULT_PAGE`, `parsePageParam`, `buildCatalogSearch`, `parseCatalogParams`, `parseCharacterId`, and `getPaginationRange`.
- **Options considered:** Parsing URL params inline inside page components vs pure helper functions.
- **Decision & justification:** Pure helpers guarantee canonical `?page=1` normalization, strict positive-integer validation (rejecting `0`, negative numbers, and non-numeric IDs), and simple unit testing.
- **Concepts explained:** Keeping the URL as the single source of truth via canonical query serialization and computing compact pagination ranges with ellipses.
- **Verification:** `npm run build` (`tsc --noEmit && vite build`), `npm run lint` (`oxlint`), `npm run format` (`oxfmt --check .`).
- **Commit:** `feat: add URL query and pagination utilities` (separate log commit: `docs: log step 4 URL utilities in CHANGELOG`).
- **TODO:** add shared `AppLayout`, `LoadingIndicator`, `StateMessage`, and `src/styles/layout.css`.
