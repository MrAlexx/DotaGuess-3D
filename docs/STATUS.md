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


## Chronicles MVP ? 2026-12-13
- Added a playable official-lore quiz route at /chronicles and a home-page entry.
- First structured question bank: 6 verified questions from Crownfall Act I comic "Ascension Day"; each item has four options, answer key, explanation, Valve source and panel reference.
- Added difficulty-based XP, browser-local progress, archive unlocks, responsive layout and QA coverage.
- npm run build passed; npm test passed (20 tests / 5 files); custom Playwright QA passed (home entry, answer handling, XP, archive gating, mobile 390px, no browser errors).
- See docs/CHRONICLES_MVP.md for scope, source rules and known limitations.


## Hero Lore mode — 2026-12-13
- Reworked the default /chronicles route into a general Dota 2 hero biography quiz for regular players; no comic knowledge required.
- Added 12 questions across 8 heroes (Anti-Mage, Juggernaut, Drow Ranger, Lina, Crystal Maiden, Axe, Pudge, Mirana), each with four choices, explanation, difficulty, and direct official Valve biography source.
- Added a separate /chronicles/comics route preserving the original Crownfall Act I comic quiz.
- Hero-lore progress uses its own localStorage key and is independent from comic-mode progress; archive can be filtered by hero.
- Build passed; 21 tests across 6 files passed; Playwright QA passed (answer, XP, archive unlock, separate comic route, mobile 390px, zero page errors).
- Screenshots: artifacts/hero-lore-desktop.png and artifacts/hero-lore-mobile.png.
- Details and source policy: docs/HERO_LORE_MVP.md.
