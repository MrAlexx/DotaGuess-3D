# Achievement System — Architecture

## Scope
The engine is data-only. It does not render profile UI, alter visual assets, touch the 3D map, or deploy. It consumes the existing statistics event ledger and Lore completion claims.

## Stable contracts
- Storage: `dotaguess.achievements.v1`, schema version 1.
- Definition IDs and reward IDs are permanent identifiers. Rename display copy freely; change an achievement's meaning by introducing a new ID.
- Unlocks are permanent. Later catalogue edits never revoke an existing unlock.
- Progress is derived from source ledgers; it is not separately persisted and cannot drift from statistics.
- Daily dates and consecutive-day rules use UTC.

## Reward architecture (designed now, not deferred)
An achievement has a list of discriminated rewards:
- `xp`: numeric progression reward.
- `profile-frame`: `assetId` reference to a future profile-frame catalogue.
- `title`: `assetId` reference to a future title catalogue.
- `emblem`: `assetId` reference to a future emblem catalogue.
- `decoration`: `assetId` reference to a future decorative-item catalogue.
- `collectible`: `assetId` reference to a future collection catalogue.

Every reward has its own stable ID. On unlock, all reward descriptors are copied into the persistent `rewardGrants` ledger with a stable grant ID `achievement:<achievement-id>:<reward-id>`. This is the future inventory hand-off contract: the profile/equipment/collection systems can consume these grants without changing achievement definitions or the evaluator. The engine deliberately does not equip cosmetics, create asset files, or pretend the referenced assets exist yet.

XP is granted through the existing XP ledger using the same stable grant ID. The achievement record and grant ledger are idempotent. Since browser localStorage cannot atomically commit two keys, integration must persist the progression ledger first and the achievement state second; if the browser closes between writes, reevaluation safely retries the unlock and XP grant without duplicating XP.

## Criteria semantics
- A win is a unique solved round identified by mode + UTC date + round index, never a number of guesses.
- First-try win means exactly one accepted guess event for that round.
- Active day means at least one accepted guess in any daily mode on that UTC date.
- Daily mode completion means all three unique rounds in the same mode and UTC date are solved.
- Full day means all four daily modes each have all three rounds solved on one UTC date.
- Daily streak means the same mode is fully completed on consecutive UTC dates. Alternating different modes does not extend a streak.
- Comeback means at least ten wrong guesses followed by a correct guess in one round (11+ accepted guesses total). There is no attempt cap.
- Accuracy achievement requires at least 25 accepted guesses and at least 80% correct guess-event ratio.
- Lore count uses unique `lore:question:<id>` claims. Difficulty-specific Lore achievements are intentionally excluded until the question difficulty can be reliably recovered from the claim/catalogue source.

## Privacy of hidden achievements
Before unlock, a hidden definition contributes only to `hiddenCount`. Its ID, title, description, target, progress, and rewards are omitted from overview output.

## Initial catalogue
25 definitions across first steps, mastery, consistency, versatility, Lore, and secret categories. Collector is intentionally not populated until the collection feature exists. Cosmetic rewards are represented as future reward descriptors on select achievements; they are not active UI features.

## QA notes / known upstream constraints
- The statistics summary's legacy `currentWinStreak` and `bestWinStreak` are not used by this engine. They currently count all solved rounds without a loss boundary, so they are unsuitable for a consecutive-round achievement.
- Classic legacy data is read through `loadRecords`; Quotes, Abilities, and Loading Screens use the shared `isDailyRoundMap` guard and their current keys (`dotaguess.quotes.v3`, `dotaguess.abilities.v3`, `dotaguess.loading-screen.v4`). These payloads share the `{ [UTC date]: { rounds: [{ guesses, solved, ... }] } }` shape.
- Statistics migration synthesizes guess events from saved hero IDs. It can determine attempts and solved state, but timestamps for legacy unsolved attempts are estimates.
- Existing Lore claims do not preserve difficulty metadata. Do not infer difficulty from XP amount because legacy migration uses a single aggregate reward.

## Runtime integration
- `useAchievementSync` is mounted by Classic, Quotes, Abilities, Loading Screens, and Lore Chronicles.
- Daily modes synchronize after the statistics state is saved. Lore synchronizes after its progression state is saved.
- The sync reads the central achievement record, derives Lore question IDs from `lore:question:<id>` claims in the central progression ledger, evaluates all criteria, then writes progression before achievement state.
- If progression persistence fails, no unlock is committed. If achievement persistence fails after XP was written, the updated progression remains in component state and the next effect pass retries. Stable XP grant IDs prevent duplicates.
- Existing progress is evaluated on first mount, so achievements supported by migrated legacy statistics can unlock without requiring the player to repeat completed rounds.
- Unlock records and cosmetic reward descriptors are now persisted automatically. Player-facing unlock toasts, achievement catalogue/profile UI, and cosmetic equipping remain separate UI/inventory work and are not part of this integration block.

