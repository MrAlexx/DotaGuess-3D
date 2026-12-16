# Hero Lore Mode — MVP update

Date: 2026-12-13

## Product decision

- Main hero lore: /chronicles

## First hero-lore collection
- 12 multiple-choice questions.
- 8 heroes represented: Anti-Mage, Juggernaut, Drow Ranger, Lina, Crystal Maiden, Axe, Pudge and Mirana.
- Questions cover identity, origin, family, exile, formative events, and character background.
- Each question has four choices, an answer key, explanation, difficulty, and a direct official Valve source URL.
- Main sources are official Dota 2 hero biography pages. Axe and Pudge use official Valve Workshop hero resource pages that reproduce their biographies.

## Gameplay
- Three difficulty tiers award 10 / 15 / 20 XP.
- Archive reveals each fact only after a correct answer.
- Filter archive by hero.

## Verification
- Production build passed.
- Vitest: 21 tests passed across 6 files, including hero-lore bank validation.
- Playwright QA passed:
  - 4 answer options rendered.
  - Correct answer grants 10 XP.
  - Correct answer unlocks the archive fact.
  - 390px mobile viewport has no horizontal overflow.
  - 0 browser page errors.
- Screenshots: artifacts/hero-lore-desktop.png and artifacts/hero-lore-mobile.png.

## Known limits
- This is the first broad starter batch, not the complete hero encyclopedia.
- 8 of the full hero roster are currently represented.


## Expansion batch 02 — 2026-12-13
- Expanded the default hero-lore bank from 12 to 24 questions.
- Added 10 more represented heroes: Invoker, Brewmaster, Alchemist, Silencer, Lycan, Ursa, Gyrocopter, Lone Druid, Queen of Pain and Doom. Brewmaster and Alchemist have two questions each.
- New topics include Invoker's exceptional magical memory, Mangix's spiritual mission, Razzil's failed transmutation and ogre partnership, Nortrom's unusual talent, Banehallow's identity, Ulfsaar's role in his tribe, Aurel's flying-machine schematic, Sylla and the Seed, Akasha's summoning, and Lucifer's defiance.
- Test suite: 21 tests passed across 6 files after expansion. Production build is being rechecked.
- Remaining scope: full roster coverage, richer question types, difficulty tuning, and fact-level citations/source excerpts.

- Final verification: Vitest 21/21 passed; production build passed (exit code 0); targeted Playwright QA passed with zero browser errors and no mobile horizontal overflow. Vite reports an existing large-chunk advisory (>500 kB); build is successful.


## Editorial pass ? 2026-12-14
- Rewrote `drow-01` as a direct birth-name question; the previous wording asked for a name before Traxex while the correct answer itself stated Traxex, creating a contradiction.
- Rebalanced selected difficulty labels against the agreed broad-audience criteria.
- Visual asset audit found that many existing loading-screen crops still depict identifiable heroes. These are not safe to assign blindly: a question image must not depict its answer or make it trivially inferable. No image paths have been assigned yet; image integration remains a required blocking task, not a completed feature.


## Question artwork and difficulty ordering ? 2026-12-14
- Added one distinct Valve Dota 2 loading-screen artwork file to each of the 24 questions. The images are contextual illustrations, not portraits of the answer hero; each has descriptive alt text.
- The main quiz displays a wide image above the prompt; the archive shows a compact thumbnail for every fact.
- Questions are ordered by Novice, Connoisseur, then Expert while preserving their relative order within each tier.
- Existing loading-screen art was checked in contact sheets before selection. Assets depicting a question's answer hero were excluded from the mapping. This is a first curated image pass and remains subject to the final in-browser leak review.


## Final implementation verification ? 2026-12-14
- All 24 questions now have a unique local Valve loading-screen image and descriptive alt text; all 24 paths resolve to non-empty files.
- Reviewed the final 24-image contact sheet and replaced three potentially ambiguous selections before the final pass.
- Vitest: 23/23 tests passed across 6 files. Production build passed; Vite retains the existing advisory about a chunk exceeding 500 kB.


## 2026-12-14 update ? difficulty selection and question audit
- Added pre-game selection of any combination of Novice, Scholar, and Expert.
- Expanded the biography-only set from 24 to 27 with Tidehunter, Slardar, and Shadow Shaman facts sourced from Valve.
- Reassigned existing questions to distinct Valve loading-screen art with closer thematic relevance; revised Mirana wording.
- Automated QA updated for the setup screen; final run pending.


## Sliced answer artwork — 2026-12-14
- Replaced the standalone question illustration with one continuous image distributed across the four answer buttons.
- Each answer tile shows its own quadrant of the same source image; the four panels reconstruct the full illustration when viewed together.
- Added a dark readability overlay, stronger tile borders, hover feedback, and retained the existing correct/incorrect color feedback.
- Desktop uses a 2×2 grid with 2:1 tiles. Mobile keeps the four-panel composition in a compact 2×2 grid and was checked at 390px without horizontal overflow.
- Playwright screenshots: `artifacts/hero-lore-sliced-art-desktop.png` and `artifacts/hero-lore-sliced-art-mobile.png`.
- Dedicated QA: `scripts/qa-hero-lore-sliced-art.mjs`.
- The live 27-question bank and its current image assets are still in use. The separately audited 107-question candidate banks and their 107 candidate images remain isolated until the final editorial review and content integration.
