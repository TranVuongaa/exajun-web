# EXAJUN design system

Source: user-provided dashboard reference image.

## Character
A compact, cinematic robot command center: near-black layered surfaces, chamfered panel corners, thin metallic borders, white controls, and restrained semantic color. Space and robot imagery anchor the upper dashboard and robot cards.

## Build mandate
Preserve the reference composition: left navigation beside the search/account bar, space banner with fleet and health summaries, then fleet, performance, and alerts. Below, span the full canvas with typography, palette, buttons, tags, and inputs, followed by card, table, dialog, menu, chips, and segmented switch specimens. Do not add marketing content.

## Tokens and components
Shared palette, spacing, typography scale, geometry and surface tokens are in `app/globals.css`. Scoped layouts and component states are in `src/features/exajun/ExajunDashboard.module.css`. Reusable panels, buttons, status tags and robot artwork live in `src/features/exajun/components.tsx`. The chart is in `PerformanceChart.tsx`, and `ExajunDashboard.tsx` composes the page. Interface icons use Lucide React. Rajdhani approximates the reference's narrow interface lettering; Plus Jakarta Sans is used for its typography specimen and Exo 2 for the hero headline.

## Responsive behavior
Desktop retains the reference grid. At narrower widths the sidebar becomes icon navigation and panels wrap. Mobile uses horizontal icon navigation, stacked dashboard panels, and a two-column component gallery. Tables scroll within their own container when necessary.

## Assets and data
`public/images/robotex-atlas.png` contains generated replacement artwork, not the original source assets. The top half supplies the space banner; the lower thirds supply humanoid, robotic arm, and mobile robot imagery. The atlas path is centralized in the `--artwork` token. The avatar uses a generic user icon in place of the reference portrait. `src/features/exajun/demo-data.ts` contains local sample values from the reference and illustrative week/month series. The page is a design-system preview with no live robot or authentication service. The reference's Live label is specimen copy, not a connectivity indicator.

## Interaction
Search and type/status selection filter the sample table. Fleet cards select a type. Period selection and the segmented switch update the chart. Palette swatches copy their hex value. Alerts can be inspected and acknowledged. Native dialogs show details and demo restart confirmations. Toggles, steppers, menus, and removable chips retain local state. Keyboard focus is visible and Command/Control+K focuses search.

All four sample table rows fit on page 1; additional pagination specimens are disabled. No remote requests are needed for the sample data, so there is no asynchronous loading state. Filtering provides an empty state, and clipboard failure opens a dialog with the copyable color value. Demo state resets on reload.
