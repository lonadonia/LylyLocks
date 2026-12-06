# LylyLocks — private website preview

This is a one-page French website for LylyLocks, prepared by Growmaz as a free, no-obligation preview.
The logo and the 72 work photos come from the LylyLocks Facebook page; the three opening
(hero) photos were supplied by Growmaz and are **not** LylyLocks photos. **The catalogue, durations, contact
details and booking flow are demonstration data.** The page carries an « Aperçu · Données fictives »
label and a `noindex` tag, and the default booking mode is an in-page simulation that sends nothing.

- Static site: semantic HTML, one CSS file, three small JavaScript modules, local fonts and images.
- The build has no dependencies (Node 18+). Testing uses `playwright-core` with your installed Chrome or Edge.

## Commands (PowerShell)

```powershell
Set-Location -LiteralPath 'C:\Users\PC\Downloads\LylyLocks\lylylocks-claude'

# Rebuild dist/ after any change to src/
node build.mjs

# Private preview on loopback → http://127.0.0.1:4174/
python -m http.server 4174 --bind 127.0.0.1 --directory dist

# Automated checks (one-time: npm install). With the preview server running:
node tests/verifier-parcours.mjs --url http://127.0.0.1:4174/   # 5 widths, slideshow, photo rows, viewer, 7 « Choisir », keyboard, touch, network
node tests/verifier-modes.mjs                                   # external link / WhatsApp / Messenger / phone / e-mail / fallbacks
node tests/captures.mjs --url http://127.0.0.1:4174/            # regenerates the two apercu-*.png screenshots
npm test                                                        # build + both checks (uses its own temporary server)
```

If Chrome is not at its default location, set `$env:CHROME_PATH` before running the tests.
Without Python, any static server pointed at `dist/` works. Asset paths are relative.

## Deploying on Vercel

`vercel.json` holds everything Vercel needs; there is nothing to set in the dashboard.

1. On vercel.com: **Add New… → Project → Import** the GitHub repository `lonadonia/LylyLocks`.
2. Keep the detected settings: framework **Other**, build `node build.mjs`, output `dist`
   (all read from `vercel.json`). No environment variables are needed.
3. **Deploy.** Every push to `main` then redeploys automatically.

The build has no dependencies (Node 18+; Vercel's default Node version works). `npm install` only
fetches `playwright-core` for the local tests; it downloads no browser and does not affect the site.

`vercel.json` also sends, on every file, `X-Robots-Tag: noindex, nofollow` (the preview stays out
of search engines, images included) plus basic security headers, and long cache lifetimes for
fonts (1 year) and images (1 day, refreshed in the background). The production URL is reachable by
anyone who has it; to restrict it, enable **Vercel Authentication** under
*Settings → Deployment Protection*.

## Where things live

| What | File |
|---|---|
| **All business content (the only file to edit)** | `src/donnees-lylylocks.js` |
| Page structure (layout) | `src/index.html` (`{{…}}` markers are filled from the data file) |
| Styles | `src/css/styles.css` (numbered sections, colour and type variables at the top) |
| Interaction (service choice, simulation) | `src/js/app.js` |
| Opening slideshow (cross-fade, pause, reduced motion) | `src/js/ouverture.js` |
| Photo rows, « Avant · après » cards, photo viewer | `src/js/galerie.js` |
| Booking modes and link building | `src/js/reservation.js` |
| French typography (non-breaking spaces) | `src/js/texte.js` |
| Build script | `build.mjs` → writes `dist/` |
| Vercel settings (build, output folder, headers) | `vercel.json` |
| Mode fixtures for tests | `tests/fixtures/*.mjs` |

## Using approved information later

Edit `src/donnees-lylylocks.js`, run `node build.mjs`, then re-run the checks.

1. **Services**: in `prestations.groupes`, edit `nom`, `description` and `duree`. Type ordinary
   spaces: « 1 h 30 » becomes non-breaking automatically. Every service needs a **unique `id`**,
   which links its « Choisir » button to the booking picker. The build stops if an id is missing or
   duplicated. You can add or remove services; the « parmi les sept » hint adjusts itself.
2. **Prices** (hidden by default): fill in `prix` on each service (e.g. `'À partir de 40 €'`) and set
   `prestations.afficherPrix: true`.
3. **Contact details**: `infos.adresse`, `infos.horaires`, `infos.telephone`, `infos.email`. They are
   shown as plain text. To make them clickable, change the `infos` block in `build.mjs`.
4. **Booking mode**: `reservation.mode`
   - `'demo'`: in-page simulation (« Simuler la demande »). No personal data, no request, no storage.
   - `'lien'`: an approved booking tool. Set `lienExterne` to an `https://` address. Button: « Prendre rendez-vous ».
   - `'canal'`: an approved request channel. Button: « Demander un rendez-vous ». Set `canal.type` and `canal.destination`:
     - `whatsapp` + international number → `https://wa.me/<number>?text=<pre-filled message>`
     - `messenger` + page name → `https://m.me/<page>` (Messenger does not accept a pre-filled message)
     - `telephone` + number → `tel:+<number>`
     - `email` + address → `mailto:` with pre-filled subject and body

     The pre-filled message comes from `modeleMessage` / `objetEmail`. The French service name,
     duration and time preference are URL-encoded into the link.

   If the destination is missing or invalid (e.g. `http://`), the site **falls back to the
   simulation** and `node build.mjs` prints a ⚠ warning.
5. **Going public**: set `apercu.actif: false` to remove the « Aperçu · Données fictives » label,
   remove `<meta name="robots" content="noindex, nofollow">` from `src/index.html`, and remove
   the `X-Robots-Tag` header from `vercel.json`.
6. **Photos**
   - Opening slideshow: `accueil.diapositives` (`nom`, `position` = the point kept visible when
     the photo is cropped) and `accueil.dureeDiapositive` (ms). Each `nom` needs
     `src/images/ouverture/<nom>-800|1200|1672.webp` and `<nom>-800|1672.jpg`; the build checks
     they exist.
   - Work photos: `realisations.photos` (`id`, `categorie`, `legende`, `alt`), file
     `src/images/realisations/<id>.jpg`. One row is shown per category, in the order of
     `realisations.categories`. Photos marked `avantApres: true` (two-panel before/after shots)
     go to the separate « Avant · après » section instead, labelled Avant on the left and Après
     on the right.

Outside the scope of this build: payments and deposits, synced calendars, automatic reminders,
and an admin dashboard.

## Photos and their limits

| Folder in `src/images/` | Source | Size |
|---|---|---|
| `ouverture/` — 3 opening photos (WebP 800/1200/1672, JPEG 800/1672) | Supplied by Growmaz in the chat — **not from LylyLocks**; confirm the right to use them before going public | 1672 × 941 |
| `realisations/` — 71 work photos (`<id>.jpg`) | Archive `(20+) LylyLocks _ Facebook.zip`, nested ZIPs included | 206 × 206 |
| `locks-bouclees-vue-de-dessus-480/960.jpg` (the 72nd work photo) | `imgi_2_905961901_…_n.jpg` | 960 × 959 |
| `logo-lyly-coiff-locks.webp/.png`, `favicon-32.png`, `apple-touch-icon.png` | `Logo.jpg` (cut to its circle) | 206 × 206 |

The whole archive was checked: apart from one photo, every LylyLocks photo exists only at
206 px. The rows and the « Avant · après » cards therefore never show them larger than 206 CSS px,
and the viewer enlarges them at most 1.6×. Sharper or larger photos need the **original files from
LylyLocks** (phone originals, ideally ≥ 1200 px on the short side). The opening photos are 941 px
tall: sharp on computers, slightly soft on high-density phones, where they are cropped to the height.

Fonts, under the SIL Open Font License (`src/fonts/*-OFL.txt`): **Playfair Display** for the main
titles and the brand name, **Montserrat** for buttons and labels, **Inter** for body text.
`choix-polices.png` compares four title fonts (Playfair Display, DM Serif Display, Cinzel, Marcellus);
to switch, replace the two Playfair files in `src/fonts/` and `--f-titre` in `src/css/styles.css`.
