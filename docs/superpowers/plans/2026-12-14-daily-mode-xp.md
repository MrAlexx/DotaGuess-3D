# Daily mode XP integration — 2026-12-14

## Scope
Connect the four existing daily game modes to the central progression ledger. No UI, styles, assets, or daily-target selection changes.

## Reward contract
- Each newly solved round grants 10 XP.
- Completing all three rounds for a mode and UTC date grants one additional 15 XP bonus.
- Reward IDs are stable and scoped by mode/date/round:
  - `daily:<mode>:<UTC-date>:round:<index>`
  - `daily:<mode>:<UTC-date>:completion`
- Only an unsolved → solved transition grants XP. Wrong guesses, revisiting solved rounds, and existing historical solved rounds do not trigger retroactive rewards.
- The central ledger makes every reward idempotent.

## Integrated modes
- [x] Classic — `src/App.tsx`
- [x] Quotes — `src/components/QuotesMode.tsx`
- [x] Abilities — `src/components/AbilityMode.tsx`
- [x] Loading Screens / Hero Art — `src/components/LoadingScreenMode.tsx`

## Shared implementation
- [x] `grantDailyModeRewards` added to `src/game/progression.ts`.
- [x] Tests cover round rewards, completion bonus, repeat prevention, incomplete days, and mode/date isolation.
- [x] Focused progression tests: 12/12 passed.
- [x] Full test suite: 15 files, 95 tests passed.
- [x] Typecheck passed.

## Safety / scope
No 3D, visual assets, styles, deployment, commit, or push changes were made as part of this block. Existing unrelated working-tree changes were left intact.
