# Data sources and asset provenance

## Imported hero metadata
- Repository: https://github.com/odota/dotaconstants
- Source file: `build/heroes.json`
- License: MIT. The upstream license is included at `THIRD_PARTY_LICENSES/ODOTA-DOTACONSTANTS-MIT.txt`.
- Imported 128 heroes on 2026-12-13.
- Stored as `src/data/heroes.json`.
- Used fields: hero ID, English localized name, internal name/slug, aliases, primary attribute, attack type, attack range, roles, leg count, movement speed, base armor.
- Upstream values are patch-sensitive; update deliberately, review diffs, and re-run data validation/tests.

## Current Classic implementation
The playable prototype uses only fields present in the imported dataset: attribute, attack type, attack range, roles, legs, movement speed and base armor. It intentionally does not fabricate Dotadle's release year, gender, species, complexity or position popularity.

## Candidate media sources
- Portraits/icons currently reference public Dota 2 CDN paths. They remain externally hosted; no image files are redistributed in this repository.
- Valve/Dota 2 hero artwork, ability icons, loading screens and voice lines are copyrighted game assets. Do not bulk-copy or redistribute until a documented permission/usage basis is established.
- Track source URL, owner and rights note per asset. Do not reuse Dotadle's S3 bucket, audio files, image crops, private/cache endpoints or bundled assets.

## Puzzle content
- Quotes must be short, correctly attributed and tracked by hero + source. Do not invent voice lines.
- Ability-to-hero associations must come from verified game data.
- Daily answers in this static prototype are derivable from the client bundle. Production daily play should move answer selection/checking to a small serverless endpoint if answer secrecy is important.

## Sources
- https://github.com/odota/dotaconstants
- https://raw.githubusercontent.com/odota/dotaconstants/master/build/heroes.json
- https://www.dota2.com/
