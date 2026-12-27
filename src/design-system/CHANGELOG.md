# Changelog

## Unreleased

Changes made since the design system moved into the Boostat app.

- Dark mode `muted-foreground` is lighter (38% to 60%), so small text passes 4.5:1.
- New `control-border` token for the outline of fields and checkboxes: 50% grey in light, 45% in dark, at least 3:1.
- New `search` variant of Input, with the same light outline as outline buttons and an ink border instead of a ring on focus.
- `control-off` is darker in light mode, so a switch that is off is visible: 58% grey, just over 3:1 on white.
- The active tab in a segmented control has a 1px ink line under it.
- The focus ring of tabs and switchers is drawn inside the tab, so it is no longer cut off.
- Fields use the same focus ring as buttons. Invalid fields get a red outline, and their asterisk turns red with the label.
- `sm` switch is a real small size, 28×16, for tables.
- `sm` button text is 14px, was 12px.
- The icon and close button of toasts and alerts are centred on the first line of text, so a one-line toast has equal space above and below.
- Heading sizes no longer set a colour, so `color` also works on a heading with responsive sizes.
- Table headers are 32px high (was 48px), without a background. Rows stay 45px. Small tables: 32px and 36px.
- Dark mode: lines are lighter (11% to 18%), and dialogs, side panels, menus, popovers and toasts are lighter than the page. New `floating`, `track` and `segment` tokens.
- Dialog and side panel titles use the serif, and their close button lines up with the title.
- Segmented controls are 32px high, was 40px, the same as small buttons and fields.
- Toasts sit bottom right, was bottom left.
- The close button on a tag has a 24px click area.
- `MenuItemOption` works inside `MenuOptionGroup`: picking an option is registered and shows a check.
- New `chart-*` tokens: teal, ink and clay for sentiment, and three shades of mulberry for all other charts. They replace the three greys.
- New `StarFilled` and `TrashCan` icons.
- Storybook is gone. The app's `/design-system` page replaces it.

## 1.0.0

First handoff of the Midday Chakra v2 theme: foundations, component styles, wrappers, and the Carbon icon set. The package exports TypeScript source from `src/index.ts`.
