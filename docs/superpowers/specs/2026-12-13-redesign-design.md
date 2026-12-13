# Götukort Akranes redesign

Date: 2026-12-13
Branch: `redesign`, stacked on `security/replace-cra-with-vite` (PR #30)

## Intent

Götukort Akranes is a street map of Akranes, served at
<https://kort.skagalif.is/>. It shows interesting places, art walks, running
routes, beach walks, and bike routes, each place with a photo and a
description. The UI dates from 2020: it looks dated, hides the list of places
on phones, and the Google map shows "For development purposes only" watermarks
because billing isn't enabled on the Maps API key.

The owner wants the site to look professional and clean, work well on phones,
keep roughly the same features, and use a map that works without a billing
account.

## Decisions made by the owner

- Remove Google Analytics.
- Support Icelandic and English.
- Replace Google Maps with OpenFreeMap.

## Goals

- A clean, modern look that works well on phones and desktop.
- A working map with no watermark, API key, account, or billing.
- Every place and route from the current site, with its photo, description,
  and "learn more" link.
- Icelandic and English, with a visible language switch.
- Existing `#place` links keep working, for example
  `https://kort.skagalif.is/#gudlaug`.

## Non-goals

- New places, routes, photos, or other content.
- Deploying to the live site. Deployment is a separate decision for the owner.
- Offline support, a service worker, or an installable app.
- Deep links to routes. Only place links exist today.
- Converting the photos to other formats.

## Anti-goals

The redesign fails, even if it works, if it does any of the following:

- Needs an API key, an account, or billing for any service.
- Adds tracking, analytics, or cookies.
- Drops a place or a route, or breaks an existing `#place` link.
- Clutters the map so that photos or labels overlap each other, at the
  starting view or at the view fitted to any route.
- Adds a heavy UI framework.

## Constraints

- The site is static and hosted on GitHub Pages at the root of
  `kort.skagalif.is`. The build writes to `build/` and must include `CNAME`.
- OpenFreeMap is free and needs no key, but its attribution
  (OpenFreeMap, OpenMapTiles, and OpenStreetMap contributors) must stay
  visible on the map.
- Target browsers: current Safari on iOS, Chrome on Android, and current
  desktop browsers.
- Map data in the repository stores coordinates as `{ lat, lng }`.
  MapLibre expects `[lng, lat]`. Every conversion must swap the order.

## Approaches

1. **Restyle the current UI.** Keep Material UI v4 and React 16, swap the map,
   and rewrite the CSS. This is the smallest change. Material UI v4 is
   unmaintained, holds React at version 16, and keeps the dated look.
2. **Rebuild the screens with plain CSS (chosen).** Upgrade to React 19, remove
   Material UI, and write the few components the app needs with plain CSS.
   Keep the data layer. This gives full control of the look, the smallest
   download on phones, and no unmaintained dependencies.
3. **Upgrade to Material UI v7.** Maintained, with ready-made drawers. Every
   component still needs rewriting, the download is larger, and the site keeps
   the Material look.

The owner left the build approach to Claude, which chose approach 2.

## Design

### Stack

- React 19, TypeScript, and Vite (from PR #30).
- `maplibre-gl` for the map, used directly through a small React component.
  No wrapper library.
- OpenFreeMap's Positron style,
  `https://tiles.openfreemap.org/styles/positron`. Its muted base lets the
  route lines and photos stand out. Changing the style is a one-line change.
- `lucide-react` for icons.
- `i18next` and `react-i18next`, already installed. A five-line function
  replaces `i18next-browser-languagedetector`, which is removed.
- Plain CSS with custom properties for colors, spacing, and radii. System
  font stack, so the site makes no font requests.

Remove these packages and files: `react-ga`, `@material-ui/core`,
`@material-ui/icons`, `@react-google-maps/api`, `@types/googlemaps`,
`clipboard`, `@types/clipboard`, `src/Map/styles.js` (the Google map style),
`src/Map/images/currentPos.png`, and the intro-screen highlight code.

### Look

- Brand color: Akranes blue, `#005a9c`, from the existing theme and logo.
  Use it for route lines, primary buttons, and the selected state.
- White surfaces, light gray backgrounds, soft shadows, and rounded corners.
- Text and controls meet WCAG AA contrast.

### Desktop layout (900 px wide and up)

A sidebar on the left, about 380 px wide, and the map filling the rest.

```
┌──────────────────────────────┬─────────────────────────────────────┐
│ [logo] Götukort Akranes IS EN│                                     │
├──────────────────────────────┤                                     │
│ (Staðir)(List)(Hlaup)(Strönd)(Hjól)                                │
│ ○ Frá Hringrás niður að Breið│                                     │
│ ○ ...                        │                                     │
├──────────────────────────────┤               MAP                   │
│ ┌──────────────────────────┐ │     route line + photo markers      │
│ │ route photo              │ │                                     │
│ │ Listaganga 1             │ │                          [+]        │
│ │ description              │ │                          [−]        │
│ └──────────────────────────┘ │                          [locate]   │
│ Staðir á leiðinni (8)        │                                     │
│ [img] Hringrás            ›  │                                     │
│ [img] Þorgeir             ›  │                                     │
│ ...                          │                  © OpenFreeMap ...  │
└──────────────────────────────┴─────────────────────────────────────┘
```

- The header holds the logo, the title, and the IS and EN language switch.
- The route picker shows the five categories as chips, each with an icon
  and a new short label: Staðir (all interesting places), List (art walks),
  Hlaup (running routes), Strönd (beach walks), and Hjól (bike routes). In
  English: Places, Art, Running, Beach, and Bike. The full category titles,
  such as "Listagönguleiðir", don't fit five to a row.
- A category with more than one route lists its routes below the chips, by
  their existing full titles, one per line. Picking a category selects its
  first route.
- The route card shows the route photo, title, and description, and the list
  of places on that route follows it. Running routes show only the route
  card, as today. The data tags four places on running routes, but the
  current site never shows them, and this redesign doesn't change that.
- Selecting a place, from the list or the map, replaces the list with the
  place detail: a back button, a large photo, the title, the full
  description, a "learn more" link when the place has one, and a share
  button. The map flies to the place and highlights its marker.

### Phone layout (under 900 px)

The map fills the screen, with a floating header and a bottom sheet.

```
┌───────────────────────────┐
│ [logo] Götukort    IS EN  │  floating header
│                           │
│                           │
│           MAP             │
│                           │
│                  [locate] │
├───────────────────────────┤
│           ────            │  sheet handle
│ Frá Hringrás n… [Skipta]  │  collapsed: route title, cut short
│ 8 staðir                  │  if needed, and a "change route"
│                           │  button
└───────────────────────────┘
```

- The bottom sheet holds the same content as the desktop sidebar: route
  picker, route card, place list, and place detail.
- The sheet has three positions: collapsed, as sketched; half, at about 50%
  of the screen height; and full, at about 85%. Dragging the handle snaps to
  the nearest position, and tapping it switches between collapsed and half.
  In the half and full positions, the sheet scrolls its own content.
- Tapping a marker opens the sheet to half with that place's detail, and the
  map centers the place in the visible area above the sheet.
- The "change route" button opens the sheet to full with the route picker at
  the top.
- The map's zoom buttons are hidden on phones, because pinch zoom covers
  them.

### Map

- Initial view: center `64.3152673, -22.0618914` at zoom 12, which shows the
  same area as today's Google Maps zoom 13 (MapLibre uses 512 px tiles).
- Selecting a route fits the map to the route line, leaving room for the
  sidebar or the collapsed sheet. Selecting Staðir returns to the starting
  view, as the current site does. Fitting to all places zooms too far out,
  because Akrafjall is 4 km east of town.
- Route lines are a GeoJSON line layer in Akranes blue, about 4 px wide, with
  a white casing for contrast and rounded joins.
- Places are drawn as map layers, not HTML markers, so that MapLibre's
  built-in collision detection keeps them from overlapping:
  - A circle layer draws a small dot in Akranes blue for every place. Dots
    can overlap, so every place is always visible.
  - A symbol layer draws each place's photo as a round icon, about 40 px
    across, with a white border, and its title as a label below. With
    `icon-allow-overlap` and `text-allow-overlap` off, MapLibre hides any
    photo or label that collides with another and shows it again as you zoom
    in.
  - The round photos are made at load time by drawing each photo into a
    circle on a canvas and adding it with `map.addImage`.
  - The selected place is drawn on its own layer on top, larger and with a
    blue ring, and it ignores collisions so it's always shown.
  - Tapping a dot or a photo selects the place.
- Photos sit about 30 m apart in places, for example `bowie` and `stulka` on
  the first art walk. Collision detection is what keeps those apart.
- Your location uses MapLibre's built-in `GeolocateControl`. Unlike today,
  the browser asks for location permission only after you tap the locate
  button, not on page load.
- The attribution control stays visible in its compact form.
- When the operating system asks for reduced motion, the map jumps instead of
  flying.

### Language

- Choosing the language: a saved choice wins. Otherwise, the site uses
  Icelandic if any of the browser's languages is Icelandic, and English if
  not, so that visitors from abroad get English. With no browser languages,
  it uses Icelandic. Missing English strings fall back to Icelandic.
- The IS and EN switch saves the choice and updates the `lang` attribute on
  the `<html>` element.
- Only 24 of the 147 strings have English text. For every string without
  English, Claude translates the Icelandic.
- The existing English descriptions were written separately and differ from
  the Icelandic. They're kept, because someone wrote them on purpose.
  The following existing English strings are replaced:
  - Placeholder Latin text (`all_desc`) and Icelandic text in the English
    file (`akratorg_desc`).
  - Wrong or translated place names: "Mount Akranes" becomes "Akrafjall",
    "Long beach" becomes "Langisandur", and "Akranes Town Square" becomes the
    statue's name, "Sjómaðurinn".
  - `art_desc` and `running_desc` are removed, because the code doesn't use
    them and Icelandic has no matching text.
- Names stay in Icelandic: places, such as "Breiðin", and artworks, such as
  "Hringrás". Descriptive titles are translated with the name kept, for
  example "Hverfisleikvöllur við Grenigrund" becomes "Playground at
  Grenigrund".
- Strings for the new UI get Icelandic and English text: the category short
  labels, "change route", "places on this route", "share", "link copied",
  "back", and "get started".
- A script, `scripts/check-i18n.mjs`, fails when the Icelandic and English
  files don't have the same keys. The `build` script runs it.
- The English text is machine translated. Someone who knows the places must
  review it before the site is deployed.

### Welcome card

The 4-step intro explains the old + and info buttons, which no longer exist.
It's replaced by one welcome card with the current welcome text
(`intoscreen_0`) and a "get started" button. The card appears on the first
visit only, and the site remembers the dismissal in `localStorage`.

### Links and sharing

- Opening `#placeId` shows that place. If the place is one of the Staðir
  places, the site stays on Staðir. Otherwise it selects the first route,
  in picker order, that includes the place. The back button returns to that
  route's place list.
- Selecting a place updates the hash with `history.replaceState`, so the
  address bar always holds a shareable link to the open place. Closing the
  place clears the hash.
- The share button uses the Web Share API where the browser supports it, and
  otherwise copies the link and shows "link copied". This replaces the
  `clipboard` package, whose copy button never worked.

### Page metadata

Update `index.html` and `public/manifest.json`: a real description in
Icelandic, `theme-color` set to Akranes blue, and the app name "Götukort
Akranes" in the manifest.

### Security and robustness

- A Content Security Policy in a `<meta>` tag, because GitHub Pages can't set
  headers. It allows scripts, styles, and fonts from the site itself, map
  data from `https://tiles.openfreemap.org`, and the `blob:` workers
  MapLibre needs, and blocks everything else.
- External links open with `rel="noopener noreferrer"`.
- The `#place` value is checked against the known place IDs, and anything
  else is ignored.
- Reading or writing `localStorage` never breaks the site, because some
  browsers throw in private mode. The choice just isn't remembered.
- If the map can't load, for example without WebGL or without a network
  connection, the map area shows a short message and the panel still works.
- The Google Maps API key leaves the code. It's still in the Git history, so
  the owner must delete or restrict it in Google Cloud.
- `npm audit` reports no vulnerabilities, and the console shows no errors or
  debug output.

### Accessibility

- Every control is a real `<button>` or link, and icon-only buttons have an
  `aria-label`.
- Focus is visible, the place list works with the keyboard, and the Escape
  key closes the place detail.
- Images have alt text, and list and detail images load lazily.

## Left to the builder

- File and component structure, and whether to restructure `paths.ts` and
  `markers.ts`. Keep their data and behavior.
- Exact colors other than Akranes blue, spacing, shadows, and animation
  timing.
- Bottom-sheet drag mechanics, as long as there are two positions and it
  works with touch and mouse.
- The zoom level at which marker labels appear.
- Icon choice for each category.

## Verification

- `npm run build` passes: type check, translation check, and Vite build.
- A browser check at desktop size (1440 × 900) and phone size (390 × 844)
  shows the following:
  - Each category and route, with its line, places, and card.
  - Place selection from the list and from the map.
  - The language switch, and that the choice survives a reload.
  - The share button and an opened `#gudlaug` link.
  - The locate button and the attribution.
  - No errors in the console.
