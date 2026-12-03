# EXAJUN design system

Source: user-provided dashboard reference image.

## Character
A compact, cinematic robot command center: near-black layered surfaces, chamfered panel corners, thin metallic borders, white controls, and restrained semantic color. Space and robot imagery anchor the upper dashboard and robot cards.

## Build mandate
Preserve the reference composition: left navigation beside the search/account bar, space banner with fleet and health summaries, then fleet, performance, and alerts. Below, span the full canvas with typography, palette, buttons, tags, and inputs, followed by card, table, dialog, menu, chips, and segmented switch specimens. Do not add marketing content.

## Tokens and components
Shared color tokens are in `app/globals.css`. Scoped geometry, responsive layouts, and component states are in `src/features/robotex/RobotDashboard.module.css`. Rajdhani supplies the reference's narrow interface lettering; Plus Jakarta Sans is used for its typography specimen and Exo 2 for the hero headline.

## Responsive behavior
Desktop retains the reference grid. At narrower widths the sidebar becomes icon navigation and panels wrap. Mobile uses horizontal icon navigation, stacked dashboard panels, and a two-column component gallery. Tables scroll within their own container when necessary.

## Assets and data
`public/images/robotex-atlas.png` contains generated replacement artwork, not the original source assets. The top half supplies the space banner; the lower thirds supply humanoid, robotic arm, and mobile robot imagery. `src/features/robotex/demo-data.ts` contains local sample values from the reference. The page is a design-system preview with no live robot or authentication service.

## Interaction
Search and type/status selection filter the sample table. Fleet cards select a type. Period selection and the segmented switch update the chart. Palette swatches copy their hex value. Alerts can be inspected and acknowledged. Native dialogs show details and demo restart confirmations. Toggles, steppers, menus, and removable chips retain local state. Keyboard focus is visible and Command/Control+K focuses search.
