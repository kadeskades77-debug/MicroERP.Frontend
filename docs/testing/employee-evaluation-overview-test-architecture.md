# Employee Evaluation Overview — Test Architecture & Tool Selection

> **Status of this document:** Written from a read-only inspection of the repository
> (config, helpers, and test files). **No tests, type-checks, lints, or builds were
> executed in this pass** — nothing here is claimed to be "verified passing."
> Anything that could not be determined by reading alone is marked
> **"not verified in this pass."**

Scope: the test infrastructure under `src/test/`, the root `vitest.config.ts`, the
npm test scripts, and how the existing test files (primarily the Employee Evaluation
Overview feature) consume those helpers.

---

## 1. Vitest runner and configuration

All test configuration lives in a single root file: `vitest.config.ts`.

```ts
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    restoreMocks: true,
  },
});
```

Option-by-option meaning:

| Option | Value | Meaning |
| --- | --- | --- |
| `plugins` | `[react()]` | Uses `@vitejs/plugin-react` so JSX/TSX test files are transformed the same way as the app source (same pipeline as `vite dev`/`vite build`). |
| `test.environment` | `"jsdom"` | Each test file runs in a jsdom DOM (see §2). |
| `test.setupFiles` | `["./src/test/setup.ts"]` | Runs once per test file **before** the tests: registers jest-dom matchers, starts the MSW server, and wires global teardown (see §3). |
| `test.include` | `["src/**/*.{test,spec}.{ts,tsx}"]` | Discovery pattern: only `.test.ts(x)` / `.spec.ts(x)` files **inside `src/`** are collected. Tests at the repo root or in other folders would not run. |
| `test.restoreMocks` | `true` | Before each test, every mock created with `vi.spyOn` / `vi.fn` is restored (implementation and calls reset automatically). Tests do not need to manually restore spies. |

Notably **absent** (i.e., defaults apply — not verified beyond reading the config):

- No `globals: true` — test files import `describe`/`it`/`expect`/`vi` explicitly from `vitest`.
- No `coverage` configuration, no `test:coverage` script.
- No `css: false` / CSS-module handling, no `environmentOptions`, no per-file `// @vitest-environment` overrides anywhere in the current tests (not verified exhaustively beyond the five-plus-one files listed in §11).

## 2. jsdom environment

`environment: "jsdom"` gives every test file a browser-like global scope:

- `window`, `document`, `localStorage`, `sessionStorage` — the app's `safeStorage`
  helpers and `renderWithProviders`' language seeding rely on these real-ish storages
  (setup clears both after every test, §3).
- DOM APIs used by React Testing Library (`screen`, queries, events) and by MUI's
  rendering (layout-free but DOM-based).
- It is **not** a real browser: no real network (HTTP is intercepted by MSW in Node,
  §7), no real layout/paint, and `window.matchMedia` / `window.scrollTo` behavior is
  jsdom's limited implementation.

Why jsdom rather than the `node` environment: the units under test are React
components and hooks that mount into a DOM via React Testing Library; a plain `node`
environment has no `document`, so RTL could not render.

**Not verified in this pass:** whether every MUI/i18n feature used by the app
(e.g. `matchMedia` consumers) is exercised by the current tests — `src/test/setup.ts`
does **not** install a `matchMedia` or `scrollTo` polyfill, and none was needed by
the existing test files as written (inferred from reading only).

## 3. Global setup — `src/test/setup.ts`

Full responsibilities of `setup.ts` (22 lines), in execution order:

1. **jest-dom matchers** — `import "@testing-library/jest-dom/vitest";` extends the
   Vitest `expect` instance with DOM matchers (`toBeInTheDocument`,
   `toHaveTextContent`, `toHaveAccessibleName`, …). This is why tests can use those
   matchers without importing them.
2. **`beforeAll`** — `server.listen({ onUnhandledFrame: "error" })` starts the MSW
   interception server. The option name is **`onUnhandledFrame`** (MSW v3's option;
   the older `onUnhandledRequest` name does not exist in the installed `msw@3.0.7`
   types). Policy **`"error"`**: any HTTP request (or WebSocket frame) that no test
   handler covers **fails the test** instead of silently passing through. This is
   stricter than MSW's default (`warn`).
3. **`afterEach`** — four resets after **every** test:
   - `server.resetHandlers()` — removes handlers registered via `server.use(...)`
     during the test, so handlers never leak into the next test (the server is
     constructed with **no** default handlers, §7).
   - `cleanup()` — RTL unmounts the component tree rendered by `render`.
   - `localStorage.clear()` / `sessionStorage.clear()` — clears the seeded
     `appLanguage` and `accessToken` (§4, §6).
   - `invalidateFormatLanguage()` — resets the i18n format cache
     (`src/app/i18n/format`) so a language switch in one test cannot poison date/
     number formatting in the next.
4. **`afterAll`** — `server.close()` stops the MSW server when the test file finishes.

What setup.ts does **not** do (observed): no `matchMedia`/`ResizeObserver`/
`IntersectionObserver` polyfills, no global `fetch` patch (MSW handles that), no
`i18n` resource preloading, no environment-variable stubs.

## 4. RTL render helpers — `src/test/render.tsx`

The single render entry point is **`renderWithProviders(ui, options?)`**, an
**`async`** function (it must be awaited — it seeds authentication before rendering).

### Wrapper tree

```
MemoryRouter (initialEntries = [options.route ?? "/"])
└─ QueryClientProvider (client = options.queryClient ?? createTestQueryClient())
   └─ AppSettingsProvider            // app-level settings context (language, direction…)
      └─ TestThemeManager
         ├─ Emotion CacheProvider    // rtlCache when direction === "rtl", else ltrCache
         ├─ MUI ThemeProvider        // createAppTheme(direction, themeMode)
         │  ├─ CssBaseline (enableColorScheme)
         │  └─ SnackbarProvider      // app toasts
         │     └─ {children}
```

Routing is a **`MemoryRouter`** with `initialEntries=[route]` — tests simulate a URL
via `options.route` instead of a real browser history.

### `RenderTestOptions`

| Option | Default | Behavior |
| --- | --- | --- |
| `route` | `"/"` | Initial MemoryRouter entry. |
| `language` | `"en"` | Written to `localStorage.appLanguage`, then `invalidateFormatLanguage()` is called so the format cache picks it up. Accepts `"en" \| "ar"`. |
| `user` | — | If `permissions` is **not** given: `user === undefined` resolves to `null` (logged out); `user: null` explicitly also means logged out; an object means that user. |
| `permissions` | — | If defined (even `[]`), overrides `user`: builds `makeUser({ permissions })` (§5). This is the common case for permission tests. |
| `queryClient` | `createTestQueryClient()` | Tests that need custom query defaults pass their own client. |
| *(rest)* | — | Any other `RenderOptions` (`container`, `wrapper` is omitted by type) is forwarded to RTL's `render`. |

### Query client defaults — `createTestQueryClient()`

```ts
{ queries: { retry: false, refetchOnWindowFocus: false, gcTime: 0 } }
```

- `retry: false` / `retryDelay: 0`-style behavior: assertions about retry counts
  (§7) depend on hooks' own retry policies, not React Query's default 3 retries.
- `gcTime: 0`: no cache retention after unmount, keeping tests isolated.

Several tests (e.g. the two evaluation hooks tests) construct their own client with
the same options **plus `retryDelay: 0`** and pass it in.

### Return value

`TestRenderResult = RenderResult & { queryClient }` — the actual `QueryClient` is
attached so tests can call `queryClient.clear()` / inspect the cache.

### Auth seeding inside render

Before rendering: `await seedAuth(resolvedUser)` (§6) — so **every**
`renderWithProviders` call authenticates (or logs out) first.

## 5. Fixtures — `src/test/fixtures.ts`

Three factories (all pure functions, no I/O):

| Factory | Produces | Defaults |
| --- | --- | --- |
| `makeUser(overrides?)` | `CurrentUser` | `email: "tester@example.com"`, `fullName: "Test User"`, `roles: []`, `permissions: [permissions.employeeEvaluation.view]` — i.e. a user that can view the evaluation overview out of the box; pass `permissions: []` for the forbidden case. |
| `makePeriod(overrides?)` | `EvaluationPeriodDto` | `id: 1`, `name: "January 2026"`, `startDate: "2026-01-01"`, `endDate: "2026-01-31"`, `status: EvaluationPeriodStatus.Closed`, `isActive: false`. |
| `apiSuccess<T>(data)` | `ApiResult<T>` | `{ success: true, message: "", data }` — the app's envelope shape; error responses in tests hand-build `{ success: false, message, data: null }` with a status code. |

Permission keys come from `src/app/authorization` (`permissions.employeeEvaluation.view`
is the one used by current tests).

## 6. Authentication helpers — `src/test/auth.ts`

`seedAuth(user: CurrentUser | null): Promise<void>` simulates a session:

- **`user === null`** → `authStore.logout()` and return (unauthenticated render;
  `ProtectedRoute` will then redirect to `/login`).
- **Otherwise:**
  1. `writeSessionItem("accessToken", "test-access-token")` — writes a fake JWT into
     session storage via the app's safe-storage wrapper.
  2. `server.use(http.get("*/Auth/me", () => HttpResponse.json(apiSuccess(user))))` —
     registers a per-test MSW handler so the app's `GET /Auth/me` bootstrap call
     returns the given user.
  3. `await authStore.initializeAuth()` — runs the real auth-store bootstrap against
     that handler, so components observe a genuinely initialized store (not a stubbed
     context).

Because `afterEach` clears storage and `resetHandlers()` removes the `/Auth/me`
handler, authentication never leaks across tests.

## 7. MSW setup and usage — `src/test/server.ts`

```ts
import { setupServer } from "msw/node";
export const server = setupServer();
```

Observed facts:

- **No handlers directory exists.** Globs for `src/test/handlers/**`, `src/mocks/**`
  and `src/**/handlers*` return nothing; `setupServer()` is called with **zero**
  default handlers. There is no shared handler registry — every endpoint is mocked
  **inside the test that needs it**.
- **Lifecycle** is entirely in `setup.ts` (§3): `listen({ onUnhandledFrame: "error" })`
  → per-test `resetHandlers()` → `close()`.
- **Unhandled-request policy:** `onUnhandledFrame: "error"` — an unmocked request
  fails the test (MSW v3 option name; not `onUnhandledRequest`).

### How tests define handlers

Pattern: `import { server } from "<rel>/test/server"` then, **inside the test body**:

```ts
server.use(
  http.get("*/employee-evaluations/periods/latest-closed", () =>
    HttpResponse.json(apiSuccess(makePeriod())),
  ),
);
```

- Paths are written with a **wildcard origin** (`*/…`) so the handler matches
  regardless of the base URL configured in `src/services`.
- `server.use` prepends handlers for the current test only; `resetHandlers()` in
  `afterEach` removes them.

### Real examples from existing tests

| Test | What it does with MSW |
| --- | --- |
| `useLatestClosedEvaluationPeriod.test.tsx` | Counts handler invocations to assert retry policy: a 500 handler is hit **twice** (one retry), a 404 handler **once** (terminal), 200 resolves. |
| `useOverviewCoverage.test.tsx` | Captures `new URL(request.url).searchParams` inside the handler to assert query-param serialization (`year`, `period`, `month`); counts calls to assert `retry: false` (one call on 500) and `enabled: false` (zero calls). |
| `EmployeeEvaluationOverviewPage.test.tsx` | Mocks two endpoints (`latest-closed`, `overview/coverage`); uses an **async handler gated on a deferred promise** to hold the loading state and assert `aria-busy`, then releases it; swaps a 500 handler for a 200 handler mid-test to assert the Retry button recovers. |
| `src/test/auth.ts` | Registers the `*/Auth/me` handler used by every authenticated render. |
| `EvaluationOverviewCoverageCard.test.tsx` | No MSW at all — pure prop-driven component test (shows that MSW is optional when props are passed directly). |

`EmployeeEvaluationOverviewPage.test.tsx` and `permissionGate.test.tsx` show the two
assertion styles: `findBy*` with `{ timeout: 5000 }` for async settling, and
`queryBy*` + `not.toBeInTheDocument()` for absence.

## 8. npm test scripts

From `package.json`:

| Script | Command | Purpose |
| --- | --- | --- |
| `npm test` | `vitest run` | Single non-watch run of all matching test files (CI-style). |
| `npm run test:watch` | `vitest` | Watch mode for local development. |

There is no `test:coverage`, `test:ui`, or per-feature test script.

## 9. Installed testing tools and rationale

Versions below are the **semver ranges in `package.json`**; the versions physically
present in `node_modules` matched these ranges at inspection time (read from each
package's `package.json` — the suite itself was not executed).

| Tool | Declared range | Role / rationale (based on what is actually installed) |
| --- | --- | --- |
| `vitest` | `^5.1.1` | Test runner. **Why Vitest over Jest:** the project is a Vite app (`vite`, `@vitejs/plugin-react`, `"type": "module"`), and Vitest reuses the same Vite config and plugin pipeline — one transform pipeline for app and tests, native ESM/TS without Babel-Jest wiring, and a Jest-compatible `describe/it/expect` API so tests read like Jest tests. Jest would require a separate transform stack. |
| `jsdom` | `^31.0.1` | The `environment: "jsdom"` implementation. **Why jsdom over `node`:** React components need a DOM to render into for RTL; `node` env has no `document`. jsdom is the standard lightweight choice; Playwright/browser runners are not installed (see `docs/testing/browser-testing-checklist.md` for the separate manual browser checklist). |
| `@testing-library/react` | `^16.3.3` | Renders components and exposes `screen` queries. **Why RTL over Enzyme:** Enzyme is unmaintained and React-19-incompatible; RTL's philosophy (test what the user sees via accessible queries — `getByRole`, `findByText`) matches the a11y-focused assertions already used in these tests. |
| `@testing-library/dom` | `^10.4.2` | The underlying query engine RTL depends on (peer of RTL v16; also lets tests use `waitFor`/queries directly). |
| `@testing-library/jest-dom` | `^8.0.0` | Adds `toBeInTheDocument`, `toHaveTextContent`, `toHaveAccessibleName`, … to Vitest's `expect` (imported for its `/vitest` entry point in `setup.ts`). |
| `@testing-library/user-event` | `^14.6.13` | Realistic pointer/keyboard interaction (`userEvent.click`). Used for the Retry-button flows; RTL's `fireEvent` is not used in the current tests. |
| `msw` | `^3.0.7` | Network interception via `msw/node` `setupServer`. **Why MSW over nock:** MSW intercepts at the network layer with the app's real fetch/axios stack (no code under test is mocked), uses a declarative `http.get(path, resolver)` handler API, and the same handler style could transfer to browser-based runs. nock (not installed) patches Node's `http` module and doesn't cover browser-style code paths as cleanly. |
| `@tanstack/react-query` | `^5.102.8` (runtime dep) | Not a test tool per se, but the test architecture centers on it: `createTestQueryClient()` (§4) makes query behavior deterministic (`retry: false`, `gcTime: 0`) so tests can assert fetch counts and states. |
| `@vitejs/plugin-react` / `vite` | `^6.1.0` / `^8.2.2` | Shared with the app build; listed because `vitest.config.ts` depends on them. |

Not installed (observed absence, relevant to tool selection): Jest, Enzyme, nock,
supertest, Playwright/Cypress, `@vitest/coverage-*`.

## 10. Running a single test file

Usage guidance (command pattern — **not executed in this pass**):

```bash
npx vitest run <path-to-test-file>
```

Examples:

```bash
npx vitest run src/features/employee-evaluation/pages/EmployeeEvaluationOverviewPage.test.tsx
npx vitest run src/app/router/permissionGate.test.tsx
```

Notes:

- `run` (rather than bare `vitest`) performs a single non-watch execution, same as
  `npm test` but scoped by the path argument.
- Paths are matched against the `include` pattern (`src/**/*.{test,spec}.{ts,tsx}`),
  so a file outside `src/` will not be picked up.
- A test-name filter can be appended, e.g.
  `npx vitest run <file> -t "Retry"` (Vitest CLI `-t` flag; not verified in this pass).

## 11. Conventions and ownership

- **Test infrastructure is owned by the P0 window** (this window): everything under
  `src/test/` (`setup.ts`, `server.ts`, `render.tsx`, `fixtures.ts`, `auth.ts`) plus
  `vitest.config.ts` and the `test`/`test:watch` scripts in `package.json`.
  Feature windows should **not** modify these files; request changes through the P0
  window instead.
- **Feature tests belong to their feature windows**: test files live next to the code
  under test (colocated `*.test.tsx`), e.g.
  `src/features/employee-evaluation/**/**.test.tsx`. Feature windows own the content
  of those files (handlers they register via `server.use`, fixtures they build) but
  consume — not fork — the shared helpers.
- **Handler hygiene:** register MSW handlers inside the test body with `server.use`;
  never rely on them surviving `afterEach` (`resetHandlers()` runs automatically).
- **No default handlers:** do not expect a shared handlers module to exist; if one is
  ever introduced, it would be a P0-owned change to `server.ts` + `setup.ts`
  (not present today).
- **Async renders:** always `await renderWithProviders(...)` (auth seeding is async).
- **Test inventory at inspection time** (6 files, all under `src/`):
  1. `src/app/router/permissionGate.test.tsx` — `ProtectedRoute` / `RequirePermission` with `renderWithProviders` (`route`, `user`, `permissions`).
  2. `src/app/i18n/translations.parity.test.ts` — pure data test, no RTL/MSW; asserts EN/AR key-path parity and non-empty leaves.
  3. `src/features/evaluation-period/hooks/useLatestClosedEvaluationPeriod.test.tsx` — hook probe + MSW retry-count assertions.
  4. `src/features/employee-evaluation/pages/EmployeeEvaluationOverviewPage.test.tsx` — full page: MSW, gated loading, a11y, RTL (ar) localization, permission-denied.
  5. `src/features/employee-evaluation/hooks/useOverviewCoverage.test.tsx` — hook probe: query-param serialization, retry:false, `enabled:false`, query-key stability.
  6. `src/features/employee-evaluation/components/overview/EvaluationOverviewCoverageCard.test.tsx` — pure prop-driven component test (no MSW).

  (The task brief mentioned five files; a sixth — the coverage-card component test —
  was also present and is included above.)

---

*Documentation only. No test runs, type-checks, lints, or builds were performed while
producing this document; behavioral claims are derived from reading the source files
listed above.*
