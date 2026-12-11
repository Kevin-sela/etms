# SCREENS.md — screen-by-screen spec (for humans and agents)

One row per screen: where it lives, what it shows, which states it must handle, which API replaces its mock data, and what "done" looks like. Read this **before** touching any file in `apps/**`. Visual rules live in `docs/DESIGN.md`; code conventions in `docs/FRONTEND.md`.

**Status today (10 Dec 2026):** every screen below is **UI built on mock data**. No screen calls the API yet. Each file has a `TODO(api)` header naming the endpoint(s) that replace its mock.

Legend for the "Design" column: `v2` = PNG in `designs/v2/` (exact match expected) · `V1` = designed on the V1 canvas page, no PNG in the repo (built from DESIGN.md patterns — ask for the PNG before pixel-polishing) · `—` = no design (composed from existing parts; replace when designed).

---

## Kiosk — `apps/kiosk` (A3 Toll attendant · React + Vite · port 5173)

Landscape touch screen, 1440 × 900 reference, gloved hands: primary controls ≥ 56 px.

| ID    | Screen                                  | Route             | File                                 | Design                                                 | UC / FR                         |
| ----- | --------------------------------------- | ----------------- | ------------------------------------ | ------------------------------------------------------ | ------------------------------- |
| A-08  | Shift start (badge + PIN + lane checks) | `/`               | `src/screens/ShiftStart.tsx`         | v2 `Kiosk shift start · badge + PIN + lane checks.png` | UC-16, NFR-05, ACCESS           |
| WF-04 | Lane kiosk – manual payment             | `/lane`           | `src/screens/Lane.tsx`               | v2 `WF-04 Lane kiosk · v2.png`                         | UC-04 · FR-04 (+05/06/07/08/16) |
| —     | Change vehicle class (dialog)           | inside `/lane`    | `src/screens/ChangeClassDialog.tsx`  | —                                                      | FR-07, HE-14                    |
| WF-05 | Exception alert (dialog)                | `/lane/exception` | `src/screens/ExceptionDialog.tsx`    | V1                                                     | UC-12/13 · FR-12/13             |
| WF-06 | Gate override (dialog)                  | `/lane/override`  | `src/screens/GateOverrideDialog.tsx` | v2 `WF-06 Gate override · v2.png`                      | UC-14 · FR-14 · NFR-07          |

### A-08 Shift start

- **Shows:** ink header "Start shift · Lane 4 kiosk" + clock; six lane checks (gate, RFID, ANPR, printer, card/MoMo terminal, tariffs) each with `✓ OK` / `! CHECK` / `✕ FAULT` pill; opening cash float; badge card ("Card read"); 4-box PIN + keypad (C, 0, ⌫); "Open Lane 4".
- **States:** PIN incomplete → button disabled (grey). Any check `FAULT` → button disabled + error line "A lane check has failed. Call a technician before opening." `WARNING` does not block.
- **API:** `POST /auth/login {badge, pin, deviceId}` · `GET /lanes/:laneId/status?checks=true` (propose the `checks` flag in BACKEND.md).
- **Done when:** wrong PIN shows plain-language error, 5 failures → lock message (ACCESS.md §1), success routes to `/lane`.

### WF-04 Lane kiosk

- **Shows:** header chips Gate / RFID / ANPR / Queue (dot + word); ANPR snapshot with detection box; plate (`GH` prefix) + read confidence; vehicle class + "Change class"; **Toll due** (big); "Up next" (3 pre-read vehicles, dashed card for unread plate); footer "Last: …", Alerts (n), Gate override, Help; right panel steps **1 · Payment method** (Cash / Card / MoMo), **2 · Amount received** (amount field + "Change GH₵ x", presets Exact / GH₵ 10 / GH₵ 20, keypad with `.`), **3 · Confirm** ("Confirm payment and open gate", "Void transaction").
- **Rules:** one primary button. Cash: confirm disabled until received ≥ due (shows "Not enough"). Card/MoMo hide the keypad and show an instruction callout. Never show "Paid" until the API returns 2xx. Money via `toPesewas` / `formatMoney` only.
- **States to add with the API:** payment pending (spinner on confirm, no double submit), gateway timeout → open WF-05, lane offline banner (`role="status"`), RFID/ANPR chips turning `WARNING`/`FAULT`.
- **API:** `GET /lanes/:laneId/status` (poll 2 s or SSE) · `POST /lanes/:laneId/manual-payments` with `Idempotency-Key` · `POST /transactions/:id/void`.

### WF-05 Exception alert

- **Shows:** `alertdialog`, fault header "Payment failed – insufficient balance", evidence snapshot, plate/class/account/balance/toll, "What happens next" info callout, primary "Take GH₵ 3.00 now and open gate", secondary "Record unpaid drive and open gate"; result screen for each.
- **Rule (no-block, AGENTS.md §2.3):** both actions open the gate. Never add a "keep gate closed" option.
- **API:** `POST /exceptions/:id/settle` · `POST /exceptions/:id/record-unpaid`.

### WF-06 Gate override

- **Shows:** warning header "Gate 4 is in FAULT state" + time; choice cards Force OPEN (default, "Safe default (fail-safe)") / Force CLOSE ("Only if lane is clear"); Reason select; lane-clear checkbox; "Hold the button for 2 seconds to confirm."; hold-to-confirm primary; Cancel; "Logged to audit trail as B-1047 · Kwabena A."
- **Safety (do not remove, HE-11 sev 4):** confirm is disabled until reason + lane-clear are set; action fires only after a continuous 2 s hold (`src/components/HoldToConfirm.tsx`, pointer **and** Space/Enter). The kiosk only _requests_ the action — the lane controller still refuses CLOSE without clearance.
- **API:** `POST /lanes/:laneId/gate-overrides {action, reason, laneClearConfirmed: true}`.

---

## Admin console — `apps/admin` (A4 Administrator / Finance · React + Vite · port 5174)

Desktop 1440 × 900 reference; usable down to 900 px (sidebar stacks). Shell = `src/layout/Shell.tsx` (sidebar + ⌘K search) and `src/layout/Sidebar.tsx`.

| ID     | Screen                       | Route                       | File                                    | Design                                                         | UC / FR                   |
| ------ | ---------------------------- | --------------------------- | --------------------------------------- | -------------------------------------------------------------- | ------------------------- |
| A-07   | Staff sign in + 2-step       | `/sign-in`                  | `src/pages/SignIn.tsx`                  | v2 `Staff sign in (admin + attendant, 2-step).png` (step 2: —) | ACCESS, NFR-03            |
| —      | Overview                     | `/`                         | `src/pages/Overview.tsx`                | —                                                              | UC-16                     |
| WF-07  | Lane monitor                 | `/lanes`                    | `src/pages/LaneMonitor.tsx`             | v2 `WF-07 Lane monitor · v2.png`                               | UC-16 · FR-16 · NFR-01/02 |
| WF-07a | Lane detail                  | `/lanes/:laneId`            | `src/pages/LaneDetail.tsx`              | v2 `WF-07a Lane detail · v2.png`                               | UC-16 · NFR-07            |
| A-09   | Exceptions & violations      | `/exceptions?status=&case=` | `src/pages/Exceptions.tsx`              | v2 `Exceptions & violations queue (UC-12 13, A8).png`          | UC-12/13 · A8             |
| WF-08  | Traffic & revenue report     | `/reports?groupBy=`         | `src/pages/Reports.tsx`                 | v2 `WF-08 Reports · v2.png`                                    | UC-17 · FR-17             |
| WF-09  | Tariffs (tab)                | `/accounts`                 | `src/pages/accounts/Tariffs.tsx`        | v2 `WF-09 Tariffs & accounts · v2.png`                         | UC-18 · FR-18 · NFR-08    |
| —      | Driver accounts (tab)        | `/accounts/drivers`         | `src/pages/accounts/DriverAccounts.tsx` | —                                                              | UC-18                     |
| A-10   | Staff accounts & roles (tab) | `/accounts/staff`           | `src/pages/accounts/StaffAccounts.tsx`  | v2 `Staff accounts & roles (UC-18).png`                        | UC-18, ACCESS             |
| A-11   | Audit log                    | `/audit`                    | `src/pages/AuditLog.tsx`                | v2 `Audit log (NFR-06).png`                                    | NFR-06                    |
| —      | Navigation component         | (all)                       | `src/layout/Sidebar.tsx`                | v2 `Component · Admin navigation.png` + v2.1 changes           | —                         |

Old paths `/tariffs` and `/staff` redirect to the tab routes.

### Per-screen notes

- **A-07:** step 1 role toggle (Administrator / Toll attendant) switches the field label (Work email / Badge number); step 2 = 6-box authenticator code + "Trust this device for 12 hours". Lockout copy must stay in sync with ACCESS.md. Left panel = real photo + ink gradient. **API:** `POST /auth/login` (two calls: credentials → challenge, challenge + TOTP → session).
- **WF-07:** 4 KPI cards with sparklines; plaza view of 8 lane buttons (`aria-pressed` on selected; CLOSED = dashed + hatched); selected-lane panel; active alerts with Acknowledge (removes the row). Must show data age ("Live · updated 2 s ago") and switch to an offline/stale state when polling fails. **API:** `GET /plazas/:id/lanes`, `POST /alerts/:id/ack`, KPIs from `GET /reports/live` (propose).
- **WF-07a:** breadcrumb, status pill, attendant; actions Call attendant / Dispatch technician / **Mark resolved** (green = resolution, allowed here as a status action); 4 device cards (fault card has 2 px red border); event timeline; recent transactions table. Unknown lane id → "Lane not found" empty state. **API:** `GET /lanes/:laneId`.
- **A-09:** status chips with counts (Open / Notice sent / Referred / Resolved / All); table with selected row (`aria-selected`, blue inset bar); right detail card with evidence photo, key/values, grace-period info, Send payment notice / Refer to enforcement / Close as resolved (disabled by status). Filter + selected case live in the URL. **API:** `GET /exceptions?status=`, `GET /exceptions/:id`, `POST /exceptions/:id/refer`; notice + close endpoints need proposing.
- **WF-08:** date range + plaza pickers (static for now), Day / Week / Plaza segmented (URL `groupBy`), Export CSV / PDF; 4 KPIs; bar chart (highest bar `b-500`, others `b-300`, `role="img"` with a text summary); by-class table with total row. **API:** `GET /reports/traffic-revenue`, `.csv`, `.pdf`.
- **WF-09:** tariffs table (selected row = edit target), "+ Add class" (dashed), change history, edit panel: current rate, new rate (must be > 0.00), effective-from (must be in the future — never instant), propagation note, Save → **confirm dialog** → history row. **API:** `GET /tariffs`, `GET /tariffs/history`, `POST /tariffs`.
- **A-10:** staff table (name+email/badge, role, lane, 2-step, status, Edit) + "What each role can do" matrix. The matrix is copied from ACCESS.md §2 — if RBAC changes, change `mocks.ts permissionMatrix` too (better: serve it from the API).
- **A-11:** read-only badge, search + Today / All actions / All staff filters, table with action pills. **Never** add edit/delete controls (NFR-06).
- **Driver accounts:** search, table with masked phone (`maskPhone`), balance, status, Edit.

---

## Driver app — `apps/driver-app` (A1 Driver, A2 unregistered · React + Vite web, responsive)

Responsive web app with the admin console's design system (tokens, Space Grotesk + Inter, white cards on the `#EDF0F5` canvas). Desktop (> 900 px): white sidebar (Home, Crossings, Top up, Receipts, Account) with the balance card and user row. ≤ 900 px: sticky top bar (logo, balance pill → top-up, notifications) and a bottom tab bar. ≤ 600 px: phone spacing, single column. Routes in `src/App.tsx`, pages in `src/pages/`, mock data in `src/mocks.ts`.

| ID     | Screen                         | Route                  | File                                     | Design                                                    | UC / FR               |
| ------ | ------------------------------ | ---------------------- | ---------------------------------------- | --------------------------------------------------------- | --------------------- |
| A-01   | Driver sign in (phone)         | `/sign-in`             | `src/pages/SignIn.tsx`                   | v2 `Driver sign in.png`                                   | ACCESS                |
| A-02   | Verify phone code              | `/sign-in/code?phone=` | `src/pages/VerifyCode.tsx`               | v2 `Verify phone code.png`                                | ACCESS                |
| A-03   | Create account · step 1        | `/sign-up`             | `src/pages/SignUp.tsx` (`SignUpAccount`) | v2 `Create account · step 1.png`                          | UC-01, UC-15          |
| WF-01  | Vehicle & tag · step 2         | `/sign-up/vehicle`     | `src/pages/SignUp.tsx` (`SignUpVehicle`) | V1                                                        | UC-01 · FR-01 · HE-13 |
| WF-01b | Review · step 3                | `/sign-up/review`      | `src/pages/SignUp.tsx` (`SignUpReview`)  | V1                                                        | UC-01                 |
| WF-02  | Home (balance)                 | `/`                    | `src/pages/Home.tsx`                     | V1                                                        | UC-02, UC-15          |
| A-04   | Crossings                      | `/crossings`           | `src/pages/Crossings.tsx`                | v2 `Crossings & receipts history.png`                     | UC-03, UC-10          |
| —      | Receipts                       | `/receipts`            | `src/pages/Crossings.tsx` (tolls)        | — (A-04 filtered to tolls)                                | UC-10                 |
| A-05   | Account                        | `/account`             | `src/pages/Account.tsx`                  | v2 `Account, vehicles, notifications (UC-15 opt-out).png` | UC-15                 |
| WF-02a | Top-up · set amount            | `/top-up`              | `src/pages/TopUp.tsx`                    | V1                                                        | UC-02 · FR-02         |
| WF-02b | Top-up successful              | `/top-up/done?amount=` | `src/pages/TopUpDone.tsx`                | V1                                                        | UC-02                 |
| WF-03  | Digital receipt                | `/receipts/:id`        | `src/pages/Receipt.tsx`                  | V1                                                        | UC-10 · FR-10         |
| A-06   | Pay a toll notice (no account) | `/notice/:caseId`      | `src/pages/Notice.tsx`                   | v2 `Pay a toll notice · A2 unregistered.png`              | UC-12                 |

### Per-screen notes

- **Auth frame (A-01…WF-01b):** photo panel (`public/images/toll-booth-lanes.jpg`) + form, like admin A-07; on phones the photo becomes a short banner above the form.
- **A-01:** `+233` prefix + phone input (auto-grouped `24 123 4521`); "Send code" disabled until 9 digits; "Pay a toll notice without an account"; "Create an account".
- **A-02:** masked number, "Change number", 6 digit boxes (auto-advance, paste, `one-time-code`), "n digits to go", resend countdown, "Use demo code" (482193). Add with API: tries left, expired, locked.
- **A-03 / WF-01 / WF-01b:** 3-step stepper (number + label + blue bar), draft kept in `src/signup.tsx`. WF-01: plate format check, class radio list (never typed), 12-digit tag with live availability. WF-01b: summary + "Create account".
- **WF-02:** greeting, ink balance card with photo + "Top up balance", low-balance warning (< GH₵ 50.00, `role="alert"`), month KPIs, recent activity (4) + "See all", active vehicle card, plaza status card.
- **A-04:** month select, 3 KPI cards, All / Tolls / Top-ups chips with counts, day-grouped rows (toll, top-up `+` green, disputed `!` orange "In review"). Toll rows open WF-03.
- **A-05:** profile card with masked phone, vehicle cards with photo + Active/Pending pill, notification switches (UC-15 opt-out), auto top-up switch, payment / help rows, Sign out.
- **WF-02a:** large amount input (decimal keyboard on phones), presets GH₵ 20/50/100/200, pay-with radio list, CTA labelled with the amount; min GH₵ 5.00, max GH₵ 2,000.00 (assumption — confirm). One `topUpId` per attempt (idempotency); **credit only after gateway confirmation**.
- **WF-02b:** success tick, amount + method, new balance / reference / date, Back to home / Turn on auto top-up.
- **WF-03:** ink header with amount + Paid/In review pill, plate, details, receipt number; Download PDF, Share (Web Share API or copy), "Report a problem with this charge".
- **A-06:** public page: ink photo band "Toll notice EX-…", "Pay by 21 Nov 2026" warning, evidence snapshot (click to enlarge), details + "To pay", Pay with Mobile Money / card (busy state, then paid confirmation), dispute link.

------ | ------------------------------ | ---------------------- | ------------------------------------------------------- | --------------------------------------------------------- | --------------------- |
| A-01 | Driver sign in (phone) | `/sign-in` | `app/sign-in/index.tsx` | v2 `Driver sign in.png` | ACCESS |
| A-02 | Verify phone code | `/sign-in/code?phone=` | `app/sign-in/code.tsx` | v2 `Verify phone code.png` | ACCESS |
| A-03 | Create account · step 1 | `/sign-up` | `app/sign-up/index.tsx` | v2 `Create account · step 1.png` | UC-01, UC-15 |
| WF-01 | Vehicle & tag · step 2 | `/sign-up/vehicle` | `app/sign-up/vehicle.tsx` | V1 | UC-01 · FR-01 · HE-13 |
| WF-01b | Review · step 3 | `/sign-up/review` | `app/sign-up/review.tsx` | V1 | UC-01 |
| WF-02 | Home (balance) | `/` (tab) | `app/(tabs)/index.tsx` | V1 | UC-02, UC-15 |
| A-04 | Crossings | `/crossings` (tab) | `app/(tabs)/crossings.tsx` → `src/ui/CrossingsList.tsx` | v2 `Crossings & receipts history.png` | UC-03, UC-10 |
| — | Receipts tab | `/receipts` (tab) | `app/(tabs)/receipts.tsx` | — (A-04 filtered to tolls) | UC-10 |
| A-05 | Account | `/account` (tab) | `app/(tabs)/account.tsx` | v2 `Account, vehicles, notifications (UC-15 opt-out).png` | UC-15 |
| WF-02a | Top-up · set amount | `/top-up` | `app/top-up/index.tsx` | V1 | UC-02 · FR-02 |
| WF-02b | Top-up successful | `/top-up/done?amount=` | `app/top-up/done.tsx` | V1 | UC-02 |
| WF-03 | Digital receipt | `/receipts/:id` | `app/receipts/[id].tsx` | V1 | UC-10 · FR-10 |
| A-06 | Pay a toll notice (no account) | `/notice/:caseId` | `app/notice/[caseId].tsx` | v2 `Pay a toll notice · A2 unregistered.png` | UC-12 |

### Per-screen notes

- **A-01:** photo hero (`assets/images/toll-booth-lanes.jpg`) with ink overlay + logo + "Drive through. Pay without stopping."; `+233` prefix box + phone input (auto-grouped `24 123 4521`); "Send code" disabled until 9 digits; "Pay a toll notice without an account"; "New to E-TMS? Create an account".
- **A-02:** masked number (`maskPhone`), "Change number", 6 boxes (active box blue), "n digits to go", resend countdown → "Resend code", in-app keypad, "Verify and continue" disabled until 6 digits. Add with API: wrong code (n tries left), expired code, locked.
- **A-03 / WF-01 / WF-01b:** 3-step stepper. A-03 phone shows `✓ Verified`; "Send me" checkboxes. WF-01: plate format check, class as radio list (never typed), 12-digit tag with live availability (`✓ Tag available` / `✕ already linked` / `i n digits to go`). WF-01b: summary + "Create account".
- **WF-02:** greeting, ink balance card + "Top up", low-balance warning banner (< GH₵ 50.00, `accessibilityRole="alert"`), active vehicle card, recent activity (3) + "See all".
- **A-04:** month picker, "Spent this month" / "Crossings" tiles, All / Tolls / Top-ups chips, day-grouped rows (toll `T`, top-up `+` green, disputed `!` orange "In review"). Rows open WF-03.
- **A-05:** avatar + masked phone, vehicles with plate + Active/Pending pill, 4 notification switches (UC-15 opt-out), payment method / auto top-up / help rows, Sign out (red text).
- **WF-02a:** big amount, presets GH₵ 20/50/100/200, pay-with radio list, keypad with `.`, CTA labelled with the amount ("Top up GH₵ 50.00"); min GH₵ 5.00, max GH₵ 2,000.00 (assumption — confirm). **Credit only after gateway confirmation** — success screen must poll.
- **WF-02b:** success icon, amount + method, new balance / reference / date, next-step line, Back to home / Turn on auto top-up.
- **WF-03:** ink header with amount + Paid/In review pill, plate, details, receipt number, Download PDF, Share, "Report a problem with this charge".
- **A-06:** ink header "Toll notice EX-…", warning "Pay by 21 Nov 2026…", evidence photo with plate box, details + "To pay", "Pay GH₵ 3.00 with Mobile Money", "Pay by card", "This wasn't me – dispute the notice". Public route; must work on mobile web (`expo start --web`).

---

## Cross-cutting states every screen must get when wired to the API

| State                   | Pattern                                                                               |
| ----------------------- | ------------------------------------------------------------------------------------- |
| Loading                 | Skeleton blocks in the card shapes (`.skeleton` in web-ui), never a full-page spinner |
| Empty                   | `.empty` block: what is missing + one next action                                     |
| Error                   | Plain-language message from `error.message` (HE-05), retry button; never raw codes    |
| Offline / stale         | Keep last data, show age ("updated 2 min ago") and a `WARNING` banner                 |
| Permission denied (403) | "You don't have access to this. Ask an administrator." + back link                    |
| Success                 | Toast (kiosk) or result screen (driver) stating what happened and what is next        |

## Open items (need a human or the backend)

1. Endpoints referenced but not in BACKEND.md: `GET /reports/live`, `GET /search?q=`, `GET /notices/:caseId`, exception "send notice" and "close", staff invite, `PATCH /me/notification-prefs`, lane checks flag. Propose in a PR; don't invent shapes in code.
2. V1-only screens (WF-01, WF-01b, WF-02, WF-02a, WF-02b, WF-03, WF-05) need their PNGs exported into `designs/` for exact matching.
3. Fonts: all three web apps load Space Grotesk + Inter from Google Fonts.
4. Top-up limits (GH₵ 5.00 – 2,000.00) are an assumption.
