# Image credits

Every image on god.gaiada.com, where it came from and under what licence.

## Photographs

None, since 2026-12-04. The six Unsplash photos (cafe, fuel, produce, receipt terminal, Sydney aerial, desk calculator)
were removed in the redesign, on the owner's instruction: no stock or AI imagery. Where a photo belongs the page shows a
`PhotoSlot` (a typographic panel) whose `data-shot` attribute carries the art direction. The shot list is in
`god/websites/redesign-2026-12-04/god-claims.md`, under "Photography to commission".

## Product screens

`src/assets/screens/` holds screens of the GOD brands' own products. No third-party licence applies.

| File                                                                | Source                                                                                                                                                   | Used on                     |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| `snapapp-dashboard.webp`                                            | `god/brand-assets/screenshots` web-dashboard-light-after, resized to 1360x800 (2026-12-04)                                                               | SnapApps hero, Our brands   |
| `yourtal-mail-spam.webp`                                            | `god/brand-assets/screenshots` after-mail-spam-1280-light, cropped to 660 px high so the unbuilt "Deliver a message" button is out of frame (2026-12-04) | SpamBank hero               |
| `yourtal-mail-phone.webp`                                           | same set, phone mail screen, 390x844 (2026-12-04)                                                                                                        | Our brands (SpamBank panel) |
| `ftr-worksheet-desktop.webp`                                        | same set, Free Tax Returns worksheet, cropped to 1280x520 to leave out a US-format date field (2026-12-04)                                               | Free Tax Returns hero       |
| `snapapp-how.webp`, `snapapp-features.webp`, `snapapp-pricing.webp` | https://snapapp.gaiada.com/how-it-works, /features, /pricing (390 px), captured 2026-11-27                                                               | SnapApps                    |
| `ftr-car.webp`, `ftr-worksheet.webp`, `ftr-lodge-desktop.webp`      | https://freetaxreturns.com.au/claim-your-car, /worksheet, /free-lodgement, captured 2026-11-27                                                           | Free Tax Returns            |

The screens show sample or demo data only: SnapApps' fictional demo user and made-up receipts, an empty tax form, and made-up
mail. [UNVERIFIED] that each brand-assets shot matches the live product today. The mail, library, tender, entry form,
funnel and avatar panels are drawn in HTML with made-up names (Quick Loris, Harbour & Bean). Each one carries a "Sample" caption.

Removed on 2026-12-04: `ftr-car-desktop.webp`, `snapapp-home-desktop.webp`, `yourtal-home.webp`, `yourtal-rewards.webp`,
`yourtal-business.webp` (YourTal screens had the old branding).

## Brand logos

`src/assets/brands/`: the founder-approved logos, merged into `god/brand-assets/svg/` on 2026-11-27 (guide:
`god/brand-assets/GOD-Ecosystem-Brand-Guidelines.pdf`; where the guide and a logo file differ, the file wins). They are
the brands' own artwork, used as supplied: never recoloured, redrawn, stretched or re-set in a web font. Each was
checked before it was added (no script, event handler, `<image>`, `<use>`, `<style>`, link, `data:` URI or external
reference; only `<svg>` and `<path>`), then optimised with SVGO 3.3.2 on server-f (`multipass`, `floatPrecision: 1`,
`removeViewBox` off; the paths are traced outlines, so the output was compared with the originals in Chromium).

| File (`src/assets/brands/`) | Source in `brand-assets/svg/` | Brand repo at the time of the approval | Size (original, optimised) | Used for                               |
| --------------------------- | ----------------------------- | -------------------------------------- | -------------------------- | -------------------------------------- |
| `snapapp-lockup.svg`        | `snapapp-lockup.svg`          | snap-app@736168d                       | 78.7 KB, 23.0 KB           | Brand page hero, brand cards           |
| `snapapp-mark.svg`          | `snapapp-mark.svg`            | snap-app@736168d                       | 61.6 KB, 16.6 KB           | Small mark (diagram, About)            |
| `yourtal-lockup.svg`        | `yourtal-lockup.svg`          | yourtal@efefb214                       | 6.7 KB, 3.7 KB             | Brand page hero, brand cards           |
| `yourtal-mark.svg`          | `yourtal-mark.svg`            | yourtal@efefb214                       | 2.1 KB, 1.4 KB             | Small mark                             |
| `ftr-logo-reversed.svg`     | `ftr-logo-reversed.svg`       | free-tax-return@81344d5                | 21.8 KB, 11.4 KB           | Brand page hero, brand cards (on navy) |
| `ftr-mark.svg`              | `ftr-mark.svg`                | free-tax-return@81344d5                | 7.5 KB, 4.3 KB             | Small mark                             |

Not used on the site, on purpose: `snapapp-wordmark.svg`, `snapper-poster.webp`, `yourtal-mascot.svg` (the mascot is
YourTal's, line art for dark ground; the pages already have a hero) and `ftr-logo.svg` (navy on light; the site shows the
Free Tax Returns logo on its navy plate, so only the reversed file is needed).

Ground rules that follow from the guide and are built into `src/styles/brands.css`: the YourTal logos are yellow line art
and always sit on Charcoal `#363636`; the Free Tax Returns marks sit on navy (hero, cards) or a light tile (small mark,
whose arrow is navy); SnapApps' orange logo sits on white, or on Ink `#0F172A` in dark mode.

Names: the founder renamed the brand "SnapApps" on 2026-11-27 to match its logo, which reads "SNAP APPS". The site's text
name is "SnapApps" and is the logo's alt text. Addresses (snapapp.gaiada.com), the page path (/brands/snapapp/) and code
keys stay "snapapp".
The Free Tax Returns logo includes the line "Bigger refund guaranteed". It is part of the approved artwork, so it appears
with the logo; the site's own copy makes no such claim (see REDESIGN.md section 7).

The GOD logo is `src/assets/god-logo.png`.

### Spambank identity v1 (created 2026-11-27 for the GOD site, founder to approve)

Spambank had no logo, so a provisional one was drawn on 2026-11-27. It is not an approved brand asset until the founder
says so. The brands session shares the same files for spambank.gaiada.com: they are in `god/brand-assets/svg/spambank-*.svg`
(with `spambank-palette.md`), and the hex values and contrast checks live in `src/lib/palette.ts` of the
`gaiadabali/spambank-website` repo. The files on this site are byte-for-byte those files, except that the reversed
ones are written `#fff` instead of `#ffffff`.

| File (`src/assets/brands/`)                         | What it is                                                           | Used for                                        |
| --------------------------------------------------- | -------------------------------------------------------------------- | ----------------------------------------------- |
| `spambank-mark.svg`                                 | Rounded tile in `#0B7285`, white envelope, small check dot           | Small mark (diagram, About, cards)              |
| `spambank-lockup-reversed.svg`                      | Mark in `#67D4EA` and the wordmark in white, for the deep teal plate | Brand page hero, brand cards                    |
| `spambank-lockup.svg`, `spambank-mark-reversed.svg` | Light-ground lockup, and the reversed mark                           | Supplied for later use, not shipped by the site |

The wordmark "Spambank" is outlined from **Nunito ExtraBold** (Vernon Adams, Jacques Le Bailly and contributors;
SIL Open Font License 1.1, which allows the outlines in a logo). Taken from `@fontsource/nunito` 5.2.7
(`nunito-latin-800-normal.woff`, font version 3.602) and converted to paths with opentype.js 1.3.4 on server-f. No font is
loaded by the site. The paths were tidied with SVGO 3.3.2 on server-f (`convertPathData` off, because it fails on this
outline).
