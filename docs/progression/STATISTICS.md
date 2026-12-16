# DotaGuess player statistics

## Purpose
A shared, local-first statistics ledger for the daily modes. This module provides data and read models only; profile/statistics presentation remains a separate design task.

## Covered modes
- Classic
- Quotes
- Abilities
- Hero Art / Loading Screens

Hero Lore question-level statistics can be added as a separate event type later; it is intentionally not coerced into the three-round daily model.

## Recorded event
Each accepted guess creates one immutable event:
- stable ID: `<mode>:<UTC-date>:<round-index>:<guess-index>`
- mode, UTC date, round index, guess index
- whether that guess solved the round
- event timestamp

The ledger is idempotent by event ID. A wrong guess is an attempt, not a lost game: rounds have no attempt limit, so it must not break a win streak.

## Read model
`getStatsSummary(state)` exposes:
- games played (unique rounds with at least one guess)
- rounds solved
- total guesses, correct guesses, and accuracy
- current and best solved-round streak
- daily mode completions (all three rounds solved in one mode/day)
- fully completed days (all four daily modes completed)
- per-mode breakdown
- latest 50 round-history entries

Accuracy is correct guesses divided by all accepted guesses. Unfinished rounds are included in games played and history but not rounds solved.

## Existing-save migration
When `dotaguess.statistics.v1` does not exist, `loadStats` imports historical Classic, Quotes, Abilities, and Loading Screens guesses from their existing local saves. The original mode save keys are read-only migration sources and are not deleted or rewritten by the statistics importer. Imported events have deterministic IDs, so the migration runs only once after the central statistics key is saved.

## Persistence
- Key: `dotaguess.statistics.v1`
- Versioned through the existing persistence layer.
- Local-first; API can later be backed by a server/account provider without changing the summary contract.
