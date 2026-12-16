# DotaGuess Progression Architecture

**Status:** Approved direction; implementation proceeds in independently verified blocks.  
**Scope owner:** Game logic / persistence. Visual design remains with the design direction.

## Product goal
Give every player one persistent progression identity across DotaGuess modes, starting locally without requiring an account. The architecture must later support account-backed synchronization without replacing progression rules.

## Boundaries
In scope: shared XP and derived levels; idempotent reward grants; local versioned persistence; non-destructive Hero Lore migration; future adapters for Classic, Quotes, Abilities, Loading Screens, and Hero Lore; future achievements, statistics, collections, and profile.
Out of scope for the first block: accounts/authentication/server sync; profile UI; achievements catalogue; mode UI; map/3D/assets/styles; deploy, commit, push, dependency installation.

## Architecture decisions
1. Progression is a domain module, not component-owned state. Components report verified gameplay outcomes; they do not calculate or persist XP.
2. A local Player Progression record is the current source of truth. Storage is isolated for a future remote provider.
3. XP uses an append-only reward ledger. Each reward has a stable unique ID, positive amount, source, and timestamp. Replaying an ID is a no-op. Total XP is derived from accepted entries.
4. Level is derived, never persisted independently.
5. Reward eligibility is separate from reward application. Mode adapters decide eligibility and stable IDs; core enforces idempotency and valid payloads.
6. Local idempotency is not adversarial anti-cheat; local storage can be edited with developer tools.
7. Legacy data is read-only during migration. Existing saves are retained.
8. Hero Lore is the first live adapter in the first block. Its current question-unlock behavior stays intact, but XP display/grants read and write the central progression record. This avoids a period where new Lore XP continues accumulating in an obsolete isolated balance.

## Level curve
The XP threshold for level L (L >= 1) is:
threshold(L) = 12.5 * (L - 1) * (L + 6)

Thresholds: level 1 = 0; level 2 = 100; level 3 = 225; level 4 = 375; level 5 = 550; level 10 = 1,800; level 15 = 3,675; level 20 = 6,175.
Next-level progress is derived from current and next thresholds. Levels do not grant gameplay power; future rewards are cosmetic/collection-oriented.

## Reward policy
### Daily modes
Classic, Quotes, Abilities, Loading Screens: 10 XP per solved daily round; 15 XP completion bonus when all three rounds in that mode/day are solved. Full completion gives 45 XP per mode and 180 XP across four modes. Reward IDs include mode, UTC date, and round identity; completion bonus has its own ID. Grant only on unsolved-to-solved transition.
### Hero Lore
Beginner 10 XP, Intermediate 15 XP, Expert 20 XP. One reward per stable question ID. Existing completed IDs are imported as claimed IDs.
### No XP
Wrong guesses, hints, repeated guesses, page visits, round switching, and viewing already-solved items.

## Legacy Hero Lore migration
Existing key: dotaguess.hero-lore.v1; payload: { xp: number, completed: string[] }.
On first central-record creation, import positive old XP as reward ID migration:hero-lore:v1; import completed question IDs as lore:question:<questionId> claims; preserve old key unchanged; mark migration evaluated even if key is absent; validate finite non-negative XP and string IDs. If a central record exists, never re-import.

## Future data layers
- Progression: XP ledger and derived level.
- Achievements: stable IDs, unlock timestamps, reward IDs, one-time evaluation.
- Statistics: mode counters and historical outcomes, independent of XP.
- Profile: read model combining progression, achievements, statistics, collections.
- Account provider: future identity and synchronization boundary; anonymous local profile remains valid.

## Implementation sequence
1. XP core, level math, validation, legacy Lore migration, and live Hero Lore adapter.
2. Daily mode event adapters and rewards for Classic, Quotes, Abilities, and Loading Screens.
3. Achievement evaluator and catalogue.
4. Cross-mode statistics and history.
5. Profile data API and design-direction integration contract.
6. Account/sync provider only when required.
Each block requires focused tests, full suite, typecheck, and build where relevant. Do not modify unrelated designer or map work.
