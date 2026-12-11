# FRONTEND.md — how the E-TMS apps are built

Read with `docs/DESIGN.md` (look) and `docs/SCREENS.md` (what each screen does). This file is the "how": packages, conventions, and the step-by-step for adding or wiring a screen.

## 1. Map

| Package           | Stack                                           | Who                         | Runs on                                                      |
| ----------------- | ----------------------------------------------- | --------------------------- | ------------------------------------------------------------ |
| `apps/kiosk`      | React 18 + Vite + react-router                  | A3 Toll attendant           | `pnpm --filter @etms/kiosk dev` → http://localhost:5173      |
| `apps/admin`      | React 18 + Vite + react-router                  | A4 Admin / Finance          | `pnpm --filter @etms/admin dev` → http://localhost:5174      |
| `apps/driver-app` | React 18 + Vite + react-router (responsive web) | A1 Driver, A2 (notice page) | `pnpm --filter @etms/driver-app dev` → http://localhost:5175 |
| `packages/web-ui` | React components + `styles.css`                 | kiosk + admin + driver      | imported as `@etms/web-ui` and `@etms/web-ui/styles.css`     |
| `packages/shared` | TS only                                         | everyone (incl. API)        | money, dates, phone masking, domain enums, colour tokens     |

```
packages/web-ui/src/
  styles.css      tokens as CSS variables + shared classes (.btn, .card, .pill, .table, .keypad, .dialog…)
  components.tsx  Logo, StatusPill, StatusText, Dot, Plate, Keypad, Sparkline, KpiCard, Dialog,
                  AnprSnapshot, PhotoBackdrop, Tick, cx()
  icons.tsx       the curated lucide-react icon set (import icons from here only)
apps/kiosk/src/      App.tsx (routes) · mocks.ts · kiosk.css · components/ · screens/
apps/admin/src/      App.tsx (routes) · mocks.ts · admin.css · layout/ (Shell, Sidebar) · pages/
apps/driver-app/src/ App.tsx (routes) · mocks.ts · driver.css · layout/ (Shell, AuthLayout) · pages/ · components/
designs/v2/          the PNG designs (source of truth) · designs/IMAGE-CREDITS.md
```

## 2. Rules (in addition to AGENTS.md)

1. **Tokens only.** All apps: `var(--b-500)`, `var(--ok-text)`… from `packages/web-ui/src/styles.css`. No new hex values in screens — add a token first (and to `packages/shared/src/tokens.ts`).
2. **Money:** integer pesewas everywhere. Parse with `toPesewas`, show with `formatMoney`. Never `parseFloat` / `Number()` on amounts, never `toFixed` maths.
3. **Dates/phones:** `formatDateTime`, `formatDate`, `formatTime`, `maskPhone`, `formatLocalPhone` from `@etms/shared`. Never print a full phone number.
4. **Status = colour + icon + word.** Use `StatusPill` / `StatusText` (web) or `StatusPill` / `StatusText` (driver). Never a coloured dot alone.
5. **One primary (blue) action per screen region**, labelled verb + result.
6. **Icons:** web → import from `@etms/web-ui` (lucide). Driver → `Icon` (Feather) from `src/ui/components`. Don't add another icon set.
7. **Real `<button>`, `<a>`, `<label>`.** No click handlers on `div`s. Dialogs use `Dialog` (Escape closes, focus moves in and returns). Live values use `role="status"` / `aria-live`.
8. **Filters, tabs, selection that someone may want to share → URL** (`useSearchParams`). Examples: exceptions `?status=&case=`, reports `?groupBy=`.
9. **Safety UI is not optional:** gate override keeps reason + lane-clear + 2 s hold; tariff edits keep > 0, future effective time and a confirm step; audit log stays read-only; exceptions never block the lane.
10. **Images:** only the free photos listed in `designs/IMAGE-CREDITS.md` (or real lane snapshots from the API). Add new ones to that file with source + licence.

## 3. Surfaces (v2.1)

- Page background `--canvas` (`#EDF0F5`); cards white with 1 px `n-200` border **and** `--shadow-card`; raised/selected panels `--shadow-raised`.
- Admin sidebar: white, border + `--shadow-side`, so it reads as a separate layer from the page.
- Nav item hover (admin): a crisp blue bar grows left → right along the bottom (`.a-nav a::after`, 0.7 s); the active item keeps the full bar. Reduced-motion users get a fade instead.

## 4. Add a new screen

1. Find the design PNG in `designs/` (or the V1 note in SCREENS.md). Add a row to `docs/SCREENS.md` first: ID, route, file, design, UC/FR.
2. Add mock data to the app's `mocks.ts` with values from the PNG and a comment naming the endpoint.
3. Build with existing classes/components; only add CSS to the app stylesheet when it's app-specific. If kiosk _and_ admin need it, put it in `packages/web-ui`.
4. Header comment in the file: ID, UC/FR, design path, `TODO(api): …`.
5. Register the route (`App.tsx` for web, a file under `app/` for driver).
6. Check states from SCREENS.md "Cross-cutting states".
7. `pnpm typecheck && pnpm test && pnpm lint`, open the screen next to the PNG at the reference size, fix differences.
8. Update `docs/TRACEABILITY.md` (screen status) and add a `MEMORY.md` log line if you decided something.

## 5. Wire a screen to the API (next phase)

1. Add a typed client in the app (`src/api/<domain>.ts`) using `fetch` + Zod parsing of the response. Base URL from `import.meta.env.VITE_API_URL` (web).
2. Keep the mock: put it behind the same function so the screen can run without the API (`VITE_USE_MOCKS=1`).
3. Money operations send an `Idempotency-Key` created **once per attempt** (`crypto.randomUUID()`), reused on retry.
4. Map `{ error: { code, message } }` → show `message`. Map 401 → sign-in, 403 → permission state.
5. Never mark something paid, credited or overridden before the API confirms.

## 6. Verify

```bash
pnpm --filter @etms/web-ui typecheck
pnpm --filter @etms/kiosk typecheck && pnpm --filter @etms/admin typecheck && pnpm --filter @etms/driver-app typecheck
pnpm --filter @etms/shared test
pnpm lint
```

Visual check: kiosk 1440 × 900 (`/`, `/lane`, `/lane/exception`, `/lane/override`); admin 1440 × 900 and 900 px wide; kiosk and driver also at 360 × 800 (phone) and 768 px (tablet) with no horizontal scroll; driver at 1440 × 900 (sidebar layout).

## 7. Feedback, loading and image patterns (v2.2)

Grounded in NN/g's skeleton-screen guidance and common perceived-performance practice:

| Pattern                                                                                                                                                               | Where                               | Code                                                                                           |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | ---------------------------------------------------------------------------------------------- |
| Layout-shaped skeletons on every page load (≈ 600 ms mock latency, ≥ 300 ms when real so it never flashes)                                                            | admin shell                         | `Skeleton*`, `useMockLatency`, `LoadingRegion` (`feedback.tsx`); `RouteContent` in `Shell.tsx` |
| Images fade in over a shimmer; `loading="lazy"` + `decoding="async"`; photos ≤ 1100 px                                                                                | all photos                          | `media.tsx` (`markLoaded`)                                                                     |
| Camera views as fixed 16:9 tiles (never stretched banners): `stage`, `wall`, `single`                                                                                 | Overview, Lane detail, Lane monitor | `LiveFeed`                                                                                     |
| Click-to-enlarge lightbox (Esc closes, click toggles zoom, focus returns)                                                                                             | evidence, cameras                   | `Lightbox`, `ZoomableImage`, `AnprSnapshot`                                                    |
| Every action gives feedback: toast; **Undo** for reversible actions (acknowledge, close case); confirm dialog stays for safety-critical ones (tariffs, gate override) | admin                               | `ToastProvider`, `useToast`                                                                    |
| Busy buttons with specific copy ("Sending notice…"), other actions disabled meanwhile — no double submit                                                              | Exceptions                          | `useBusy`, `Spinner`                                                                           |
| Offline banner that keeps last data visible                                                                                                                           | admin, kiosk                        | `OfflineBanner`                                                                                |
| Plain-language error fallback per screen, resets on navigation                                                                                                        | admin, kiosk                        | `ErrorBoundary`                                                                                |
| Scroll to top on navigation; press feedback (`scale(.98)`); all motion off under `prefers-reduced-motion`                                                             | everywhere                          | `Shell.tsx`, `styles.css`                                                                      |
| Animate only `transform`/`opacity` (e.g. LIVE pulse) so scrolling stays smooth                                                                                        | styles                              | `styles.css`                                                                                   |
