# DotaGuess-3D

**DotaGuess** is a Ukrainian-first Dota 2 hero quiz portal with a cinematic, Dota-inspired interface.

## Game modes
- **Classic** — daily hero guessing with attribute clues.
- **Quotes** — identify a hero from voice lines.
- **Abilities** — identify heroes from their abilities, with an optional grayscale presentation.
- **Loading Screens** — identify a hero from a cropped loading screen; reveal the full artwork after a correct answer.
- **Chronicles** — Dota lore quiz with difficulty selection, four answer choices, question artwork, XP and an archive.
- **Model Gallery** — browse available 3D hero models.

The Chronicles bank combines 27 original questions and 107 reviewed additions (134 total), with 107 corresponding local question images.

## Product status and direction

- The 3D-map concept has been discontinued; do not integrate or rebuild map assets.
- The homepage is being replanned around interactive Dota 2 hero models. It is not a map, and implementation must wait for the user's approval of the concept.
- Profile and Achievements / Hall of Fame exist only as initial implementations and are not finished or approved as final.
- Current priorities and verified status are maintained in `docs/ROADMAP.md` and `docs/STATUS.md`.

## Tech stack
- React 19 + TypeScript
- Vite 8
- Three.js
- Vitest + jsdom
- Playwright-based browser QA scripts

## Local development
Requirements: Node.js 20.19+ or 22.12+.
Install dependencies with npm ci, then start the dev server with npm run dev. Vite prints the local development URL in the terminal.

## Quality checks
- npm run typecheck
- npm test
- npm run build
- npm run qa

GitHub Actions runs type checking, unit tests and a production build for pushes and pull requests targeting main.

## Repository layout
- src/ — application code, modes, data and tests
- public/assets/ — runtime images, icons, models and media
- scripts/ — QA and asset preparation utilities
- tools/ — local helper scripts
- docs/ — product, design, implementation and source notes
- .agents/ — project coding-agent guidance
- .opencode/ — OpenCode project configuration
- .github/workflows/ — CI automation

Generated output (dist/), dependencies (node_modules/), local artifacts, environment files and Python caches are not required in the deployed application.

## Deployment
The production build is a static Vite application. The intended hosting target is Vercel, connected to this GitHub repository. Vercel should build with npm run build and publish dist.

## Data, assets and attribution
Review docs/DATA_SOURCES.md, THIRD_PARTY_LICENSES/ and THIRD_PARTY_NOTICES/ before redistributing third-party material. Dota 2 is a Valve property; this is an independent fan project and is not affiliated with or endorsed by Valve.
