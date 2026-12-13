# DotaGuess — development status

Date: 2026-12-13

## Delivered in this milestone
- React + TypeScript + Vite application scaffold.
- Original dark/gold responsive visual identity.
- Imported and validated 128 OpenDota heroes.
- Daily Classic puzzle selected deterministically from the UTC date.
- Searchable hero picker with keyboard navigation and alias matching.
- Seven comparison properties with exact, partial and directional feedback.
- Local progress, streaks, statistics and share result.
- Three future mode cards.
- Game logic and data validation tests.
- Playwright-core browser QA script with desktop/mobile screenshots.

## Verification evidence
- `npm run build`: passed.
- `npm test`: 11 tests passed across 2 test files.
- `npm run qa`: passed; two guesses complete a daily game; 390px viewport has no horizontal overflow; zero page errors.
- `npm audit`: 0 vulnerabilities.
- QA screenshots: `artifacts/desktop.png`, `artifacts/desktop-after-win.png`, `artifacts/mobile.png`.

## Remaining before public release
1. Enrich Classic metadata if exact Dotadle parity is required (gender, species, complexity, release year, lane positions).
2. Add Ukrainian hero names and localization polish.
3. Confirm asset usage rights and CDN stability.
4. Move daily answer validation server-side.
5. Add Quote, Ability and Loading Screen modes.
6. Do accessibility testing with keyboard and screen reader, then deploy.
