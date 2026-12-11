# MODAVÉ verification

Verified on 11 December 2026 against the local React frontend, Express API and MongoDB. This report describes local changes; it does not certify the currently deployed production account service.

| Mandatory requirement | Result | Evidence |
| --- | --- | --- |
| Registration | PASS locally | Browser signup succeeds; duplicate email rejected in browser and API tests |
| Login | PASS locally | Correct credentials succeed, incorrect credentials produce a generic error; browser refresh restores session |
| Input validation | PASS | Empty registration/login forms, invalid profile phone, malformed JSON, invalid emails, password confirmation, byte limits and extra fields checked |
| Password/session security | PASS for tested controls | bcrypt hashes excluded from responses and normal queries; cookie attributes tested in development and production HTTPS mode; CSRF and rate limiting verified |
| Profile management | PASS locally | Browser edit/save/reload succeeds; integration test independently reads the saved MongoDB record |
| Logout/protected access | PASS locally | Logout invalidates session; replaying old cookie fails; browser profile access redirects to login |
| Error messages | PASS for checked scenarios | Required fields, incorrect credentials, duplicate account, invalid phone and expired session show accurate feedback |

## Changes made

- Apply frontend email/password validation to login as well as registration; enforce bcrypt character and byte limits on login at the backend.
- Reject malformed/non-ASCII CSRF tokens safely and return HTTP 400 for malformed JSON.
- Prevent sensitive API response caching and await email-index initialization before starting the local API.
- Clear expired authentication state and redirect protected profiles to login; clear stale session feedback after successful authentication.
- Display profile-load errors, validate phone numbers explicitly, remove an invalid browser pattern and align PIN field length with the backend.
- Initialize shader resolution on every mount, release WebGL resources and use a defined smoothstep calculation. Preserve the CSS mesh for reduced motion.
- Restore the vivid orange-red and black hero rendering by removing the muted blend and excessive dark overlay. Mobile remains free of horizontal overflow at the tested width. Animated patterns vary over time.

## Checks executed

- `npm test`: **10 tests passed**, using isolated `modave_test` on local MongoDB.
- `npm run lint`: passed.
- `npm run typecheck`: passed.
- `npm run build`: passed for both workspaces after the final hero changes.
- `npm audit --audit-level=moderate`: zero reported vulnerabilities at audit time.
- Browser: signup, duplicate signup, invalid/valid login, password visibility, refresh persistence, profile validation/edit/reload, logout, protected-route redirect, expired-session redirect and theme persistence checked.
- Responsive widths: 375, 768 and 1440 CSS pixels checked without horizontal overflow. Mobile menu and category navigation worked; homepage anchor targets and images resolved.
- Browser console: no warnings/errors during normal account and navigation checks. Deliberately rejected authentication requests are expected HTTP failures.
- Tracked files and reachable Git history scanned for common credential patterns; no real environment files or matching credentials found. `server/.env` and local database files are ignored. This is a targeted scan, not proof that every possible secret format is absent.
- No authentication tokens or passwords are persisted in browser storage. No competition labels, module/phase numbers or dummy action links were found in the application source.

## Remaining limits

- Production `/api/health` returned **503**. Hosted MongoDB and production session configuration are pending; live registration, login and profile persistence remain **NOT TESTED / blocked**.
- Rate limiting uses per-process memory rather than a shared production store.
- Reduced motion fallback is implemented; changing the OS motion preference while the hero is already mounted was not tested.
- No exhaustive accessibility, penetration or load test was performed. The root TypeScript build does not independently type-check the Vercel entry.
- No catalogue, cart, checkout, payment or order functionality was introduced.

Synthetic browser test data is confined to a clearly named local audit account; API regression tests use their isolated database.
