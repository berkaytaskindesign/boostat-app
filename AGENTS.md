# Boostat

One project with two parts: the app, and the design system it is built with (a Chakra UI v2 theme with the Midday look). This is the only place the design system is edited. It started as a copy of the boostat-chakra-theme repository.

## Working on both

- App code imports components and icons from `@ds` (`src/design-system/index.ts`), never from Chakra or an icon library.
- Fix a look in the design system when it should change everywhere. Style it in the app only when it belongs to one screen.
- When a component's look changes, update its example in `src/pages/design-system` if needed, `src/design-system/docs/decisions.md` if a decision changed, and `src/design-system/CHANGELOG.md`.

## Design system rules

These apply to everything in `src/design-system`.

- Chakra UI v2 only (`extendTheme`, `ComponentStyleConfig`, `createMultiStyleConfigHelpers`). Never use v3 APIs (`createSystem`, `defineRecipe`, `Dialog`, `Field`) or Tailwind.
- Theme lives in `src/design-system/theme/` following Chakra's recommended structure: `index.ts`, `styles.ts`, `foundations/`, `components/` (one file per component).
- Visual reference is Midday: `reference/midday/packages/ui`. Read `src/globals.css`, `tailwind.config.ts` and the matching component file before styling a Chakra component.
- Colors go in `semanticTokens` with light and `_dark` values. No hardcoded hex values or Chakra palette colors (`gray.800` etc.) in component files.
- Midday style: monochrome, square-cornered buttons (radius 0), Hedvig Letters Sans/Serif, subtle focus ring, red only for destructive.
- Max font weight is 400 (Hedvig has a single weight). Use size and color for hierarchy, never bold.
- Headings 20px and up use the serif; smaller headings (xs, sm) use the sans. Body text is 14px. Body, UI, and mono stay Hedvig Letters Sans.
- Radii scale is all zero; use full only for avatar, switch, and radio. Slider track and thumb stay square. Modals and drawers are square.
- Selection controls use Midday’s single size: checkbox and radio 16px, switch 44×24, slider track 8px, thumb 20px and square. The one exception is the 28×16 `sm` switch for tables. Do not add other sizes or a round slider thumb.
- Icons come from `src/design-system/icons` (`Icons.Name`), IBM Carbon glyphs from `@carbon/icons-react`, via Chakra `<Icon>` with `icon-sm`/`icon-md`/`icon-lg` sizes. Import icon libraries only in `src/design-system/icons`. Never use Chakra's built-in icons or `@chakra-ui/icons`. Import CloseButton, ModalCloseButton, DrawerCloseButton, PopoverCloseButton, Select, Checkbox, NumberIncrementStepper, NumberDecrementStepper, AccordionIcon, AlertIcon, FormErrorIcon, Avatar, TagCloseButton, MenuItemOption, StepIcon, StatArrow, AlertDialog, Drawer, Breadcrumb, useToast, CircularProgress, Skeleton, SkeletonText, and SkeletonCircle from `src/design-system/components`.
- Labels (Tag, Code, Kbd) are square, fontWeight normal, never uppercase. Tag and Kbd are 12px. Code is 0.875em so it scales with the surrounding text. Default look is bg accent with muted-foreground text. Use a Tag for lists of several items and for anything Boostat assigns (segment, source, "Shared", "You"); everything else is plain text, and a prompt's status is `StatusText`. Tag is the only label: it has the compact badge size plus larger sizes, and it can hold an icon and a close button. Avatars are round by default with a square variant for companies/logos; no per-name colors.
- Interaction states: hover = 90% bg via color-mix, active = 80%, disabled = opacity 0.5 with no hover/active. Ghost/outline hover uses accent.
- Focus is the offset outline ring everywhere: buttons, fields, checkbox, radio, switch, slider thumb. There are two exceptions. Search boxes: their border turns `focus-border` (ink), with no ring. Tabs: the ring is inside the tab, because their list scrolls and would cut it off.
- Anything you can fill in or tick has a `control-border` outline (3:1). The exception is search boxes: they sit beside outline buttons, so they use `<Input variant="search">` (or `SearchField`) with the lighter `border`. Invalid fields get a `destructive-text` outline, and their message starts with an icon.
- Ignore colorScheme in component styles; color comes from variants and semantic tokens only.
- Keep Chakra's variant names; add new variants rather than renaming.
- Check whether a component is multipart before overriding it. If it is, use `createMultiStyleConfigHelpers` with its parts.
- Floating layers use `floating` (or `sheet`) with `floatingDark`, so they stand out in dark mode.
- Surfaces are flat. No shadows except overlay, used only on floating layers (Popover, Menu, Tooltip, Toast). Cards default to background + 1px border. Tables default to Midday's full grid (minimal for row lines only, interactive for clickable rows); headers are 32px high without a background, 12px, sentence case, muted. Numbers in tables and Stats are right-aligned (tabular figures if the font supports them). Stat numbers use the serif font. StatArrow comes from `src/design-system/components`.
- Chart colours are the `chart-*` tokens, used only through `src/ui/charts.tsx`. Pass `kind="sentiment"` when the parts are good, neutral and bad. Everything else is mulberry. Fills are at least 3:1 against the page and printed numbers 4.5:1.
- Inside a Card, use the minimal table so borders don't double.
- Steps in a dialog use the `step` prop of `Dialog` ("Step 1 of 2"), not a Stepper. A side task opens a smaller dialog on top. Keep buttons clickable and show what is missing. Labels name only the action, not credits.
- Row actions share the last table column, with the star at the far right.
- Filters that change a whole page go in its header, with `FilterHeader`. Filters for one table go in the `Toolbar` above it.
- Links in table cells use `CellLink`: a faint `border` underline that turns `muted-foreground` on row hover or focus. In a `cell.title` cell the link fills the cell, so clicking anywhere in it opens the row.
- Inline links are underlined; use variant="plain" only where context makes links obvious.
- Tabs default to the segmented control (accent bar, active tab on `segment` with a 1px ink line under it); line is a 1px underline. Tabs have one size. Breadcrumb comes from `src/design-system/components` (Carbon chevron separator); breadcrumb links are not underlined at rest. Stepper indicators are square, 24px.
- Alerts are monochrome except error (red border + destructive-text). Toasts use the Alert toast variant (floating panel, overlay shadow); error toasts keep that panel with a destructive border and destructive-text. Toasts appear bottom-right (top on mobile). Use CircularProgress from src/design-system/components. Skeletons shimmer (static with reduced motion).

## Folders

- `src/design-system/theme`: foundations, global styles, and one file per component.
- `src/design-system/components`: wrappers that set a default the theme cannot, plus a re-export of Chakra.
- `src/design-system/icons`: the Carbon icon set. Import icon libraries only here.
- `src/design-system/docs`: design decisions and migration notes.
- `src/pages/design-system`: the design system page (`/design-system`). It shows the real components from `@ds` and `src/ui`, in light and dark. When the app starts using a new component or pattern, add an example here. There is no Storybook.
- Everything else in `src` is the app. See README.md.

## Verify

- `npx tsc -b`
- `npm run lint`
- `npm run dev`, then `/` for the app and `/design-system` for the design system

## Visual reference

`reference/` is gitignored. It is an optional local checkout of Midday (AGPL-3.0), used only to look at:

```
git clone https://github.com/midday-ai/midday.git reference/midday
```
