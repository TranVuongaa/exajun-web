# 04 · Database login

Status: done

**Request:** bỏ qua đoạn login bằng clerk, login sẽ bằng user có trong DB

## Goal

Use email/password accounts in the API database instead of Clerk. The API owns password verification, sessions, membership and roles. The web owns the sign-in form and HttpOnly session cookie.

## Implementation

Remove Clerk provider, middleware, sign-in/sign-up components and dependency. Protect `/` and `/robots` with server-side session validation. Proxy Registry calls through `/api/registry/*`, forwarding the session server-side. Reject cross-origin mutations. Logout revokes the backend session and clears client state with a full navigation. Preserve Registry UI and role behavior.

Use the existing design tokens for an accessible email/password form, pending and error states. Redirect `/sign-up` to `/sign-in`; new accounts are provisioned administratively. The authorized DEMO account is created through the backend setup script.

## Verification

Run lint/TypeScript, production build, browser login with wrong/correct password, cookie checks, CSRF rejection, the existing full Registry flow and states suite. Check the sign-in page at desktop and 390px.

## Result

Completed 2026-12-05. The application signs in with database email/password accounts, stores the session in an HttpOnly cookie, and forwards authenticated API calls server-side. Clerk SDKs, provider and proxy middleware were removed. Existing Registry permissions and behavior were preserved.

Verified frontend lint/TypeScript and production build. Both real browser suites passed: wrong/correct password, HttpOnly/SameSite cookie, cross-origin logout rejection, the complete Registry workflow, CSV, groups, notifications, draft retention, state/permission displays and logout followed by unauthorized API access. Sign-in screenshots at 1440px and 390px are in `.tmp/registry-proof/login-desktop.png` and `login-mobile.png`; mobile has no page overflow.

The default development account is `demo@exajun.local`, with credentials kept only in the API's ignored `.tmp/local-account.json`. Backend setup and security behavior are documented in `exajun-api/docs/setup/database-auth.md`. No new frontend dependency was added; no application deployment was performed.
