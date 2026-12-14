# Chronicles MVP — build 1

Date: 2026-12-13

## Scope delivered
- Added a playable route at /chronicles inside the existing DotaGuess React/Vite application.
- Added a home-page entry button.
- Added a separate typed question bank at src/data/lore-questions.ts.
- Initial bank: 6 multiple-choice questions from Valve's Crownfall Act I comic "Ascension Day".
- Each question stores a unique ID, category, difficulty, prompt, four options, correct option index, explanation, official Valve source URL, and exact cumulative image-state reference.
- Implemented answer locking, answer feedback, XP (10/15/20 by difficulty), localStorage progress, a progress bar, and a lore archive.
- Archive only reveals the explanation and answer after the player answers that fact correctly.
- Added a bank validation test and a Playwright browser QA script.

## Provenance and reliability
- Primary source: https://www.dota2.com/crownfall/comic
- Local official Valve CDN assets: research/official-lore/crownfall/act1-ascension-day/panels/000.webp through 014.webp.
- All panel states 001–014 were visually inspected; 000 is the cover.
- Facts are tied to cumulative image states 001, 003, 005, and 014; these are asset-state identifiers, not independent comic page numbers.
- The Day of Ascension explanation is explicitly attributed to a courtier's statement; the Queen's claims about traitors remain attributed to her, not treated as objective truth.
- The local game hero biographies were used only as a control/cross-check, not as the primary source for these questions.

## Verification
- npm run build: passed.
- npm test: 20 tests passed across 5 test files, including 2 lore-bank validation tests.
- node scripts/qa-chronicles.mjs: passed.
  - Home-page entry opens the mode.
  - Wrong answers award no XP.
  - Correct answer awards 10 XP.
  - Archive contains all 6 facts and unlocks only the correctly answered fact.
  - 390px mobile viewport has no horizontal overflow.
  - No browser page errors.
- Screenshots: artifacts/chronicles-desktop.png, artifacts/chronicles-mobile.png.

## Known MVP limits
- Only one comic is represented so far; this is not yet the full 150–200 question target.
- Categories and difficulties are attached to each question, but difficulty/category selection filters are not yet implemented in the play flow.
- Progress is local to the browser/device; there is no account sync or server database.
- The initial source references use the official comic reader URL plus local cumulative image-state identifiers. A future source detail view can link to a hosted panel image or stable reader state.
- Further question batches must be based on completed source review, not unverified summaries.

## Next build steps
1. Add Act II and Act III only after local panel audit and source fact registration.
2. Expand question types: chronology, true/false, character identification, relationship matching.
3. Add category/difficulty selection and themed challenge sets.
4. Add daily challenge, streaks, achievements, and a fuller knowledge archive.
5. Keep each batch independently validated and backed up.
