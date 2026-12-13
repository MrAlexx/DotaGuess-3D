# Dotadle reference analysis

Research date: 2026-12-13
Reference: https://dotadle.net/

## Verified landing page
- Daily Dota 2 hero guessing game.
- Four entry modes: Classic, Quote, Ability, Loading Screen.
- Landing descriptions: Classic gives clues on each try; Quote uses in-game quotes; Ability uses an ability icon; Loading Screen uses a cropped loading screen.

## Classic mode — exact property columns found in the public client bundle
The Classic property set is:
1. Hero (the guess itself)
2. Release year
3. Gender — Male, Female, Other
4. Species — a hero may have multiple species
5. Attribute — Agility, Intelligence, Strength, Universal
6. Range Type — Melee, Ranged, Both
7. Complexity — Easy, Medium, Hard
8. Position(s) — Carry, Mid, Offlane, Hard Support, Support

The client help text describes positions as roles with pick rate above 20% during the previous six months across all ranks. Release year means the year the hero was released to play. The reference's Classic mode also contains optional clue types: a random in-game quote, an ability icon, and a cropped loading screen.

## Other modes
- Quote: guess the hero who says a line during a game. The client help says the quote can be listened to after a correct guess.
- Ability: guess the hero that owns the displayed spell/ability icon.
- Loading Screen: guess the hero shown in a loading-screen image. The image can be cropped from artwork containing multiple heroes; the full image is revealed after a correct guess.

## Other public client features discovered
- Header/navigation includes Stats, current streak, Settings, Challenger zone, How to play, and Patch notes.
- Statistics include games won, average guesses, one-shots, current streak, maximum streak, and guesses-per-game distribution.
- Settings include haptic/vibration and daily notifications/time formatting. We should implement only the settings that make sense for our product; no ads or push notifications without approval.
- The client has a Challenger mode and a bonus question in some modes.
- End-of-game share text reports the daily puzzle number, mode and number of attempts.
- Local browser storage is used for some user preferences/progress.

## Daily puzzle behavior
- Creator's launch post states the same daily answer is shared globally and resets every day at midnight.
- Public guides describe one daily puzzle per mode and no account requirement.

## Sources
- Live landing page: https://dotadle.net/
- Public client bundle inspected for labels/help text: https://dotadle.net/js/index.39effa75a5248c5b42f0.1793903855950.js
- Creator's launch post (Pimeko, r/DotA2, 2023-12-22): https://www.reddit.com/r/DotA2/comments/18ol15e/i_made_dotadlenet_daily_guess_heroes_with_clues/
- Independent current mode/rule summary: https://allthedles.com/games/dotadle/

## Unknowns to verify with visual/browser testing
- Exact partial-match semantics for each Classic property, including multi-value positions/species.
- Exact autocomplete behavior, attempt limits, hint cadence and end states.
- Daily selection algorithm and whether each mode uses an independent answer.
- Exact reveal schedule for image/ability clues and the Challenger/bonus question rules.
- Asset rights/source for voice, ability icons and loading-screen artwork.

## Implementation boundary
Use the reference to understand the broad game loop and feature set. Do not reproduce proprietary source, exact page layout, logo, wording, backend endpoints, or downloaded bundled assets. Create an original visual system and independent implementation.