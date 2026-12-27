# Decisions

## Button

Chakra's variant names stay: solid, outline, ghost, and link. Secondary and destructive are added. `colorScheme` is ignored; color comes from the variant and semantic tokens. Hover mixes the background to 90%, active to 80%. Disabled is opacity 0.5 with no hover or active change. Sizes are 32, 36, 40, and 44px. Icon buttons are square. Focus uses the offset outline ring.

## Form inputs

Fields have a `control-border` outline (at least 3:1). Search boxes are the exception: they mostly sit beside outline buttons, so the `search` variant of Input uses the same `border` as those buttons, and the search icon and placeholder text identify the field. On focus their border turns `focus-border`, without the ring. Focus adds the same offset ring as buttons. Invalid turns the outline, label and message `destructive-text`, and the message starts with an icon. This differs from Midday, for AA. The required indicator has the label's color, so it turns red with it. `destructive` stays the fill for buttons and tags. `destructive-text` is the same red in light mode and a lighter red in dark mode, so error text clears 4.5:1 on `background`. Sizes match Button. Fields have no hover color change. The Select open list is the native menu and cannot be themed; a Midday-style dropdown would need a custom component, to decide later.

## Link

Inline links are underlined at rest: 1px, offset 4px, in `muted-foreground`, turning `foreground` on hover. `variant="plain"` has no underline until hover, for navigation and menus where the link is already obvious.

## Selection controls

Checkbox uses Midday’s soft fill: `control-checked` with a `control-border` outline and a foreground check. `control-checked` aliases accent. `control-off` is the switch’s unchecked track. Checkbox, radio, switch, and the slider thumb use the offset outline ring. Invalid does not recolor the control; the label and error message do. Each control has Midday’s single size: checkbox and radio are 16px, the switch is 44×24 (with a 28×16 `sm` for tables and other dense rows, click area 24px high), and the slider track is 8px with a 20px square thumb. The check and indeterminate dash come from the icon set.

## Labels

There is one label: Tag. It is Midday’s tag badge: square, accent background, normal weight, never uppercase. Text is 12px on the compact sizes rather than Midday’s 10px, and the color is `muted-foreground` so it clears contrast. Variants stay on the gray tag or the outline, plus destructive. The primary fill stays on buttons. Chakra’s `solid` name uses the tag colors. Sizes run from the compact 20px label through 24, 28, and 32px, and a tag can hold an icon and a close button. Chakra’s Badge keeps that same compact look so it does not fall back to the default uppercase chip. Avatars are round by default, with a square variant for companies and logos, and every name uses the same tokens instead of a random color. Code and Kbd keep Hedvig Letters Sans. Code is `0.875em` so inline code follows the paragraph size instead of staying at 12px.

## Icons

Icons are IBM Carbon (`@carbon/icons-react`): one set with square line ends that match the 0-radius theme. They are free under the Apache License 2.0, Copyright IBM Corp. This replaces Midday’s mix of Material, Lucide, and Radix. The catalogue uses names that describe the glyph rather than Midday’s product names. `ExpandMore` and `ExpandLess` stay as aliases of `ChevronDown` and `ChevronUp` because the accordion and number steppers need those names. Sizes are `icon-sm` 16px, `icon-md` 20px, and `icon-lg` 24px, applied with `boxSize`. Chakra’s built-in icons are replaced by wrappers in `src/design-system/components`. Consumers import those wrappers from `src/design-system/components`. Decorative icons set `aria-hidden="true"`; the parent keeps the accessible name. The breadcrumb separator is the default slash, not an icon.

## Surfaces

Cards are flat. The default is outline: `background`, a 1px `border`, radius 0, and no shadow. Elevated is the same. Filled uses `card` with no border. Unstyled drops the padding. Padding is 16, 24, or 32px, and the body loses its top padding when it follows a header. The footer is a top border, 12px, muted.

Tables default to Midday’s full grid: an outer border, row lines, and column dividers, with `border-collapse` so the last row and last column are not doubled. Minimal is row lines only. Striped is the grid plus accent on odd rows. Interactive is the grid plus a pointer and an accent hover on body rows. Unstyled stays bare. Density is sm, md, and lg. Headers are 32px high, shorter than the rows (45px, or 36px in a small table), and have no background. They are 12px, sentence case, and muted. The footer matches the body cells, 14px and foreground, with a top border. Numeric cells are right-aligned and use `fonts.numeric`.

Hedvig Letters Sans and Serif have no `tnum` feature, and their digits are proportional (`1` is much narrower than `0`). `fonts.numeric` is the hook: it is Hedvig Letters Sans for now, so a face with tabular figures can replace it in one place. Stat numbers stay on `fonts.serif`. No tabular-nums was applied.

Stat labels and help text are 12px and muted. The number is serif at 20, 24, or 36px. StatGroup spacing is 24px. StatArrow uses `ArrowUpRight` and `ArrowDownRight` in the foreground, with Chakra’s visually hidden “increased by” and “decreased by” labels.

Accordion items have a bottom border only. The button has no hover fill, an offset focus ring, and disabled opacity 0.5. The panel sits under the button with 16px of bottom padding. The icon is 16px and rotates in 200ms.

Charts use two sets of colours. Teal, ink and clay (`chart-positive`, `chart-neutral`, `chart-negative`) say good, neutral and bad. Everything else is three shades of mulberry (`chart-1` to `chart-3`), so those charts are never read as good or bad. The parts of a chart stay distinct with red-green colour blindness. Between two charts teal and light mulberry can look alike, so every chart keeps its labels. Lines use `chart-2`, because the strongest shade shows little colour in a thin line.

Divider color is `border` at full opacity. Solid and dashed are the variants.

## Overlays

The scrim is Midday’s warm light wash (`#f6f6f3` at 60%) and a dark 80% scrim (`#0C0C0C` at 80%), shared by Modal and Drawer. Dialogs, menus, popovers and toasts use `floating` (white / 11%), sheets use `sheet` (`#FAFAF9` / 11%). Shadows don't show in dark mode, so these are one step lighter than the page, and `theme/foundations/floating.ts` lifts the lines and highlights inside them too. Dialog and sheet titles use the serif at 20px. Modals and drawers are square: Midday’s rounding sits on the backdrop, not the dialog, so the unused `subtle` radius is gone. The radius scale is `none` (0). Chakra’s `sm` through `3xl` stay mapped to 0. `full` stays for avatar, switch, and radio. The `overlay` shadow is only on floating layers (Popover, Menu, Tooltip, Toast). Modal and Drawer use a 1px border and no shadow. Pages and cards stay flat.

Left and right drawers float: from the `md` breakpoint they sit 16px in from the viewport and use `calc(100% - 32px)` height, and below that they are edge-attached. Top and bottom drawers use auto height, with the same 16px margin and full width minus 32px from `md` up. Padding is on the header, body, and footer (24px), not the dialog. A long modal or drawer scrolls inside the body; the header and footer stay put, and the footer buttons stay visible. Titles keep 56px on the right so they clear the close button.

The tooltip is the classic inverted one (foreground on background), deliberately not Midday’s light tooltip. Modal widths are 512, 576, 720, and 900px, plus full. Drawer widths are 384, 520, and 640px, plus full. AlertDialog uses the Modal theme and defaults to the small size through a wrapper in `src/design-system/components`.

## Navigation

Tabs default to Midday’s segmented control: an accent bar with the active tab on `segment`. A 1px `foreground` line under the active tab, the same as in the side menu, makes it clear without relying on the background. `line` is a 1px underline. There is one tab size: 32px for the segmented control. The focus ring is drawn inside the tab, because a list that scrolls would cut it off. `soft-rounded` and `solid-rounded` use that same square segmented control. Breadcrumb and Stepper have no Midday reference and follow the system. The breadcrumb separator is a Carbon chevron from a wrapper in `src/design-system/components`, and breadcrumb links are not underlined at rest. Stepper indicators are square and 24px. Upcoming step titles stay full color.

## Feedback

Alerts are monochrome. Only error is coloured: a destructive border and `destructive-text` on the title, description, and icon. Info, success, warning, and loading stay foreground and are told apart by the Carbon icon in `AlertIcon`. Subtle is the default panel (background, 1px border, 16px padding). Solid is primary on primary-foreground, and a solid error alert is a destructive fill. Left-accent and top-accent add a 2px foreground bar, destructive on error.

Chakra renders toasts with the Alert solid variant, which would make every toast a black primary panel. `useToast` renders the toast variant instead: a `floating` panel, 1px border, and the overlay shadow. An error toast stays on that panel, with a destructive border and `destructive-text`. Toasts sit bottom-right from the `md` breakpoint and at the top below it, with a max width of 420px.

The spinner is a 1.5px muted ring at 12, 16, 20, 24, and 32px. A loading button keeps `currentColor`. Progress is a square bar: secondary track, primary fill, heights 4, 8, 16, and 24px, with stripes of primary-foreground at 15%. CircularProgress has no Chakra theme and defaults to a hardcoded blue, so a wrapper in `src/design-system/components` defaults the stroke to primary, the track to secondary, and the thickness to 8px.

Skeletons shimmer on accent with a primary highlight at 10%, 1.5s linear. Chakra applies its fade after the theme styles, so the shimmer lives in the global styles, scoped to `.chakra-skeleton:not([data-loaded])`. This Chakra version keeps that class on loaded content and does not set `data-loaded`, so the Skeleton wrappers set the attribute when `isLoaded` is true. Reduced motion leaves a static accent.

## Typography

Body text is 14px (`fontSize: sm`, line height 1.5) on the global body. `Text` has no base size or color, so it inherits from a Button, a Stat number, or a table cell. Sizes are opt-in variants (`body`, `body-lg`, `caption`, `label`, `muted`) that point at `textStyles` with `{ textStyle: '<name>' }` instead of copying the values.

Hedvig has one weight, 400, shown as `normal`. Chakra’s `medium`, `semibold`, and `bold` tokens stay mapped to 400 so they cannot faux-bold.

`fonts.heading` is the display serif, the same face as `fonts.serif`. Headings below 20px (`xs` 14, `sm` 16) use the sans. From `md` up (20, 24, 30, 36, 48, 60px) they use the serif. The scale is fixed pixels, not Chakra’s responsive arrays. The default heading size is `lg` (24px). There is no custom letter spacing.

Lists use outside markers in muted-foreground, with 8px between items. Outside keeps Chakra’s `UnorderedList` and `OrderedList` from double-indenting: those components add `marginStart: 1em` as a prop. Highlight marks are secondary on foreground. Editable preview and input share one box (inherit size, 8px by 4px) and the input uses the shared field border. The skip link stays hidden until keyboard focus, then sits 16px from the top start as a square bordered chip with the offset ring.


## App patterns

Filters that change a whole page sit in its header, with a line that says what the numbers are based on. Filters for one table sit in the toolbar above it.

In tables, the whole title cell opens the row, and the whole cell of a switch flips it. Row lines and link underlines are faint, and links get darker on hover. All row actions share the last column. The star is at the far right, so stars line up in rows without a menu. Tags are shown as labels.

A task in steps shows a count above the dialog title ("Step 1 of 2"), without a progress bar. A side task, such as AI suggestions, opens a smaller dialog on top. Buttons stay clickable when something is missing, and the message says what. Button labels name only the action, not what it costs.

In the side menu, the current page has a tint and an ink line. Links have no space between them. Profile is a dropdown. The design system page has no brands or Library around it, only a way back to the app.
