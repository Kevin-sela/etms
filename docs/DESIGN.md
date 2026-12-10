# DESIGN.md — UI/UX design system and screens

Design source of truth: the **E-TMS UI Screens** design canvas (page "V2 – colour system + desktop refresh"), exported to `designs/v2/*.png` (index: `designs/README.md`). Screen specs: `docs/SCREENS.md`. Code conventions: `docs/FRONTEND.md`. Wireframes and heuristic evaluation: Part 1 §6–7. If code and this file disagree, fix one of them in the same PR.

## 1. Principles (from Part 1 §6.2 and the heuristic evaluation)

1. **One primary action per screen**, blue, full width on mobile, labelled verb + result ("Confirm payment and open gate"). (HE-08)
2. **Status is never colour alone**: colour + icon + word — `✓ OK`, `! WARNING`, `✕ FAULT`, `i INFO`, `– CLOSED` (dashed border). (HE-10, WCAG 1.4.1)
3. **Plain language**, no error codes on screen ("Insufficient balance", not `ERR_INSUF_BAL`). (HE-05)
4. **Recognition over recall**: the system shows the detected class and toll; people confirm, not type. (HE-14)
5. **Prevent errors** before they happen: inline duplicate-tag check, rate > 0 validation, scheduled tariffs, lane-clear check + 2 s hold for gate override. (HE-11, HE-12, HE-13)
6. **Visible system status**: live indicator with age ("updated 2 s ago"), lane status strip, success confirmations. (HE-01…03)

## 2. Colour system v2

Rule of thumb (Mobbin colour guidance + admin-dashboard practice): **neutrals ≈ 90% of the screen, one action colour, status colours used only for status, brand gold only in the logo.**

### Neutrals (slate)
| Token | Hex | Use |
|---|---|---|
| `n-0` | `#FFFFFF` | Cards, inputs |
| `n-25` | `#F8F9FC` | Table header fill, inputs on canvas (was page background in v2.0) |
| `canvas` | `#EDF0F5` | **Page background (v2.1)** — one step darker so white cards and the sidebar stand off the page |
| `n-50` | `#F1F3F8` | Subtle fill, hover, keypad keys |
| `n-100` | `#E5E8F0` | Row dividers inside tables and lists |
| `n-200` | `#D3D8E3` | **1 px solid border on every card, panel, input, keypad key and dialog** |
| `n-400` | `#8C95AB` | Icons, placeholders, disabled fill (not for text) |
| `n-500` | `#5E6883` | Secondary text |
| `n-700` | `#343D55` | Body text |
| `n-900` | `#121829` | Headings |
| `ink` | `#0B1220` | Kiosk header, staff login panel, plate outline |

### Action — Motorway Blue
| Token | Hex | Use |
|---|---|---|
| `b-50` | `#EEF3FF` | Selected fill, active nav |
| `b-100` | `#DCE6FF` | Hover fill, focus halo |
| `b-300` | `#9CB5FA` | Chart secondary bars, sparklines |
| `b-500` | `#2F5EE6` | **Primary button**, selected border |
| `b-600` | `#2450CC` | Hover, links |
| `b-700` | `#1C3FA3` | Pressed, text on `b-50` |

### Status (text / tint / border / solid)
| Status | Text | Tint | Border | Solid (dots, bars only) |
|---|---|---|---|---|
| OK / success | `#0F7A4D` | `#E8F6EF` | `#93D4B4` | `#16A06A` |
| WARNING | `#B54708` | `#FFF4E5` | `#F7B76B` | `#E07B12` |
| FAULT / danger | `#B42318` | `#FEEEEC` | `#F5A9A2` | `#D92D20` |
| INFO | `#0B6A8F` | `#E6F6FB` | `#9ED8EC` | `#0E9AC7` |
| CLOSED / offline | `#4A5470` | `#F1F3F8` | `#A3ABBE` dashed | `#8C95AB` |

### Brand and data
| Token | Hex | Use |
|---|---|---|
| `gold` | `#F5B700` | Logo mark only — never status (V1 put gold next to amber warnings; V2 moved warnings to orange) |
| `data-1` | `#2F5EE6` | Primary series |
| `data-2` | `#6E56CF` | Second series |
| `data-3` | `#0E9AC7` | Third series |
| `data-4` | `#C9A26B` | Fourth series |

All text/background pairs above meet WCAG AA (4.5:1). Solids are for dots, bars and icons, not small text.

## 3. Type, spacing, shape

- Fonts: **Space Grotesk** 600 for page titles and big figures (balances, toll due); **Inter** 400–700 for everything else. Tabular numbers for money.
- Scale (px): 12 · 13.5 · 15 · 17 · 20 · 22/24 · 28 · 40 · 56.
- Spacing: 4-px base; common steps 6, 8, 10, 12, 14, 16, 18, 20, 24, 32.
- Surfaces (v2.1): cards = white + 1 px `n-200` border + `shadow-card` (`0 1px 2px / 0 2px 6px rgba(16,24,40,.06)`); selected/raised panels `shadow-raised`; admin sidebar border + `shadow-side`. Shadows always sit **with** a border, never alone.
- Icons: **lucide-react** on web (curated in `packages/web-ui/src/icons.tsx`), Feather (`@expo/vector-icons`) in the driver app; outline, 20–24 px. Every admin nav item has an icon.
- Nav hover (admin): a blurred blue bar grows left → right under the item like a progress bar (0.7 s, ease-out); the active item keeps the full bar; reduced motion → fade.
- Imagery: real free photos (`designs/IMAGE-CREDITS.md`) with an ink gradient under any text; no cartoon illustrations of vehicles or plazas.
- Borders: always `1px solid` (never shadows alone); cards/panels/inputs `n-200`, secondary buttons `#C5CCDA`, row dividers `n-100`. Dashed only for the CLOSED/offline status.
- Radius: inputs/buttons 10–14, cards 14–18, pills 10–18, phone frame 36.
- Touch targets: ≥ 44 px (mobile), ≥ 52–60 px for kiosk primary controls.
- Money: `GH₵ 0.00`. Dates: `14 Nov 2026, 07:42` (Africa/Accra). Masking: `024 ••• 4521`.

## 4. Layout patterns

| Surface | Pattern | Reference |
|---|---|---|
| Driver app | Balance card on top → alert banner → action card → recent activity; bottom tab bar (Home, Crossings, Receipts, Account) | Mobbin "Wallet & Balance"; Screenlane "Wallet" |
| Top-up | Big amount, preset chips, payment method row, keypad, amount-labelled CTA → success screen with next step | Screenlane "Adding cash", "Set amount"; Lazyweb "Add cash" |
| Kiosk | Ink header with lane status chips · left: vehicle (ANPR, plate, class, toll due) + "Up next" · right: numbered payment steps with keypad · bottom: alerts / gate override / help | Dribbble POS (Gas Station POS, Cosy POS, KASA POS) |
| Admin | Light sidebar (sections OPERATIONS / ADMINISTRATION, ⌘K search, plaza card) · page header with breadcrumb + actions · KPI cards with sparklines · master–detail | Mobbin "Modern Dashboard Design" (light, minimal); Dribbble fleet dashboards |
| Dialogs | Coloured header with plain-language title · evidence · "What happens next" · one primary + one secondary | SaaSFrame "Confirmation dialog" |
| Tables | Light header row, row dividers only, status pills, selected row = `b-50` + 3 px inset bar | — |

## 5. Screen inventory

The full inventory (ID → route → file → design PNG → UC/FR, plus states and API per screen) now lives in **`docs/SCREENS.md`** so there is one list to keep current. Summary: kiosk A-08, WF-04, WF-05, WF-06 · admin A-07, Overview, WF-07, WF-07a, A-09, WF-08, WF-09, Driver accounts, A-10, A-11 · driver A-01…A-06, WF-01, WF-01b, WF-02, WF-02a, WF-02b, WF-03.

## 6. Accessibility checklist (every screen)

- Real `<button>` / `<a href>` / `<input>` + `<label>`; no click handlers on divs.
- Icon-only buttons have `aria-label`; decorative SVG `aria-hidden`.
- Focus ring: 3 px `b-100` halo + `b-500` border.
- Text contrast ≥ 4.5:1; status never colour-only.
- Kiosk usable with gloves: targets ≥ 52 px, no hover-only affordances.
- Screen-reader announcements for live status (`role="status"`) and alerts (`role="alert"` / `alertdialog`).
