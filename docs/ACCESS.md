# ACCESS.md — authentication, roles and permissions

## 1. Who signs in, and how

| Subject                 | Screen                 | Method                                                                                    | Session                                                          |
| ----------------------- | ---------------------- | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| A1 Driver               | A-01 Sign in, A-02 OTP | Phone number + 6-digit SMS code (5 min, 5 tries)                                          | Access JWT 15 min + rotating refresh token 30 days, device-bound |
| A2 Unregistered driver  | A-06 Pay a toll notice | No login: case number + plate, link in the notice                                         | Single-use payment session 30 min                                |
| A3 Toll attendant       | A-08 Kiosk shift start | Badge tap + 4-digit PIN on a registered kiosk device                                      | Shift session, ends at sign-out or 9 h; re-PIN after 5 min idle  |
| A4 Administrator        | A-07 Staff sign in     | Work email + password (≥ 12 chars) + TOTP (always)                                        | Access 15 min + refresh 12 h; "trust device 12 h" optional       |
| Finance / audit officer | A-07                   | Email + password + TOTP                                                                   | As admin                                                         |
| A7 Lane controller      | —                      | mTLS client certificate per lane                                                          | Certificate rotation every 90 days                               |
| A5 Payment gateway      | —                      | HMAC-signed webhooks (shared secret, timestamp ≤ 5 min)                                   | —                                                                |
| A8 Enforcement agency   | —                      | No interactive access; case files exported by an admin (SFTP / signed link, 7-day expiry) | —                                                                |

Lockout: 5 failed attempts → 15 min lock, audit event, admin alert on repeated lockouts.

## 2. Roles → permissions

| Permission                                                 | DRIVER | ATTENDANT | FINANCE | ADMIN | LANE (mTLS) |
| ---------------------------------------------------------- | :----: | :-------: | :-----: | :---: | :---------: |
| `self:read`, `self:topup`, `self:dispute`                  |   ✓    |           |         |       |             |
| `lane:read`                                                |        | own lane  |         |   ✓   |             |
| `payment:collect` (manual payment, void, settle exception) |        | own lane  |         |       |             |
| `gate:override`                                            |        | own lane  |         |   ✓   |             |
| `exception:read`                                           |        | own lane  |    ✓    |   ✓   |             |
| `exception:refer`                                          |        |           |         |   ✓   |             |
| `report:read`, `report:export`                             |        |           |    ✓    |   ✓   |             |
| `tariff:read`                                              |        |     ✓     |    ✓    |   ✓   |      ✓      |
| `tariff:write`                                             |        |           |         |   ✓   |             |
| `account:manage` (drivers)                                 |        |           |         |   ✓   |             |
| `staff:manage` (staff, roles)                              |        |           |         |   ✓   |             |
| `audit:read`                                               |        |           |    ✓    |   ✓   |             |
| `lane:event` (post lane events, read commands)             |        |           |         |       |      ✓      |

Rules:

- **Scope**: attendant permissions are limited to `assigned_lane_id`; the API checks the lane in the path matches the token's lane claim.
- Lane event requests also check the event body's `laneId` against the lane controller certificate's lane claim; a valid lane token cannot submit events for another lane.
- **Separation of duties**: an admin cannot approve their own tariff change in production (second admin confirms when `REQUIRE_TWO_PERSON_TARIFF=true`).
- An admin cannot raise their own role or remove the last admin.
- Drivers only ever see their own records (`driver_id` from the token, never from the request).

## 3. Implementation

- `services/api/src/auth/rbac.ts` holds the matrix above as code; `requirePermission(p)` is a Fastify `preHandler`.
- JWT claims: `sub`, `typ` (driver|staff|lane), `role`, `lane` (attendants), `sid` (session id). Signed with EdDSA keys from env; `kid` rotation supported.
- Refresh tokens stored hashed (`sessions.refresh_hash`); reuse of a rotated token revokes the whole session family.
- Every sign-in, failed sign-in, role change and permission denial on a sensitive route writes `audit_events`.

## 4. Tests that must exist

For each route: one allowed role → 2xx, one other role → 403, no token → 401. Attendant on Lane 4 calling Lane 6 → 403.
