# Flatbots site

The game's site at https://flatbots.kegler.dev/: a page per language that sells the game and sends players to Google
Play, the web demo at `/play/`, and the privacy policy. Next.js, exported as static files (`out/`) and served by a
Cloudflare Worker with no script (`wrangler.jsonc`, the `flatbots-site` Worker of the Cloudflare account of
studio@kegler.dev). No page needs a server: every one is rendered when the site is built. `public/_headers` keeps the
files whose name carries a hash cached for a year, and `/media/` for a week: a replaced image takes up to about a week
to reach returning visitors, unless it gets a new name.

- **Pages per language** (`/`, `/pt/`, `/ja/` and eight more) come from `components/Landing.tsx`. Their text, screenshots and video are the
  Play listing's, copied from the game's repository by `npm run sync` into `content/` and `public/media/`; the
  numbers in them are checked against the game's data by the game's `tests/store-listing.test.ts`. Their title and meta
  description are the site's own, in `lib/ui.ts`. Search engines may
  index these pages (Eduardo, 2026-12-14). Their structured data, and the Nodebuster page's, is in `lib/metadata.ts`,
  which holds by hand the day each language's trailer first went live.
- **The questions and answers** on each home page are the site's own text, in `lib/questions.ts`. They say the price, how
  long the game takes and that it is only on Android: change them there when one of these changes.
  `public/llms.txt` says some of this too: edit it when the price, length, platforms or languages change.
- **Games like Nodebuster** (`/games-like-nodebuster-android/`, `englishOnly` in `site.config.json`) is in English only,
  and only the English home leads to it, from its footer and from an answer in its questions. Eduardo approved its text word for word (2026-12-23), so a change goes
  in the page and in `tests/nodebuster.md`. The other games' prices, ads and purchases are Google Play's of the day the
  text names. Its badge always says the campaign `nodebuster`, even to who came from Google.
- **A language gets a page** only once the game on Google Play speaks it: add its slug to `published` in
  `site.config.json`, its words to `lib/ui.ts` and `lib/questions.ts`, then `npm run sync`. Until then its page would
  send players to a game in English.
- **The look** is of 2026-12-19 (Eduardo, of the earlier one: "eu achei ruim"): a steel plate with the game's main art
  beside it (since 2026-12-21, from the game's `docs/design/art/store/key-art.jpg`), the gallery on one row, and real frames beside the texts (`app/site.css`). PageSpeed gave it
  100 in the four categories, phone and computer, and it must stay there: `npm run pagespeed` after a change to a page.
  The frames and the robot in `public/media/scenes/` were cut by hand from recordings of the game; nothing remakes them.
- **The links to Google Play** say `utm_source=site`, with the page's language as the campaign or, when the link knows
  it, where the visitor came to the site from: Reddit, Google, itch.io (`components/PlayLink.tsx`). They say it twice,
  the second time as the `referrer` the installed app reads (`lib/play-link.ts`). The game's
  `docs/quality/observability.md` lists every link to Play and its source.
- **The privacy policy** (`/privacy/`, `/pt/privacy/` and so on, `components/Privacy.tsx`) is built from
  `docs/design/privacy-policy.md` in the game's repository: change it there, then `npm run sync`. The game opens these
  addresses, so they must never move: `npm test` fails when one the game links is missing. Search engines may index them
  since 2026-12-19 (Eduardo); before, they were kept out.
- **The support page** (`/support/`, `/pt/support/` and so on, `components/Support.tsx`) is the address the App Store shows, so it
  must never move. Its text is the site's own, in `content/support.json`. No page of the site leads to it.
- **The web demo** at `/play/` follows the game's main by itself since 2026-12-19: every morning the game's
  `npm run web-demo:publish` builds it and runs `npm run deploy -- --demo <folder>` here, which needs this folder on a
  clean main. It is not committed, and `npm run deploy` alone keeps the one it has. The earlier builds' files in
  `public/play/assets/` stay and are published with it, for the pages still open on them: deleting `public/play/` loses
  them.

## Commands

- `npm run dev`: the site at http://localhost:3000 (`/play/` opens only by its `index.html`).
- `npm run sync`: brings the store text, pictures and video and the privacy policy from `../flatbots` (or
  `FLATBOTS_GAME`), and the web demo where there is none yet.
- `npm run check`: types, content up to date with the game, the build and the tests (in Chromium, as the game's).
- `npm run deploy`: `sync` and `check`, then uploads `out/` to Cloudflare (`npx wrangler login` once, with
  studio@kegler.dev). A change to the privacy policy goes live this way too, not by pushing main.
- `npm run pagespeed`: PageSpeed Insights on the live site, phone and computer (`-- /pt/` for another page). Its API
  key is read from the Keychain item `flatbots-pagespeed` or `PAGESPEED_KEY`.
