# DotaGuess-3D — Immersive Premium Design Direction

Status: approved direction / design specification
Date: 2026-12-13
Scope: DotaGuess-3D only. The original DotaGuess folder remains untouched.

## 1. Creative direction

**Immersive Premium**: a cinematic Dota-inspired arena with the finish of a premium game companion product. The interface should feel authored, atmospheric and tactile—not like a generic dark dashboard, esports betting site, or neon cyberpunk template.

Three principles:
- **Atmosphere:** deep black, layered charcoal, restrained molten-gold light, atmospheric hero imagery and subtle texture.
- **Hierarchy:** dramatic editorial headings and strong game-state hierarchy; the guessing flow remains immediately obvious.
- **Craft:** precise spacing, fine borders, deliberate typography, consistent iconography, responsive motion and carefully composed empty states.

Visual intensity is high in the shell, hero presentation and transitions; information cells stay calm and readable.

## 2. Color system

| Token | Value | Use |
|---|---|---|
| Void | #07080B | page background |
| Obsidian | #0D0F13 | primary surfaces |
| Raised | #14171D | cards and controls |
| Elevated | #1B1F27 | hover/active surfaces |
| Line | #292D35 | fine borders and separators |
| Text | #F3F0E9 | primary text |
| Muted | #A09FA3 | supporting text |
| Dim | #686B73 | metadata |
| Ember Gold | #D6A45F | primary accent |
| Pale Gold | #F0C98D | highlight / premium CTA |
| Deep Bronze | #76502E | shadow accent |
| Match | #4E9C78 | correct feedback |
| Partial | #C99A4E | partial feedback |
| Miss | #A95658 | incorrect feedback |

Gold is an accent, not a background color. Avoid large uninterrupted gold blocks. Feedback colors must always be paired with symbols and text.

## 3. Typography

- Display: expressive, high-contrast editorial serif for selected hero/title moments; keep it restrained and legible.
- Interface: modern geometric sans (e.g. Manrope / Inter-like) for controls, tables and navigation.
- Numeric data: tabular numerals for attempts, streaks and statistics.
- Headings use compact line-height and deliberate negative tracking; metadata uses uppercase with generous tracking.
- Avoid tiny uppercase labels for essential instructions. Body copy should remain comfortably readable.

## 4. Layout and composition

Desktop target: 1440 × 900, centered content width 1280–1320px.
- Header: compact premium masthead; emblem + wordmark left, navigation centered/right, streak indicator as a small status object.
- Hero intro: large editorial title, one concise explanation, date/status strip. A restrained atmospheric background layer may sit behind it.
- Main game surface: one dominant panel with a clear title, daily completion state and three round selectors.
- Guess input: prominent, full-width search row with selected-hero thumbnail and one clear primary action.
- Clues: progressive hints presented as premium clue cards, visually distinct from guess feedback.
- Guess history: horizontally scrollable on small screens; on desktop, strong first-column hero identity and compact, consistently sized feedback cells.
- Below the game: short rules explanation, statistics, then future modes as visually rich but clearly secondary cards.
- Footer: quiet brand signature and build/version details only when useful.

Do not turn every section into a separate glowing card. Use negative space and background shifts to create hierarchy.

## 5. Main screen art direction

- Backdrop: near-black with very subtle radial illumination, faint grain/stone texture and soft vignette. Texture must never reduce text contrast.
- Hero atmosphere: use original Dota hero artwork/model renders only where the asset quality and usage rights are acceptable. Do not fill the page with random low-quality GLBs.
- Decorative geometry: thin rune-like circles, fine orbital lines, engraved separators and small gold markers. Keep them low contrast.
- Lighting: warm rim-light accents, localized glow behind key elements, no excessive bloom.
- Motion: slow ambient drift only for decorative layers; quick, crisp state transitions for controls; no perpetual distracting movement.

## 6. Component language

### Header
A slim translucent obsidian bar with a fine lower border. Wordmark is custom and typographic; emblem should feel like a carved metal insignia, not a generic rounded app icon.

### Daily hero heading
Oversized title with a restrained gold word/underline. Date and daily status live in a compact metadata rail. Avoid giant empty vertical gaps.

### Game panel
Layered charcoal surface, subtle top-edge light, fine border and a small inner highlight. Use a stronger visual frame around the current round, not around every child.

### Round selector
Three premium segmented tiles with distinct states: locked (quiet), active (gold edge + soft light), solved (green status + check). Keep state legible without relying on color alone.

### Search and submit
Large tactile search field with clear focus state, accessible contrast and an obvious selected-hero preview. Suggestions use hero portraits, names and role/type metadata. Submit action is warm gold with restrained depth.

### Clue cards
Small set of rich but disciplined cards: icon, label, revealed value. Reveal animation should feel like a card being illuminated, not a bouncing notification.

### Guess table
Dark, low-noise table with clear column rhythm. Feedback cells use semantic symbols and restrained colored surfaces. Hero portrait/name column remains visually anchored. Mobile uses intentional horizontal scrolling, never squeezed unreadable text.

### Victory modal
A cinematic, full-screen dimmer with a premium hero reveal. 3D model is the centerpiece when a high-quality model is available; otherwise use a high-resolution official-style portrait fallback. Gold progress rail, attempt count and one dominant next-step action. Modal must remain usable on 390px screens.

### Statistics and future modes
Stats use large numeric typography and quiet labels, not dashboard widgets. Future mode cards can use distinct artwork and small status labels, but must not compete with Classic.

## 7. Motion and interaction

- Timing: 140–220ms for hover/focus/selection; 240–420ms for modal and reveal transitions.
- Easing: smooth ease-out; avoid elastic/bouncy motion.
- Hover: slight lift (1–2px), border illumination and subtle image contrast shift.
- Focus: visible warm-gold outline with sufficient offset.
- Loading: quiet shimmer/spinner with a meaningful status label.
- Respect prefers-reduced-motion; all essential information must remain available without animation.

## 8. Mobile direction

At 390px width:
- Header becomes compact; keep brand, one or two key nav actions and streak accessible.
- Hero heading scales fluidly without clipping.
- Round tiles remain three across with concise labels.
- Search and submit stack vertically.
- Clue cards become a readable vertical stack or compact two-column layout depending on content.
- Guess table scrolls horizontally with a visible scroll affordance.
- Victory modal fits within viewport height and scrolls internally if required.
- Touch targets should be approximately 44px or larger.

## 9. Quality bar / acceptance criteria

- No generic neon gradients, excessive glow, random glassmorphism or noisy particle backgrounds.
- No loss of existing game logic, keyboard navigation, Ukrainian labels, progress states or 3D victory interaction.
- All text and clue feedback remain readable at desktop and mobile sizes.
- Check 1440px desktop, 1024px tablet and 390px mobile.
- Verify no horizontal page overflow, no console errors, no broken hero images and no layout shift while the 3D model loads.
- Run typecheck, unit tests, production build and browser QA after implementation.
- Inspect actual screenshots before calling the redesign complete.

## 10. Implementation sequence

1. Establish design tokens and reset the legacy CSS cascade into a coherent component layer.
2. Redesign global shell, masthead, page background and daily hero heading.
3. Redesign Classic game panel, round selector, search, clues and guess history.
4. Redesign victory modal and 3D stage without changing game logic.
5. Redesign statistics, rules and mode cards.
6. Refine responsive states, accessibility, reduced motion and loading/fallback states.
7. Run automated checks and visually inspect desktop/mobile screenshots.

## 11. Asset rule

Do not replace the current hero models with low-quality generic assets to make the page look fuller. Prefer verified Dota 2 local assets once available; until then, use the best existing model only when it passes visual inspection, otherwise use the existing hero portrait fallback.
