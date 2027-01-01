# Proposal

## Why

Ticket BAD-49 asks for the "Parkside Field Guide" design in place of the present look, with reusable components on a shadcn/Radix base. The present look is a copy of the old Nuxt UI classes. Ticket BAD-50 (new layout) needs the tokens and components of this change.

## What Changes

- Replace the color names in `src/styles/global.css` with the color roles of the design guide, in light and dark mode. Remove the Tailwind color palette, so that only guide colors are available.
- Add the fonts Cormorant, Lato and Source Code Pro from npm packages. The site serves the files.
- Add the type scale, corner sizes and motion values of the guide.
- Add five reusable parts in `src/components/ui/`: button, badge, input, card and sheet. Only the sheet uses Radix.
- Replace `Panel.tsx` (HTML `dialog`) with the Radix sheet on the map page.
- Use the new parts in all present components. The page structure and the text stay.
- Use the guide colors and fonts in the share images. Their URLs and size stay.
- Move the focus to the success text after a newsletter signup.
- Add tests for contrast, fonts and focus.

Not in this change: page structure, grid, container width, color bands, header layout and map pins (BAD-50), new text or data, filter chips, tabs, a deploy.

## Capabilities

### New Capabilities

- `ui-theme`: colors, fonts, corner sizes, motion, and the reusable components with their accessibility and size limits.

### Modified Capabilities

None. The change `refactor-to-astro` has the other specs, and they all stay true.

## Impact

- Code: `src/styles/global.css`, `src/lib/classes.ts`, `src/lib/share-image.tsx`, all files in `src/components/`, and class names in `src/layouts/` and `src/pages/`.
- New packages: `@radix-ui/react-dialog`, `class-variance-authority`, `@fontsource/cormorant`, `@fontsource/lato`, `@fontsource/source-code-pro`. New test package: `@axe-core/playwright`. Removed package: `@fontsource/geist`.
- Size, gzip: about 15.5 KB more JavaScript on `/parks/`, less than 1 KB on the other pages. Fonts: 5 files, 105 KB in total, and a page loads only the files that it uses.
- No change in the Worker, the API, the content files, the URLs or the metadata.
