# 01 · Exajun design system

Status: done

**Request:** Build design system exactly as shown in attached image.

## Goal

Rebuild the dashboard at `/` from scratch as a faithful implementation of the supplied 1536 × 1024 design system image, branded Exajun. Preserve its composition, density, text, metallic edges, dark surfaces and component inventory, with usable controls and an adapted mobile layout.

## Out of scope

Live robot management, authentication, backend changes and deployment.

## Decisions

- The attached image is the visual source of truth. After approval, the user explicitly chose to rebuild from scratch rather than restore the deleted dashboard files. Create the new implementation in src/features/exajun and retain the approved component inventory and interaction scope.
- Use Exajun instead of Robotex, as explicitly requested by the user. Display EXAJUN in the uppercase logo treatment and use Exajun in accessible labels. The current app already uses this branding. Copy all other visible reference labels and values where practical.
- Values such as 24 total robots, 22 online, 98% health, chart points, alerts and table rows are design specimens from the reference, not live telemetry. Preserve the existing local demo interactions.
- Keep the existing generated robot and space atlas. It is replacement art, so exact image fidelity cannot be claimed. The profile currently uses a generic icon; mark and report that remaining placeholder.
- Use a standard icon library for interface icons instead of the current handwritten SVG paths. Lucide React is the proposed dependency; check its official documentation before use. Brand geometry and data charts are not interface icons.
- Retain Rajdhani for narrow interface text, Exo 2 for the italic hero, and Plus Jakarta Sans for the type specimen. Font equivalence outside the named specimen is estimated from the screenshot.

## Context

Read AGENTS.md, design.md, the existing RobotDashboard files, demo-data.ts, app/page.tsx, app/layout.tsx, app/globals.css, public/images/README.md, package.json and prompts/TEMPLATE.md. Applied the develop skill and read its build flow and UI guide. Read installed Next.js CSS and font documentation under node_modules/next/dist/docs/app/getting-started/.

The older stack spec mentions src/app and scripts not present in this checkout. Use the existing app directory and actual package.json commands for this UI task.

## Approach

The reference canvas is 1536 × 1024. At that width, estimate outer horizontal gutters at 14px, sidebar width at 180px, dashboard left edge at 209px, top bar bottom at 70px, hero bottom near 270px, dashboard cards between 278px and 526px, component row between 548px and 767px, and bottom row between 785px and 1002px. At 1440px, scale horizontal proportions by 0.9375 and preserve readable type and control heights. These are image estimates to verify in a browser, not measured source design values.

Match these surfaces:

- Sidebar: planet brand, eight navigation items, illuminated Dashboard selection, red Alerts count, Earth detail at the bottom.
- Header: chamfered search field with search icon and keyboard hint, notification bell/count, circular avatar, user name, administrator subtitle and account chevron.
- Hero: space panorama, two line italic headline, Control / Monitor / Optimize subtitle and yellow rule. Right side contains Fleet Overview with total and three status counts, and System Health with a metallic circular gauge and vertical bars.
- Dashboard: three robot image cards and unit counts; white efficiency and red uptime chart with grid, legend, time ticks, period selector and 98.2% marker; three alert rows with semantic icons, timestamps and overflow actions.
- Component row: typography specimen with Aa, font name, sample sentence and six size/line height pairs; ten labeled palette swatches in two rows; primary, secondary, ghost and icon buttons; Online, Offline, Maintenance, Error and Beta tags; search, select, date, toggle and numeric stepper.
- Bottom row: robot summary card with image, ID, status, three metrics and detail button; six column table with four sample rows and pagination specimen; warning confirmation dialog specimen; open profile menu; navigation chips above Day/Week/Month switch.

Use shared CSS variables for colors, font sizes, line heights, spacing, panel cuts, borders, controls and effects. Existing palette: #FFFFFF, #A6A9B2, #687280, #1A1B1F, #2F3238, #886DFF, #22C55E, #F59E0B, #EF4444, #3B82F6. Proposed additional tokens: canvas #08090B, panel #101114, metallic edge #72747A, spacing 4/8/12/14/16/18/20/24/32px, panel cut 10px, control cut 7px, control height 36px, input height 32px and reference sidebar width 180px. Consolidate existing duplicate literals as components are touched. Typography specimen pairs: 32/40, 24/32, 20/28, 16/24, 14/20 and 12/16.

At 390px, place navigation horizontally, stack hero and dashboard cards, wrap component panels according to their content minimum widths, and make the table scroll inside its panel. Preserve order and readable controls, without page level horizontal overflow. Keyboard focus, accessible icon labels, dialog focus handling, hover, active and disabled states remain available. Filters show an empty state when there are no matches; this static preview has no network loading state.

## Steps

- [x] 1. Inspect the starting state and map the reference. Existing dashboard files were deleted before implementation; the user chose a fresh rebuild, so a baseline render was unavailable. Capture the new page for comparison instead.
- [x] 2. Consolidate shared tokens and build shell, panel geometry, typography, borders and imagery cropping. Check the reference proportions in the browser.
- [x] 3. Build every dashboard and component specimen with Lucide interface icons. Check labels and initial values against the image.
- [x] 4. Exercise local interactions, responsive layout and keyboard access. Fix tablet health chart overflow and preserve focus when removing alerts or chips.
- [x] 5. Run required checks, capture final production screenshots, list residual visual differences and complete this plan's Result.

## Files

- Change: app/globals.css, app/page.tsx, design.md, package.json, package-lock.json.
- Create: src/features/exajun/ExajunDashboard.tsx, ExajunDashboard.module.css, components.tsx, PerformanceChart.tsx and demo-data.ts.
- Preserve the user initiated deletion of src/features/robotex; no restoration was performed.
- Create: visual verification screenshots and a concise comparison report under docs/reviews/.
- Update: this plan and prompts/README.md when the work is complete.

## Acceptance criteria

- WHEN the home page opens on desktop THE SITE SHALL show every section in the reference, in the same hierarchy and relative arrangement.
- WHEN components render THE SITE SHALL use shared tokens and consistent chamfered borders, dark textures, semantic colors and reference typography treatments.
- WHEN a control is used THE SITE SHALL preserve the documented local demo behavior, including search/filtering, chart period selection, swatch copying, alerts, dialogs, inputs and chips.
- WHEN the viewport is 390px THE SITE SHALL keep content readable and accessible with no page level horizontal overflow.
- WHEN reporting completion THE REPORT SHALL include actual check results, screenshots, estimated values and remaining asset differences.

## Verification

Run npm run check and npm run build. Start the app and inspect `/` at 1536 × 1024, 1440 × 1024 and 390 × 844 using available browser tools. Compare desktop panel bounds and visual styling with the image. Check console errors, keyboard navigation, search with no matches, filter reset, chart selectors, clipboard feedback, alert acknowledgement, confirmation/cancellation, toggle, stepper and chip removal. Save screenshots and report failures honestly. No backend or analytics checks apply.

## Risks and open questions

Original artwork and source font files from the screenshot are unavailable. Existing replacement art and font approximations prevent an honest promise of pixel identical imagery. Browser rendering may introduce minor differences. Lucide was installed without a paid service. The user approved the plan and explicitly authorized rebuilding from scratch after the prior dashboard files were deleted.

## Result

Rebuilt from scratch under src/features/exajun with Exajun branding. The user authorized the change from refinement to rebuilding after the prior files were deleted. All requested visual sections and local interactions are implemented. Shared primitives and tokens support reuse.

`npm run check`, `npm run build`, `git diff --check` and 14 groups of production browser checks passed. Screenshots were inspected at 1536px, 1440px and 390px; horizontal overflow was checked at six widths. The new implementation corrects tablet chart overflow and preserves focus for dialogs and removable elements. Original art and exact interface fonts remain unavailable, so pixel identical imagery is not claimed.

Evidence and residual differences: [verification report](../docs/reviews/exajun/verification.md).

Suggested single prompt: Rebuild the attached design system from scratch in this Next.js app, use Exajun branding, reuse the available replacement atlas, make every demo control work locally, and verify the desktop and mobile layouts.
