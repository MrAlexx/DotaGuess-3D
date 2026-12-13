# DotaGuess

An original Ukrainian-first Dota 2 hero guessing game. Dotadle is used only as a reference for the broad daily-puzzle format; this repository has its own brand, UI and implementation.

## Current playable build
- Classic daily mode with a global UTC reset.
- 128 heroes imported from OpenDota constants.
- Search by hero name, internal slug or aliases.
- Keyboard-operable autocomplete.
- Feedback for attribute, attack type, attack range, roles, leg count, movement speed and base armor.
- Green exact matches, amber partial role matches, directional numeric arrows.
- Local daily history, solved count, streak, average guesses and one-shot rate.
- Shareable result text.
- Responsive desktop and mobile layout.
- Three future modes shown as coming soon: Quote, Ability, Loading Screen.

## Run locally
```bash
npm install
npm run dev
```
Open http://127.0.0.1:5173/

## Verification
```bash
npm run typecheck
npm test
npm run build
npm run qa
npm audit
```
The browser QA script uses the installed Google Chrome at the default Windows path and checks desktop rendering, a complete two-guess game, mobile overflow and page errors. Screenshots are saved to the ignored `artifacts/` directory.

## Current limitations
- Classic currently uses the fields available in OpenDota constants. It does not yet reproduce Dotadle's separate gender/species/release-year/complexity/position columns.
- Hero names in the imported metadata are English; Ukrainian hero-name localization is a follow-up task.
- Daily answer selection currently runs client-side and can be extracted from the JavaScript bundle. Move answer checking to a serverless endpoint before public competitive release.
- Portraits/icons are loaded from Valve's public Dota 2 CDN. Media rights and availability should be reviewed before public launch.

## Data and attribution
See `docs/DATA_SOURCES.md` and `THIRD_PARTY_LICENSES/ODOTA-DOTACONSTANTS-MIT.txt`.
