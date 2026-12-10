# designs/ — source-of-truth screen images (read-only)

`v2/` holds the PNG export of the "E-TMS UI Screens" canvas, page **V2 – colour system + desktop refresh** (19 images). Open the PNG for a screen before building or changing it. The screen → file → route map is in `docs/SCREENS.md`.

| PNG | Screen ID |
|---|---|
| `Colour system v2.png` | tokens (DESIGN.md §2) |
| `Component · Admin navigation.png` | admin sidebar |
| `Staff sign in (admin + attendant, 2-step).png` | A-07 |
| `Kiosk shift start · badge + PIN + lane checks.png` | A-08 |
| `WF-04 Lane kiosk · v2.png` | WF-04 (right edge cropped in the export) |
| `WF-06 Gate override · v2.png` | WF-06 |
| `WF-07 Lane monitor · v2.png` | WF-07 |
| `WF-07a Lane detail · v2.png` | WF-07a |
| `Exceptions & violations queue (UC-12 13, A8).png` | A-09 |
| `WF-08 Reports · v2.png` | WF-08 |
| `WF-09 Tariffs & accounts · v2.png` | WF-09 |
| `Staff accounts & roles (UC-18).png` | A-10 |
| `Audit log (NFR-06).png` | A-11 |
| `Driver sign in.png` | A-01 |
| `Verify phone code.png` | A-02 |
| `Create account · step 1.png` | A-03 |
| `Crossings & receipts history.png` | A-04 |
| `Account, vehicles, notifications (UC-15 opt-out).png` | A-05 |
| `Pay a toll notice · A2 unregistered.png` | A-06 |

Not exported yet (V1 page): WF-01, WF-01b, WF-02, WF-02a, WF-02b, WF-03, WF-05. Export them here as `designs/v1/<ID> ….png`.

**v2.1 deltas implemented in code (not yet on the canvas):** darker page canvas `#EDF0F5` + card shadows, sidebar shadow, lucide icons on nav items, crisp progress-bar underline on nav hover, real photos instead of illustrations. Update the canvas or keep this note current.

Photo sources: `IMAGE-CREDITS.md`.
