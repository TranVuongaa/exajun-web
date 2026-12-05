# 05 · Shared dashboard layout

Status: done

**Request:**
> 1.bỏ chữ ***DEMO • Sample data***\
> 2\. page /robots đang ko nằm trong menu, hãy thêm 1 menu trong dashboard chứ ko phải mở page hoan toàn khác.
>
> 3. mục tiêu là 1 page chính khi bấm vào các mục menu thì phần nội dung bên trong thay đổi chứ phần tab, menu,... ko đổi. Như là nhúng page vào vậy

## Goal

One persistent dashboard frame contains the navigation, header and account controls. Selecting a menu item changes only the content region. Robot Registry becomes the Robots menu destination inside this frame, including on direct visits to /robots.

## Out of scope

New backend endpoints, dependencies, robot capabilities, telemetry integrations and production implementations of the existing preview modules. No iframe.

## Decisions

- Keep the current dashboard's visual identity and navigation as the shared frame. Use a persistent Next.js nested layout and client-side Link navigation; URLs remain bookmarkable, including /robots and its existing query parameters.
- Dashboard shows the current overview. Robots shows the complete existing Registry. Fleet, Factory, Analytics, Alerts, Settings and System show their corresponding existing content in the central region instead of scrolling the whole dashboard. Use /?section=fleet (and factory, analytics, alerts, settings, system); invalid sections fall back to Dashboard.
- Keep the existing component reference accessible inside Dashboard so this refactor does not silently remove preview interactions.
- Keep the same sidebar/header structure across destinations; only active menu styling, page content and legitimate data values change. Mobile navigation remains available without horizontal page overflow. Registry's Robots/Groups/Requests/Audit tabs remain inside Registry.
- Remove the exact header phrase “DEMO • Sample data”. Preserve contextual DEMO indicators for backend demo records/operations. Clearly label dashboard preview content locally; hardcoded sample values must not be marked Live.
- Use the authenticated account in the common header, preserving Registry search, notifications, organization selection and sign-out. Do not carry over the dashboard's hardcoded sample administrator identity.
- No new visual tokens are proposed: reuse globals.css tokens, dashboard frame styling and Registry content styling. Preserve existing permission checks and backend confirmation flows.

## Context

- Read AGENTS.md, package.json, package-lock.json, prompts/TEMPLATE.md and prompts/README.md.
- Read app/layout.tsx, app/page.tsx, app/robots/page.tsx, app/globals.css, both feature components and their layout styles, and src/lib/auth/session.tsx.
- Installed lockfile versions: Next.js 16.5.0, React/React DOM 19.3.1, TypeScript 5.9.3, Tailwind 4.3.3, lucide-react 1.87.0. Next requires Node >=20.9.0; the root package declares no engines field.
- Read installed Next documentation: app/getting-started/layouts-and-pages.md, linking-and-navigating.md, server-and-client-components.md and app/api-reference/file-conventions/route-groups.md under node_modules/next/dist/docs/.
- Official documentation counterparts: https://nextjs.org/docs/app/getting-started/layouts-and-pages and https://nextjs.org/docs/app/getting-started/linking-and-navigating.
- Before implementation, read remaining relevant installed API references (Link, usePathname/useSearchParams, loading/error boundaries) and React documentation for context/state composition. Inspect src/lib/api/registry.ts and schema.d.ts before extracting existing API consumers; retain their contracts.

## Approach

Create app/(dashboard)/layout.tsx below the existing root layout. Move / and /robots pages into this group without changing their public URLs. Keep sign-in/sign-up outside the dashboard group. Authenticate and provide SessionProvider at the shared boundary while retaining backend authorization on API calls.

Extract DashboardShell into src/features/exajun with one sidebar, header and children outlet. Extract the Registry's existing backend-backed header interactions into shared components/context as needed within this feature; keep requests and response types in the existing API layer. Organization changes must clear incompatible selection/dialog state and carry the chosen org across navigation. Scope any new context to this dashboard layout.

Refactor ExajunDashboard to render overview/selected section content, with existing preview interactions retained. Refactor Registry to render its content, tabs, dialogs and operations without a second application frame. Search results navigate to the relevant Registry query. Shared controls show loading/error/unavailable states when the backend is unavailable, rather than sample data.

## Steps

- [x] 1. Read remaining docs/contracts and capture current desktop/mobile appearance. Check: record existing controls and URLs that must survive.
- [x] 2. Create persistent authenticated layout and shared navigation/header. Check: / and /robots use one frame and account controls still work.
- [x] 3. Render Registry inside the shared content outlet; remove the requested phrase. Check: filters, tabs, detail, organization and action flows retain their query/permission behavior.
- [x] 4. Convert dashboard menu anchors to content selection. Check: each item changes central content and active state, while frame state remains mounted; previews are clearly identified.
- [x] 5. Run verification and fix regressions. Check: retain terminal output and screenshots, record external blockers accurately.
- [x] 6. Complete Result and plan index; propose any AGENTS.md updates for approval.

## Files

- Create: app/(dashboard)/layout.tsx, shared shell/header components under src/features/exajun, and route loading/error boundaries where needed.
- Move/update: app/page.tsx → app/(dashboard)/page.tsx; app/robots/page.tsx → app/(dashboard)/robots/page.tsx.
- Change: src/features/exajun/ExajunDashboard.tsx and ExajunDashboard.module.css; src/features/robot-registry/Registry.tsx and Registry.module.css.
- Change if needed for extraction: src/lib/auth/session.tsx; reuse existing API definitions without contract changes.
- Update: this plan and prompts/README.md.

## Acceptance criteria

- WHEN navigating between Dashboard, Robots and other menu items THE SITE SHALL keep one consistent sidebar/header and replace only central content.
- WHEN opening /robots directly or refreshing a Registry query THE SITE SHALL show the same shared frame and requested Registry state.
- WHEN using browser Back/Forward THE SITE SHALL restore the route/section and correct active menu.
- WHEN viewing the header THE SITE SHALL omit “DEMO • Sample data”. Backend demo records and preview content remain distinguishable from live information.
- WHEN using Registry THE SITE SHALL preserve its tabs, search, permissions, organization selection, notifications, pagination, dialogs and confirmed operation states.
- WHEN data is loading, empty, failed, disconnected or stale THE SITE SHALL retain relevant existing indicators and keep navigation usable.

## Verification

- Check node --version against lockfile engines.
- Run npm run lint, npm run check (includes tsc --noEmit; no typecheck script exists), and npm run build. Include exit status and useful output.
- Browser verification at 1440px and 390px: capture Dashboard and Robots, compare consistent header/sidebar geometry and check overflow and mobile menu. No new design image was supplied; use current dashboard styling as reference.
- Click every menu item; test Dashboard ↔ Robots, direct /robots, refresh, Back/Forward, preserved shell state, and absence of document reloads during internal navigation.
- Exercise Registry tabs, filters, detail links, organization switch, search result navigation, notification actions and sign-out where the backend/account permits. Confirm organization switches clear incompatible selections.
- Check loading, empty, API error and existing stale/disconnected displays using available fixtures or browser request interception; clearly identify simulated states. Do not submit consequential robot commands against live devices for this layout verification.
- If authentication or backend access blocks a check, report the specific unverified behavior instead of marking it passed.

## Risks and open questions

- Shared header extraction must not duplicate profile/notification fetches or leave organization state inconsistent with Registry URL filters.
- Existing Dashboard is a design preview with hardcoded data and interactions. It must remain visibly a preview after removing the requested header phrase.
- This is a layout/behavior refactor spanning both pages, so AGENTS.md requires plan approval before app code changes. No spending or dependency additions are planned.

## Result

Implemented the persistent authenticated route-group layout, shared shell/header/context and embedded Registry. All eight menu destinations now change the content area. Removed the requested header phrase; backend demo record indicators remain. Dashboard preview values are explicitly labelled and no longer marked Live.

Validation: npm run lint, npm run check, npm run build and git diff --check all exited 0. Production-browser checks confirmed persistent header/sidebar DOM nodes and no document reloads across menu navigation; direct links, refresh, Back/Forward, Registry tabs, account popover persistence, organization switching, search, notification navigation and sign-out passed. Loading, empty, profile errors, offline robots and stale inventory were checked against an isolated temporary HTTP fixture. All sections fit at 1440px and 390px. See [verification report](../docs/reviews/shared-dashboard/verification.md), screenshots and JSON results.

Differences/limits: used existing reference screenshots plus source styling rather than capturing a new authenticated baseline before editing, since the real backend was unavailable. Browser plugin execution tools were unavailable, so used existing local Playwright/Chrome. No new packages or API contracts. Backend-connected operations and real permissions remain unverified; no live mutations were attempted. Shared header uses the real account contract instead of the original hardcoded dashboard profile. Frame retains desktop styling and the existing mobile icon-strip navigation.

Lessons: do not key the shared header by the org query parameter: normal navigation can make an implicit default org explicit and unnecessarily remount the header. Instead scope notification paging/search and Registry dialogs to the API scope while preserving the header node. A production build regenerates Next's route types after moving files.

Docs consulted additionally: installed Next Link, usePathname, useSearchParams, loading and error API references; React 19.3 https://react.dev/reference/react/createContext and https://react.dev/learn/preserving-and-resetting-state. Installed Next 16.5 error boundaries use the `retry` prop.

Suggested one-pass prompt: “Use a persistent authenticated dashboard layout for / and /robots; keep sidebar/header mounted, make all menu items swap the central content, preserve Registry query/actions/account controls, and remove only the DEMO • Sample data header phrase.”

The user approved the project-memory update after close-out. AGENTS.md now records the persistent dashboard shell, content-only menu navigation, preserved public URLs and separate sign-in/sign-up routes.
