# Design

## Context

See `proposal.md` for the reason. Facts that control the design:

- 12 HTML pages are static. Each page has one React island (the newsletter form, or the map on `/parks/`). The five park pages also have the Save button.
- The files that change are `global.css`, `classes.ts`, 13 Astro components and 7 islands.
- The design guide describes component sheets (`button.html`, `card.html`, `chip.html`, `input-field.html`). The ticket does not have them. The button, card and input shapes here come from the BAD-50 mockups.
- The guide has a full dark color list and says that light mode is the primary one. Dark mode thus stays, and continues to follow the system.

A trial in a temporary copy confirmed: the build with the new packages, the sizes below, the focus behavior of the Radix dialog (jsdom), and a share image with the new fonts. The browser tests did not run in the trial, because the shell sandbox stops Chromium. The implementer must run them.

## Goals / Non-Goals

**Goals:**

- One set of names: the color roles of the guide. The BAD-50 mockups use the same names with the prefix `light-`.
- Static pages stay static.
- Each text color pair passes WCAG AA in light and dark mode.

**Non-Goals:**

- The page structure, which is BAD-50. See decision 1.
- shadcn components without a user now.
- New text. The guide asks for sentence case in buttons. The text of the site stays, so this is in the follow-up list.

## Decisions

### 1. Limit between BAD-49 and BAD-50

| BAD-49 (this change) | BAD-50 |
| --- | --- |
| Color, font, corner and motion values | Grid, 1320 pixel container, section distances |
| Button, badge, input, card, sheet | Header rail, hero and bento layout, color bands |
| New classes on the present elements | New, moved or removed elements |
| Color of the map cluster marker | Map pins, map side panel |
| | Filter chips, tabs, photos |

Rule for a reviewer: the order and the nesting of the elements stay, except in the sheet, in `Card.astro` and for the focus target in the newsletter form.

### 2. Components

"Island" means that the browser loads React for it. A React component without a `client:` directive makes only HTML.

| Part | Source | Users | Island | Cost (gzip) |
| --- | --- | --- | --- | --- |
| `ui/button.tsx` | shadcn pattern: `buttonVariants` with cva, and a `Button` for islands | 7 Astro files, 5 islands | No. Astro files put `buttonVariants()` on a real `a` or `button`. | less than 0.1 KB in the present islands |
| `ui/badge.ts` | shadcn pattern: `badgeVariants` | 5 Astro files, `ParkPreview` | No | less than 0.1 KB |
| `ui/input.tsx` | shadcn pattern | `FilterPanel`, `NewsletterForm` | In present islands | less than 0.1 KB |
| `ui/Card.astro` | Astro | `ReportCard`, `ReportDetails`, `NearbyParks`, `Kit` | No | 0 |
| `ui/sheet.tsx` | shadcn sheet on `@radix-ui/react-dialog` | `FilterPanel`, `ParkPreview` | In the present map island | 15.5 KB, only on `/parks/` |

HTML is sufficient for these parts. Do not add a shadcn or Radix component for them:

| Part | Use |
| --- | --- |
| Check box, radio button | `input` with `accent-color: var(--color-primary)`, in the present `label` and `fieldset` |
| Label, separator, breadcrumb, navigation, alert | The present HTML with new classes |
| Toast, tabs, toggle, tooltip, select | No user now |

**Sheet.** The HTML `dialog` works and costs nothing. Radix replaces it because the ticket asks for Radix, and because it gives an exit animation and stops the page scroll. The map page already loads about 150 KB, and no other page pays. If the owner prefers 0 KB, keep `Panel.tsx`, give it the new classes and delete task 3.4. No other task changes.

**No `tailwind-merge`.** The usual shadcn `cn` function uses it. In the trial it added 8.8 KB to every page, because each page has an island. Use `cx` from `class-variance-authority`. A caller adds only layout classes (margin, width, position), never a class that conflicts with a variant.

**No `components.json`, no shadcn command line tool, no `tw-animate-css`, no Radix Slot.** Nothing here needs them.

Shapes:

| Part | Classes |
| --- | --- |
| Button | `rounded-full`, `text-label-lg`; sizes `sm` (`px-4 py-1`), `md` (`px-6 py-2`), `icon` (`p-2`) |
| Button variants | `primary`; `secondary` (secondary container); `outline` (lowest surface, `outline` border); `ghost` (primary text) |
| Badge | `rounded-full px-2 py-1 text-label-sm`; variants `primary`, `secondary`, `tertiary`, `accent` (petal frost), `outline` |
| Card | `rounded-lg border border-outline-variant`; `tone` is `paper` (lowest surface) or `tint` (low surface); `as` gives the element; `interactive` adds the hover lift |
| Input | `rounded-full border border-outline`, lowest surface, placeholder in `on-surface-variant` |
| Focus | 2 pixel outline in `primary`, with a 2 pixel distance. On the map: see decision 5. |
| Sheet | `surface`, no shadow, `xl` corners on the free sides: the top on a phone, the right or the left side on a wide screen |

### 3. Sheet rules

The trial or the source of Radix shows these three traps:

1. **Focus return.** Radix gives the focus back only to a `SheetTrigger`. Without one, the focus is lost (jsdom trial: `false` without a trigger, `true` with one). The Filter button must be a `SheetTrigger`. The preview opens from a map marker, so it needs `onCloseAutoFocus`: prevent the default and focus the marker element that opened it. `onSelect` in `ParkMap` must give that element (`event.target.getElement()`).
2. **Layer.** Leaflet controls have `z-index: 1000` and the Filter button has 1001. The HTML `dialog` was above all of them, but a Radix sheet is not. Put `isolate` on the root element of `ParkExplorer`, and give the sheet `z-50`. Radix switches off the pointer for the page below, so a click test does not find this fault in all positions. The test must read `document.elementFromPoint` at the center of the zoom button.
3. **Name.** `SheetTitle` gives the dialog its name. Set `aria-describedby={undefined}` when there is no description, or Radix writes a warning.

**Two fast clicks on Filter.** The second click closes the sheet, as on main. Radix starts to listen for a click outside a moment after the opening, so it does not see a very fast second click. The overlay is thus also a `Dialog.Close`. Its `onMouseDown` prevents the default, so that the focus does not go to `body` before the sheet closes. The alternative, an open sheet with the focus in it, would give a different result for a fast and for a slow second click.

**Height.** The preview has no height limit of its own. The `max-h-[40vh]` of main had no effect there, because the panel styles were stronger. With the sheet it had an effect, and hid the last 10 pixels at 320 x 700.

The sheet keeps its sides: left for the filters, right for the preview, and from the bottom below 640 pixels.

### 4. Colors

Replace all `--ui-*` names. Put these values in `:root`, and the dark values in the present `prefers-color-scheme` block.

| Role | Light | Dark |
| --- | --- | --- |
| primary / on-primary | `#9D3C5E` / `#FFFFFF` | `#FFB1C6` / `#610A30` |
| primary-container / on-primary-container | `#E27396` / `#5F082F` | `#E27396` / `#5F082F` |
| secondary / on-secondary | `#3C6569` / `#FFFFFF` | `#A3CED2` / `#06363A` |
| secondary-container / on-secondary-container | `#BCE7EB` / `#234D51` | `#234D51` / `#BCE7EB` |
| tertiary / on-tertiary | `#59614C` / `#FFFFFF` | `#C2CAB0` / `#2C3321` |
| tertiary-container / on-tertiary-container | `#EAF2D7` / `#2B3220` | `#424936` / `#EAF2D7` |
| error / on-error | `#BA1A1A` / `#FFFFFF` | `#FFB4AB` / `#690005` |
| error-container / on-error-container | `#FFDAD6` / `#93000A` | `#93000A` / `#FFDAD6` |
| surface / on-surface | `#FFF8F8` / `#22191B` | `#1A1113` / `#F0DEE1` |
| surface-dim / surface-bright | `#E7D6D9` / `#FFF8F8` | `#1A1113` / `#413639` |
| surface-container-lowest / low | `#FFFFFF` / `#FFF0F2` | `#140C0E` / `#22191B` |
| surface-container | `#FCEAEC` | `#271D1F` |
| surface-container-high / highest | `#F6E4E7` / `#F0DEE1` | `#31272A` / `#3D3234` |
| surface-variant / on-surface-variant | `#F7DCE1` / `#544246` | `#544246` / `#DAC0C5` |
| outline / outline-variant | `#877276` / `#DAC0C5` | `#A28B90` / `#544246` |
| inverse-surface / inverse-on-surface | `#382E30` / `#FFECEF` | `#F0DEE1` / `#382E30` |
| inverse-primary | `#FFB1C6` | `#9D3C5E` |

Brand colors, the same in both modes: petal-rouge `#E27396`, pink-mist `#EA9AB2`, petal-frost `#EFCFE3`, beige `#EAF2D7`, light-blue `#B3DEE2`. The guide also has `background` and `on-background`. They are equal to `surface` and `on-surface`, so do not add them.

In `@theme`, set `--color-*: initial` first. Then classes such as `text-gray-500` make no CSS. Use `@theme inline` for the roles, as the present file does.

Change of the present names:

| Present | New |
| --- | --- |
| `text-default`, `text-highlighted` | `text-on-surface` |
| `text-muted`, `text-dimmed`, `text-toned`, `text-gray-400`, `text-gray-500` | `text-on-surface-variant` |
| `bg-default` on the page and the sheet | `bg-surface` |
| `bg-elevated` and its parts | `bg-surface-container` |
| `border-default`, `border-muted`, `border-gray-*` | `border-outline-variant` |
| Field border `ring-accented` | `border-outline` |
| `info` (alert, number badge, current page) | `secondary-container` with `on-secondary-container` |
| `warning` (No shade) | `accent` badge: `petal-frost` with `on-primary-container` |
| `text-red-500` in an error | `text-error` |
| `text-red-500`, `text-rose-500` in a heart icon | `text-primary` |

### 5. Contrast

Calculated with the WCAG 2 formula. Text needs 4.5. A control border, an icon and a focus ring need 3.0.

**All pairs that the guide declares pass.** The lowest results:

| Pair | Light | Dark |
| --- | --- | --- |
| on-primary-container on primary-container | 4.56 | 4.56 |
| on-primary on primary | 6.48 | 7.75 |
| on-secondary-container on secondary-container | 7.00 | 7.00 |
| on-tertiary-container on tertiary-container | 11.51 | 8.12 |
| on-error on error | 6.46 | 7.72 |
| on-surface-variant on the surface colors, lowest | 6.69 | 5.49 |
| primary on the surface colors, lowest | 4.63 | 5.50 |
| inverse-primary on inverse-surface | 7.71 | 5.01 |

**These pairs fail.** The guide or the mockups permit them, or a person can use them by mistake. The smallest correction is a rule for use. No value of the guide changes.

| Pair | Ratio | Correction |
| --- | --- | --- |
| White text on petal-rouge | 2.95 | Use on-primary-container (4.56) |
| primary or secondary text on light-blue | 4.46, 4.44 | Use on-primary-container (9.26) or light `on-secondary-container` (6.42) |
| primary or secondary text on pink-mist | 3.01, 3.00 | Use on-primary-container (6.25) |
| on-surface-variant on petal-rouge, pink-mist | 3.17, 4.35 | Use on-primary-container |
| outline as text on surface | 4.26 | Use outline only for borders (3.20 or more on all light surfaces) |
| outline-variant as a field border on white | 1.70 | Use outline (4.47). Use outline-variant only for decoration. |
| outline on surface-variant, dark | 2.95 | Do not put a field on surface-variant |
| Dark text roles on a brand color | 1.00 to 2.55 | On a brand color, always use on-primary-container, which is equal in both modes (4.56 to 11.64) |

Hover: mix 10% of `on-surface` into the primary button (7.18 light, 8.00 dark), and 10% of `on-secondary-container` into the secondary button (6.05 light, 5.56 dark). Do not use transparency for text or for a button.

**Focus ring on the map.** The map tiles are light in both modes, so the dark `primary` has a contrast of only 1.3 there. The controls on the map have a ring with two colors that are equal in both modes: an outline in `on-primary-container`, and `beige` between it and the control. The contrast between the two is 11.64. For each possible map color, one of them thus has 3.41 or more (the square root of 11.64). The map itself keeps the usual ring, because that ring is on the header.

### 6. Fonts

| Package (pin) | Files | woff2 | License |
| --- | --- | --- | --- |
| `@fontsource/cormorant` 5.3.1 | `latin-600.css`, `latin-600-italic.css` | 22.8 KB, 24.0 KB | OFL-1.1 |
| `@fontsource/lato` 5.3.1 | `latin-400.css`, `latin-700.css` | 23.6 KB, 23.0 KB | OFL-1.1 |
| `@fontsource/source-code-pro` 5.3.2 | `latin-500.css` | 11.6 KB | OFL-1.1 |

The license permits use on a site and distribution with software, and the packages include its text. Import the CSS files at the top of `global.css`. Version 6 of these packages is one day old. BAD-48 set the rule of 7 days, so use version 5.

- `--font-display` is Cormorant for `h1` to `h3`, always weight 600. `--font-sans` is Lato with weight 400 or 700. `--font-mono` is Source Code Pro with weight 500, for dates, report age and distance. Each has a system font after it.
- Do not use `font-medium` or `font-extrabold`: there is no file for them.
- Block quotes use Cormorant italic. Single words in Lato italic (`emergency`, `everything`) use the slant that the browser makes. A Lato italic file would cost 24 KB on every page for one word.
- Change all sizes from pixels to rem (16 pixels is 1rem), so that the browser font size continues to work.

| Token | Size / line | Weight, letter distance | Use |
| --- | --- | --- | --- |
| display-md, mobile | 48/52, 30/34 | 600, -1px, -0.5px | Hero |
| headline-lg, mobile | 36/42, 26/32 | 600, -0.5px, -0.25px | `h1` |
| headline-md | 28/34 | 600, -0.25px | `h2` |
| headline-sm | 22/28 | 600, 0 | `h3`, card and sheet titles |
| title-lg, title-md | 20/28, 16/24 | 700, 0, 0.1px | Newsletter title |
| body-lg, body-md | 18/28, 15/24 | 400, 0, 0.1px | Hero text, body |
| label-lg, label-sm | 14/20, 12/16 | 700, 0.25px, 0.4px | Buttons, badges |
| mono-sm | 12/16 | 500, 0.3px | Dates, distance |

`display-lg` has no user now. BAD-50 can add it.

### 7. Corners, motion, distance

- Corners: `sm` 8, `md` 16, `lg` 20, `xl` 28 pixels. Change `rounded-2xl` to `rounded-lg`.
- Motion: set the default Tailwind transition to 150ms with `cubic-bezier(0.2, 0, 0, 1)`. The sheet enters in 320ms with `cubic-bezier(0.16, 1, 0.3, 1)` and exits in 180ms with `cubic-bezier(0.3, 0, 1, 1)`. An interactive card moves up 2 pixels on hover. All movement is inside `prefers-reduced-motion: no-preference`.
- The distances of the guide (4, 8, 16, 24, 32, 64) are in the Tailwind scale. Add no names.

### 8. Icons

Keep `lucide-react` and `@lucide/astro`. shadcn uses them, the site has them, and they are in the bundle only when used. The mockups load Material Symbols from a different host. Do not use them. Replace the calendar emoji in `ReportDetails` with the lucide icon `CalendarDays`.

### 9. Share images

Use `lato-latin-400-normal.woff` and `cormorant-latin-600-normal.woff`, the text color `#22191B`, the background `#FFF8F8` and petal-rouge in the two gradients. Then `@fontsource/geist` has no user, and the change removes it. The trial image of `/kit/`, the longest title, has all text inside.

### 10. Versions

Same rule as BAD-48: the newest version that is 7 days old or more, pinned exactly.

| Package | Pin | License | User |
| --- | --- | --- | --- |
| @radix-ui/react-dialog | 1.3.6 (latest 1.3.8) | MIT | sheet |
| class-variance-authority | 0.7.1 | Apache-2.0 | button, badge |
| @axe-core/playwright (dev) | 4.14.1 | MPL-2.0 | contrast test. It is not in the site. |

### 11. Tests

| File | Check |
| --- | --- |
| `tests/unit/theme.test.ts` (new) | Reads the colors from `global.css` and calculates the contrast of the declared pairs, and of `outline` on the surfaces that have a field, in both modes |
| `tests/e2e/theme.test.ts` (new) | axe rule `color-contrast` on all pages and on both open sheets, in both modes, without the map tiles. Fonts loaded. No request to a different host. No movement with reduced motion. |
| `tests/e2e/map.test.ts` (add) | Focus goes back to the marker. The sheet is above the map controls. |
| `tests/e2e/newsletter.test.ts` (add) | Focus after the signup |

The present tests stay as they are. If a present test fails, correct the code, not the test.

### 12. Differences from the guide

| Guide | Here | Reason |
| --- | --- | --- |
| Default corner of 12 pixels | Absent | No part uses it. Each part has a corner with a name. BAD-50 can add it with its first user. |
| `tabular-nums` | Absent | Dates, report age and distances use Source Code Pro. All its digits have the same width, so the class changes nothing. The other numbers are not in columns. |
| Distances in feet or miles | Kilometers | The unit is content, and this change keeps the text. See the follow-up list. |
| Page margin of 20 pixels on a phone | 16 pixels | The container and the section distances are in BAD-50. |

## Faults that the validator must seed

Seed one fault at a time, run the command, and restore the file. Each command must fail.

| # | Fault | Command |
| --- | --- | --- |
| 1 | Set light `outline` to `#DAC0C5` | `pnpm test` |
| 2 | Give the number badge in `ReportList` only the classes `text-primary bg-light-blue` | `pnpm build && pnpm test:e2e` |
| 3 | Remove `onCloseAutoFocus` from the preview | same |
| 4 | Replace the `SheetTrigger` of the Filter button with a `button` and `onClick` | same |
| 5 | Remove `isolate` from `ParkExplorer` | same |
| 6 | Remove the import of `lato/latin-700.css` | same |
| 7 | Add `@import url("https://fonts.googleapis.com/css2?family=Lato")` to `global.css` | same |
| 8 | Remove the focus call after the signup | same |
| 9 | Remove the reduced motion condition from the sheet animation | same |
| 10 | Add `client:load` to a React `Button` in `Hero.astro` | The island count in the spec |

## Risks / Trade-offs

- [The Radix sheet behaves differently from `dialog`] → Decision 3, and faults 3, 4 and 5.
- [Text moves when a font loads] → `font-display: swap` shows the text immediately. If the movement is large, add a preload later.
- [Wider letters or pill buttons break a 320 pixel screen] → The present width test covers all pages. Let the two hero buttons wrap.
- [axe cannot calculate contrast over the map tiles] → Exclude `.leaflet-container`. The cluster marker uses the pair on-primary on primary, which the unit test covers.
- [The look is a matter of taste] → The reviewer compares screenshots of all pages at 390 and 1280 pixels in both modes with the guide.

## Open points of the BAD-48 review

| Point | Action |
| --- | --- |
| Focus after the signup | In this change. `NewsletterForm` gets the new button and input. |
| Map markers with the keyboard: Enter does not open a park | Not here. `ParkMap` changes only the cluster color and the marker element in `onSelect`. BAD-50 replaces the pins. |
| First-level headings on two pages | Not here. The build shows one `h1` on ten pages, and **none** on `/blog/` and `/parks/`. No page has two. A visible heading is page structure: BAD-50. |
| Fixed 5-star rating in the `Review` data | Not here. It is in `src/lib/seo.ts`, not in a component. Separate ticket, soon: the rating has no source. |

## Follow-up list

- Archive `refactor-to-astro`, so that its specs move to `openspec/specs/`.
- Sentence case for buttons and headings, as the guide asks ("Find a park").
- The word "ParkScout" in the copied list, and the year 2022 in the footer.
- Filter chips, tabs and the park details dialog of the mockups (BAD-50).
- Dark map tiles.
- The unit of the distances: the guide asks for feet or miles.
- Font preload, if a measurement shows that text moves.
