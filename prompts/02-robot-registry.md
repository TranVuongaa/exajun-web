# 02 · Robot Registry

Status: approved

**Request (translated):** 1. Install Swagger. 2. Prepare an implementation plan for every feature in 01-robot-registry.png.

**Clarification:** The user selected “Prepare the plan for review first.” No frontend application code was changed during planning.


## Approved implementation clarification (2026-12-03)

The user selected node-postgres (`pg`) against Supabase PostgreSQL and Supabase Auth email/password sign-in. All Registry sample data must be seeded into the database and persisted there. UI mutations read and write the real database; an in-memory store or browser-only persistence does not satisfy the request. Robot records, telemetry timestamps, and certificate results are synthetic and must be labeled DEMO. There is no external CA yet, so certificate issuance/rotation is explicitly simulated, with outcomes and audit records persisted in the database. The database target is being clarified because no connection configuration exists in the repository. This clarification overrides the earlier prohibition on simulated certificate outcomes for the demo environment only. Live CA/device integration remains future work.

## Goal

Build `/robots` from `public/images/module-mockups/01-robot-registry.png`, using real APIs for inventory, registration, groups, requests, identity, credentials, history, CSV, and onboarding. Every visible control in the image is mapped below.

## Out of scope

Do not build functionality inside Device Management, Telemetry, Robot Dashboard, Firmware & OTA, Test Management, AI Integration, Settings, or Help from this image. Preserve existing module routes in the sidebar. Entries without a page must show “Not implemented” rather than simulate a successful action. Keep the current dashboard and add `/robots` as a separate route.

## Decisions

Keep the existing Next.js App Router 16, React 19, TypeScript, CSS modules/design tokens, and lucide-react. Do not add a UI framework. The backend owns the HTTP contract; see the [API plan](../../exajun-api/prompts/01-robot-registry.md). Documented endpoints are proposals and may be integrated only after the backend publishes a working contract.

Follow the desktop image and rearrange mobile content by priority. Use English UI copy as shown, with clear error messages. Display UTC timestamps in the browser's timezone, including a timezone label and ISO tooltip. Never copy image statistics or certificate expiry dates into live mode.

Proposed global search scope is robots/sites/groups within Registry, not all modules. Multiple selection supports export or group assignment per robot with individual results; do not add bulk archive. Changing filters or pages clears selection to avoid acting on hidden rows. Selecting a row to view detail is separate from its checkbox.

## Context

Reviewed the full 1536 × 1024 image, `AGENTS.md`, the design system plan and related implementation, `app/globals.css`, `src/features/exajun/components.tsx`, `package.json`, and the backend scaffold and architecture. Existing primitives include Button, Panel, Status, RobotArt, and design tokens. RobotArt currently has a yellow arm rather than the white arm in the image. Prefer the record's imageUrl; otherwise use a labeled placeholder and do not present it as a real image of that robot.

## Approach

### Layout and tokens

Place the sidebar on the left and the topbar across the remaining width, followed by the page title/actions. The main area has two columns: approximately 60% inventory and 40% robot detail. These proportions are estimated from the image and require comparison at 1440px. The image sidebar is approximately 220px; the existing token is 180px. Propose `--registry-sidebar-width:220px` for the Registry shell only if comparison requires it. Proposed topbar: `--registry-topbar-height:60px`; detail minimum width: `--registry-detail-min:360px`; gaps use `--space-3`/`--space-4`. Do not hardcode these values inside components.

Use existing `--background`, `--panel`, `--panel-fill`, `--border`, `--foreground`, `--secondary`, `--text-soft`, `--silver-fill`, `--control-fill`, `--chamfer`, `--panel-cut`, `--control-height`, spacing, and typography tokens. Page title: `--text-3xl`; panel title: `--text-xl`; body: `--text-base`; table: `--text-sm`; timestamp: `--text-xs`. Active/valid uses success, pending uses warning, retired uses muted, and archive uses danger. Register/Edit/Assign/Rotate buttons remain neutral. Use Lucide icons for robot, search, upload/download, plus, more, certificate, check, users, archive, bell, and settings/help.

At 1440px, use two columns and one filter row when space permits. Below approximately 1100px, move detail below inventory or into a drawer on selection. At 390px, turn the sidebar into a toggleable menu, wrap title/actions, display stats in a 2 × 2 grid, and allow horizontal tab scrolling. Keep the table inside a labeled scroll region without making the page scroll horizontally. Detail/modals use full width with scrollable content. Breakpoints are proposals requiring visual checks, not exact measurements from the image.

### Complete feature coverage

| Area / control | Behavior and data | Completion condition |
| --- | --- | --- |
| Logo, seven sidebar modules, Settings, Help | Robot Registry is active; navigate only to existing routes; clearly identify unbuilt entries | No dead links or simulated navigation |
| Global search | Debounce 300ms, call registry/search, group robot/site/group results, support keyboard selection; site/group results apply filters | Discard old responses after query changes; provide empty/error states |
| DEMO • Sample data | Show only in development fixture mode, labeling demo data; omit demo badges in live mode | Never mix demo and real data |
| Bell and unread dot | Notifications popover, mark read, navigate to resource; badge from unreadCount | No hardcoded red dot |
| Avatar/name/role/caret | /me, account menu, sign out; initials when the avatar is missing | Never hardcode Vuong Tran/Administrator |
| Title/subtitle | Robot Registry / Identity, ownership and lifecycle | Match the image's hierarchy and placement |
| Import CSV | File picker dialog, template, row/error preview, commit, progress/result | No writes before confirmation; errors identify rows |
| Export | Export current filters or selected IDs and download; disabled while pending | Complete authorized data; report limit errors |
| Register Robot | Form for name,serial,model,owner,optional site,tags; submit creates pending robot + request | Validate, prevent double submission, open new detail |
| Four statistic cards | Total registered, active, pending, retired from summary; lifecycle card clicks apply filters | Accurate counts with independent loading/error states |
| All robots tab/count | Inventory and summary total | No fixed count of 24 |
| Groups tab/count | List name/description/member count, create/edit/delete, view members through filters | Nonempty groups cannot be deleted; conflicts are clear |
| Registration requests/count | Pending by default; approved/rejected filters; detail, approve, rejection reason, resubmit | Enforce admin permissions; approval does not imply active |
| Audit log tab | Actor/action/robot/date filters and paginated audit list | Timestamps, actors, safe changes; no editing |
| Robot Inventory heading/count | Showing X of total from response; filtered total is separate from card totals | Empty shows 0, never a range from 1 to 0 |
| Inventory search | ID/name/serial; synchronize query with URL | Search/filter changes reset page=1 |
| Type, Lifecycle, Site selects | Type/model and site from catalogs; default All; user can select industrial arm | No hardcoded filter hiding other types |
| Header and row checkboxes | Select all on the current page, indeterminate state, selection count | Accessible names; never silently select all pages |
| Robot ID sort arrow | Toggle ascending/descending server sorting with a stable tie breaker | Icon reflects actual sorting |
| ID/Name/Type/Serial/Site/Lifecycle | Backend DTOs; null site means Unassigned; never infer capabilities from icons | Wrap/tooltip long content without overlapping columns |
| Last seen | Heartbeat-based online/offline/unknown; timestamp when offline; stale banner on refresh failure | Network errors never imply an offline robot |
| Row Actions ⋯ | View, Edit identity, Assign group, Archive according to permissions | Keyboard menu; no accidental row selection |
| Rows per page and 1..4/prev/next | Options 6/12/24/50; totalPages derived from total; page/pageSize in URL | Never hardcode four pages; disable boundary controls |
| Detail header and image | displayId + Robot Identity, imageUrl and alt/name | Row selection loads the correct robot without response races |
| ID/name/serial/model/owner/site/capability/tags | GET robot detail; labels match the image | Preserve null/empty meanings without demo substitution |
| Identity/Credentials/History tabs | Identity metadata + certificate summary; Credentials public metadata/operation; History robot audit | Preserve selected robot when switching tabs |
| Certificate status/fingerprint/expiry | Backend metadata; tooltip/copy full public fingerprint; timezone on expiry | Distinguish valid/expired/revoked/missing/pending beyond color |
| Rotate Certificate | Confirmation naming the robot, submit operation, poll to terminal state, retry errors | Report success only after backend confirmation |
| Edit Identity | Prefilled form, version submission, backend field restrictions | 409 prompts reload/review rather than silent overwrite |
| Assign Group | Multi-select from group API, save replacement membership | Show server result and refresh groups/counts |
| Archive Robot | Confirm name and reason; admin only; disabled when retired | Change lifecycle only after successful response |
| Recent Audit Events | Four latest events, timestamps, History link | Refresh after mutation; use persisted records |
| Three onboarding steps | Identity verified / Certificate issued / Assigned to site, each with timestamp/status | Unfinished steps are pending; expired certificates never appear valid |

### Supporting flows for the tabs

The image shows only the default tab. Other modals/tabs are proposed designs using the same design system. Groups needs create/edit forms, a member list, and delete confirmation. Requests needs pending/approved/rejected states, requester, timestamps, rejection reasons, and permitted actions. Identity verification and certificate issuance appear in detail when onboarding is incomplete, using evidence/CSR inputs according to the approved backend protocol. Never ask users to paste a private key. Disable rotation with an explanation if the provider/CSR is unavailable.

Each form has labels, required hints, inline errors, a server error summary, pending state, and cancel. Escape closes a modal when it is not submitting. Trap focus and return it to the trigger. Destructive actions have dedicated confirmation. If a dialog is dismissed during a mutation, reopening must retrieve server state rather than submit again.

### Data flow and states

`app/robots/page.tsx` composes the shell and Registry feature. Centralize requests, typed responses, auth headers, timeout/abort, and errors in the API module. Generate types from working OpenAPI rather than manually copying DTOs. Store q/type/lifecycle/siteId/groupId/page/pageSize/sort/tab/robotId in the URL so reload and back navigation work. Keep only selection/form state in client state.

After mutations, invalidate/refetch the list, detail, summary, relevant tabs, and audit. Do not optimistically update lifecycle/certificates. Poll every 30 seconds while visible; cancel requests on unmount or robot changes. Poll operations faster, with backoff, stopping at terminal states. On 401, enter the agreed login flow. On 403, show permission denial. On 404, clear detail and offer list reload. On 409, retain drafts and request reload/reconciliation. On timeout/503, retain old data with stale status and retry. Never share private data caches across users.

Loading uses skeletons with matching height. Empty inventory shows “No robots yet” and Register when permitted. Filtered empty results offer Clear filters. Partial failures show Retry only in affected panels. Offline browsers retain the previous snapshot with its update time and a banner. Distinguish stale backend heartbeats from stale HTTP fetches. Unavailable data sources/auth must show unavailable rather than automatically falling back to demo data.

Proposed backend roles are Viewer/Operator/Administrator; all business rules are in the API plan. Auth UI/session handling is absent from the current code, so login/session integration is a dependency for live Registry. Never expose a service key in the browser. Configure CORS origin and API base URL per environment.

## Steps

- [ ] 1. Confirm the API plan and auth/session dependency; export OpenAPI/types and local fixtures. Check: authenticated /me, 401/403, and correct organization access. AC-1, AC-8.
- [ ] 2. Build the route/shell, additional tokens, primitives, and responsive layout. Check: navigation, keyboard use, and no overflow outside the table at 1440px/390px. AC-2.
- [ ] 3. Integrate summary/search/filters/sort/pagination/selection and identity detail. Check: URL reload, empty/error/stale states, and no response races. AC-3, AC-4.
- [ ] 4. Build register/edit/groups/request review and audit/history. Check: happy paths, duplicates, 409, permissions, and transaction errors. AC-5.
- [ ] 5. Integrate certificates/onboarding/archive after a real CA protocol is available. Check: pending/failed/expired states and confirmed success. AC-6.
- [ ] 6. Build CSV preview/commit/export and notifications/account menus. Check: invalid/empty files, filtered export, and sign out. AC-7, AC-8.
- [ ] 7. Visually verify every control in the matrix at 1440px/390px, fix differences, test flows, and hand off. AC-1 through AC-8.

## Files

Create: `app/robots/page.tsx`; `src/features/robot-registry/` with shell, stats, inventory, filters, detail, tabs, forms, CSV dialogs, and stylesheets; `src/lib/api/` for requests/types/error handling; generated OpenAPI types and tests using the approved framework.

Change: `app/globals.css` only for approved additional tokens. Reuse or extend primitives in `src/features/exajun/components.tsx` without changing the dashboard. Add navigation from the existing shell where appropriate. Do not rewrite the demo dashboard to build Registry.

## Acceptance criteria

- AC-1: Live mode uses real API data and sessions; demo mode is separate and clearly labeled.
- AC-2: Layout, typography, controls, and semantics match the image and support keyboard use at 1440px/390px.
- AC-3: Search/filter/sort/pagination/selection/export scopes are correct, and URL reload preserves queries.
- AC-4: Detail provides all fields and clear null/unknown/stale/loading/error states; rapid selection never displays an old robot response.
- AC-5: Registration, identity editing, groups, request review, and audit work through the backend with validation and conflict handling.
- AC-6: Credentials, archive, and onboarding show only confirmed outcomes; expired/revoked/failed states differ from valid.
- AC-7: CSV preview/commit/export are complete, row errors are clear, and no partial file writes or double submissions occur.
- AC-8: Notifications/account menus and permissions agree with the backend without leaking credentials or another organization's data.

## Verification

Run existing commands: `npm run lint`, `npx tsc --noEmit`, and `npm run build`. Do not call `npm run typecheck`, which does not exist. No frontend test framework is installed; select and approve dependencies before installation. Prefer browser e2e tests of behavior over markup snapshots.

Capture and compare screenshots at 1440px and 390px, recording estimated values and asset differences. Check every row in the coverage matrix. Exercise register → approve → verify → issue → assign site → active → edit/group → rotate → archive, plus permission denial, duplicate serials, rejection/resubmission, CA timeout, and reconnection. Test CSV with Vietnamese diacritics, quoted commas, oversized files, zero rows, duplicate serials, and formula cells. Verify user A cannot read organization B's robots through URLs or export. Failure stubs belong only in tests, never the live runtime.

## Risks and open questions

Role/tenant/serial/lifecycle rules, CA/CSR provider, heartbeats, auth sessions, and catalogs require approval through the API plan. Inventory may be completed first, but the entire module is not complete while credentials remain blocked. Sidebar scope covers navigation, not implementation of the other six modules. No separate white robot image is available; use a licensed asset or an accepted placeholder.

## Result

Approved by the user on 2026-12-03. The plan covers the image's controls and supporting behavior for tabs/modals not shown open. Implementation preflight has started. No Registry application code or frontend dependencies have been added yet; the database client and sign-in method are awaiting clarification in the API plan.
