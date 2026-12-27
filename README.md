# Boostat

Clickable front end for Boostat: the structure of the "Brand as workspace" IA, together with the design system it is built with. All data is sample data in memory, so a reload resets it.

```
npm install
npm run dev
```

## Pages

| URL | Page |
| --- | --- |
| `/` | All brands |
| `/compare?a=…&b=…` | Brand Comparison |
| `/library?tab=…` | Personas, Tags, Exports |
| `/brands/:id/prompts` | Prompts |
| `/brands/:id/prompts/:promptId` | One prompt, with its scans |
| `/brands/:id/competitors` | Competitors |
| `/brands/:id/analysis` | Analysis |
| `/brands/:id/triggers` | Triggers (own brands only) |
| `/design-system` | The design system: colours, components and app patterns, in light and dark |
| `/landing` | Example landing page, based on boostat.ai. Its second button opens version 2 (`?version=2`), which shows the product while you scroll |

## Where things are

- `src/design-system`: the design system, edited here and nowhere else: theme, components, icons and docs. Import from `@ds`. It started as a copy of [boostat-chakra-theme](https://github.com/berkaytaskindesign/boostat-chakra-theme); what changed since is in its `CHANGELOG.md`.
- `src/ui`: shared pieces built from the theme. Charts are in `src/ui/charts.tsx`: plain SVG and HTML, coloured from the theme's tokens.
- `src/state/store.tsx`: all app state and actions. Replace this with API calls.
- `src/data`: sample brands, prompts and results.
- `src/pages/design-system`: the design system page. It renders the same components the app uses, so it can't fall behind. A link in the Profile dropdown opens it, next to one for the example landing page.
- `src/ui/Logo.tsx`: the full logo (`Wordmark`) and its symbol (`LogoSymbol`).
- `src/layout`, `src/pages`, `src/dialogs`: the frame, the pages, and their modals and drawers.
