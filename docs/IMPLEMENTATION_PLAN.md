# HISTORICAL — First playable MVP implementation plan

> Цей документ описує початковий Classic MVP і зберігається як історична технічна довідка. Він не є актуальним планом розвитку DotaGuess 3.0. Поточний roadmap: `docs/ROADMAP.md`; фактичний стан: `docs/STATUS.md`.


## Goal
Ship a playable daily Classic mode with accurate hero data, accessible hero search, clear comparison feedback, local stats and shareable results. Keep the app static-first; make the daily answer server-side if answer secrecy is required.

## Data model
- `Hero`: stable numeric ID, canonical/localized names, aliases, primary attribute, attack type, roles, icon/image reference.
- `HeroPuzzleMetadata`: gender, species[], complexity, Dota 2 release year, positions[] and provenance for every enriched field.
- `DailyPuzzle`: UTC date key, mode, target hero ID, puzzle version.
- `GuessRecord`: hero ID, attempt index, per-property comparison result, timestamp.
- `PlayerStats`: games won, average guesses, one-shot wins, current/max streak, per-day/mode completion.

## Data ingestion
1. Pin a version/commit of `odota/dotaconstants` and preserve its MIT license/attribution.
2. Import only fields required for hero identity/search and verified gameplay constants.
3. Build a separate curated enrichment file for gender/species/complexity/release year/positions; each field needs a source and reviewed date.
4. Validate every hero ID/name mapping and fail the build on duplicate IDs or missing required values.
5. Keep media references separate from metadata and do not import copyrighted assets until rights are resolved.

## Game logic
1. Implement pure functions for deterministic daily seed selection, guess normalization, comparison, completion and share-grid generation.
2. Classic properties: release year, gender, species, primary attribute, range type, complexity, positions.
3. Use exact-match feedback for scalar fields; define and document a consistent partial-match rule for multi-value species/positions. The exact Dotadle partial-match semantics are not fully verified, so do not claim a pixel-perfect rules clone until tested.
4. Numeric release year feedback should indicate earlier/later direction. Test equal, lower and higher values.
5. Daily puzzle key must be derived from UTC date, not local timezone. Test users east/west of UTC midnight.
6. If the answer is bundled into a static client, it is extractable. Preferred production path: a small serverless endpoint computes/holds the answer and returns only comparison feedback until solved. For the earliest local prototype, explicitly accept that daily answers are inspectable.

## UI
- Original brand and visual system; responsive 1440px desktop and 390px mobile.
- Searchable hero combobox with keyboard support, aliases and localized names.
- Guess history table with semantic labels; feedback must not rely on color alone.
- Help dialog explaining categories and partial-match behavior.
- Empty, loading, invalid guess, already-guessed, solved and error states.
- Settings for language, reduced motion and contrast; sound off by default.

## Persistence and sharing
- Store daily completion, attempts, streak and preferences through a versioned localStorage adapter.
- Practice mode must not mutate daily streak or daily statistics.
- Share result using Web Share API when available, with clipboard fallback.

## Verification
- Unit tests: seed determinism, UTC date boundary, all scalar comparisons, partial multi-value overlap, duplicate guesses, solved state, streak rollover and share grid.
- Component tests: hero picker keyboard navigation, empty results, selection, dialog focus and error states.
- Browser checks: 1440x900 and 390x844; no horizontal overflow; keyboard-only play; reduced-motion mode; console errors.
- Run `npm run typecheck`, `npm test`, `npm run build` before marking the MVP complete.

## First implementation order
1. Data types and validated sample hero fixture.
2. Pure Classic comparison engine + tests.
3. Daily seed/date utility + UTC tests.
4. Hero picker component + accessibility tests.
5. Classic game screen and attempt history.
6. Local persistence, streaks and share output.
7. Serverless answer-check endpoint decision and deployment spike.
