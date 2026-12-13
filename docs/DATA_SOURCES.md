# Data sources and asset provenance

## Hero identity and base metadata
- Repository: https://github.com/odota/dotaconstants
- Source file: `build/heroes.json`; MIT license included at `THIRD_PARTY_LICENSES/ODOTA-DOTACONSTANTS-MIT.txt`.
- Used for hero IDs, names, internal slugs, aliases and primary attributes.

## Classic clue metadata
- Reference: https://dotadle.net/
- A snapshot of the public Classic roster data was inspected on 2026-12-13 and stored in `src/data/dotadle-heroes.json`. It supplies gender, species, positions, range type, complexity and release year for 127 heroes.
- DotaGuess reproduces the factual clue categories and matching behavior, not Dotadle's code, UI, branding, artwork, audio, S3 bucket, cache endpoints or other hosted assets.
- Multi-value species, positions and range types show partial overlap; release year shows an earlier/later arrow.
- The reference snapshot does not contain Bex, so the playable Classic roster currently follows its 127 listed heroes.

## Media
- Hero portraits/icons reference public Dota 2 CDN paths. No Dotadle-hosted images, audio or crops are reused. Valve/Dota 2 assets remain copyrighted; review rights and availability before public launch.

## Maintenance
- Dota 2 balance patches can change hero attributes, roles and positions. Re-check the data deliberately and run tests after updates.
- Daily answers are currently derivable from the client bundle; move answer validation server-side before public competitive release.

## Sources
- https://dotadle.net/
- https://github.com/odota/dotaconstants
- https://raw.githubusercontent.com/odota/dotaconstants/master/build/heroes.json
- https://www.dota2.com/
