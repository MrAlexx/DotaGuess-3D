# Player statistics implementation

## Scope
Create a local-first, shared statistics data layer for the four daily modes. No profile UI or visual redesign in this technical block.

## Work completed
- [x] Central statistics event ledger at `dotaguess.statistics.v1`.
- [x] Integrate every accepted guess in Classic, Quotes, Abilities, and Loading Screens / Hero Art.
- [x] Cross-mode summary: games played, solved rounds, total/correct guesses, accuracy, current/best solved-round streak, daily mode completions, fully completed days, per-mode breakdown, and latest 50 round history.
- [x] First-run migration imports historical rounds from existing Classic and daily-mode saves; original save keys remain intact.
- [x] 9 focused statistics tests: idempotency, validation, history, daily completion, streak behavior, persistence, and legacy migration.
- [x] Full automated suite: 16 test files, 104 tests passed.
- [x] TypeScript typecheck passed.

## Outstanding environment checks
- [ ] Production build remains blocked before bundling by the pre-existing missing path `public/community-map-test` (Vite `ENOENT`). Map path was not changed.
- [ ] Browser persistence QA script passed reload checks for Classic, Quotes, Abilities, and Loading Screens, then timed out waiting for its final browser condition (15 seconds). This is incomplete, not a pass.

## Safety / scope
No profile UI, map, assets, visual styling, deployment, commit, or push changes were made in this block. Existing unrelated working-tree changes remain untouched.

## Next technical block
Achievement engine: stable achievement IDs, criteria evaluators over progression/statistics read models, one-time XP reward claims, and tests. Profile UI remains owned by the design workflow.
