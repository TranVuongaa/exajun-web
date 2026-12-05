# Shared dashboard verification — 2026-12-05

Implementation: plan 05. Browser: headless Chrome via the existing local Playwright installation. Tested the production build at localhost:3100 against an isolated, temporary HTTP fixture at 127.0.0.1:3101. No fixture is imported by application code, no dependencies were added, and no production data or robot commands were modified.

## Commands

- `node --version`: `v26.8.1`; satisfies Next's lockfile requirement `>=20.9.0`.
- `npm run lint`: exit 0 (`eslint`).
- `npm run check`: exit 0 (`eslint . && tsc --noEmit`).
- `npm run build`: exit 0. Compiled successfully; TypeScript finished; generated 9/9 static pages. `/` and `/robots` both appear as partial prerender routes with dynamic streamed content.
- `git diff --check`: exit 0.

An initial type check encountered stale generated route references after moving the page files. A successful production build regenerated them; the subsequent check passed. No app-level workaround was needed.

## Browser evidence

- [results.json](results.json): all eight menu destinations, their headings and URLs; existing header/sidebar DOM nodes remained connected through every transition; **0 document navigations** and **0 browser runtime errors**.
- [flows.json](flows.json): authenticated/unauthenticated navigation, direct tab URLs and refresh, Back/Forward, persistent account popover, organization preservation and clearing old scoped UI, global search, notification confirmation, empty inventory, offline robot indicator, stale data on API failure and sign-out. No runtime errors.
- [states.json](states.json): loading and membership error keep the shell usable; each secondary section has document width exactly 1440/390 at its corresponding viewport; mobile account popover fits; Ctrl+K focuses the shared search.
- Registry tabs (Robots, Groups, Registration requests, Audit) exercised in the menu harness.
- The exact `DEMO • Sample data` phrase is absent. Backend demo record indicators remain visible.

## Visual comparison

Reference: existing `docs/reviews/exajun/exajun-1440.png` and the current dashboard CSS/tokens. No new design image was supplied and no pixel values were estimated from an image.

Inspected all four screenshots:

- [Dashboard 1440](dashboard-1440.png)
- [Robots 1440](robots-1440.png)
- [Dashboard 390](dashboard-390.png)
- [Robots 390](robots-390.png)

Expected differences from the old dashboard:

1. Header uses Registry search, backend notifications and the signed-in account, replacing the sample profile and sample notification counter.
2. Preview notice appears inside dashboard content; the hardcoded overview says Preview instead of Live.
3. Component reference is within the content column, rather than spanning below the sidebar; this keeps the shared frame around all content.
4. Sidebar is the same on both routes; on mobile it remains a horizontally scrollable icon menu. The Registry's secondary tabs remain inside its content.
5. Other menu destinations show only their corresponding existing preview content, instead of scrolling the overview.
6. Removed the sample Alerts badge from global navigation; sample alerts remain within explicitly labelled preview content.

No document-level horizontal overflow at 1440 or 390. Registry tables and secondary tabs retain their own horizontal scrolling. Supplied dashboard artwork and existing robot-image placeholders are unchanged.

Additional state screenshots: [membership loading](loading.png), [API error with stale inventory](stale-api-error.png).

## Limits

The real backend was not listening locally during verification. These are frontend behavior tests with simulated contracts, not proof of production backend connectivity, real organization permissions or real robot operation execution. Import/export, mutation success/failure and real-device actions were not submitted against a real backend; their existing code paths were retained. The fixture provides an offline robot, empty groups/requests/audit data, two organizations and a notification for UI checks.

## Approved project memory edit

The user approved updating the **Frontend application** ownership bullet in AGENTS.md to record:

> **Frontend application:** Next.js App Router, React and TypeScript. Authenticated routes live under `app/(dashboard)` and share one persistent dashboard shell; menu navigation changes the content outlet through Next.js links. `/` and `/robots` keep their public URLs; sign-in/sign-up stay outside this shell. React components own interface interactions and presentation of backend data.

Saved to AGENTS.md after user approval, retaining its existing framework ownership responsibilities.
