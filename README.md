# DotaGuess

An original Ukrainian-first Dota 2 hero guessing game. Dotadle is the reference for the Classic clue set and daily puzzle format; DotaGuess keeps its own name, visual design, code and presentation.

## Current playable build
- Classic daily mode with a UTC reset.
- 127-hero roster aligned with the current Dotadle Classic metadata snapshot (Bex is not in that reference roster).
- Seven recognizable clues: gender, species, positions, primary attribute, attack type, complexity and release year.
- Green exact matches, amber partial matches for multi-value species/positions/range type, and earlier/later arrows for release year.
- Search by hero name, internal slug or aliases; keyboard-operable autocomplete.
- Local daily history, solved count, streak, average guesses, one-shot rate and shareable results.
- Responsive desktop and mobile layout.
- Quote, Ability and Loading Screen are shown as future modes.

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

The browser QA script checks desktop rendering, a complete two-guess game, mobile overflow and page errors. Screenshots are saved to the ignored `artifacts/` directory.

## Current limitations
- Hero names and species labels are still primarily English; Ukrainian localization is a follow-up.
- The daily answer is selected client-side and can be extracted from the bundle. Move answer checking to a serverless endpoint before public competitive release.
- Portraits/icons use public Dota 2 CDN paths. Review media rights and availability before public launch.

## Data and attribution
See `docs/DATA_SOURCES.md`. OpenDota constants remain the source for hero IDs, names, aliases and primary attributes (MIT license included at `THIRD_PARTY_LICENSES/ODOTA-DOTACONSTANTS-MIT.txt`). The Classic clue metadata is a factual snapshot transcribed from Dotadle's public game data; no Dotadle code, UI assets, portraits, audio, S3 content or private endpoints are reused.
