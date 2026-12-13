# Project instructions

## Mission
Build DotaGuess as an original, polished Dota 2 hero puzzle game. Dotadle is a functional reference for broad game-mode concepts only.

## Non-negotiable rules
- Never copy Dotadle source code, logos, exact visual design, text, backend endpoints or bundled assets. Reimplement behavior independently with a distinct brand and interface.
- Do not scrape or redistribute proprietary game voice/audio/art assets blindly. Track source and license/usage basis for every imported dataset or asset. Prefer documented public datasets and curated puzzle metadata; flag uncertain rights for review.
- Do not invent hero attributes, release dates, quotes, or ability associations. Use verified data and document sources in `docs/DATA_SOURCES.md`.
- Daily puzzles must be deterministic globally using an explicit UTC date/seed strategy. Test midnight boundaries and timezone differences.
- Separate daily, practice, archive and friend-challenge modes so practice cannot alter daily stats.
- Mobile-first, responsive, accessible (WCAG 2.2 AA target), keyboard navigable, semantic controls, visible focus, reduced-motion support.
- Avoid dependencies without concrete need. No paid services/APIs without explicit user approval.
- Keep secrets out of source control. Do not add accounts, analytics or ads unless approved.
- Never claim tests/build/visual QA pass without running them and inspecting output.

## OpenCode team
Project-local agents and skills are in `.opencode/`.
- `implementer`: execute a specific approved implementation task with tests.
- `code-reviewer`: review milestone diffs against the plan.
- `interface-reviewer`: inspect rendered desktop/mobile UI, UX states and accessibility after UI changes.
- `security-reviewer`: review external inputs, APIs, dependencies and deployment boundaries.
Use relevant project skills from `.opencode/skills/` (frontend design, UX, accessibility, testing, TDD, systematic debugging, verification). Do not delegate vague work; give agents a scoped task and acceptance criteria.

## Workflow
1. Read `docs/RESEARCH.md`, `docs/DATA_SOURCES.md`, `docs/ROADMAP.md` and `docs/IMPLEMENTATION_PLAN.md` before major implementation.
2. Plan meaningful changes; split independent work into small tasks.
3. Add tests for game rules, puzzle selection, scoring and persistence.
4. Run typecheck, tests and production build after changes.
5. For UI work, inspect rendered desktop and mobile interfaces, not just source.
6. Review completed work against requirements and report known gaps honestly.

## Architecture preferences
- TypeScript strict mode.
- Pure deterministic game logic separate from React components.
- Data-driven hero/mode definitions; no hero-specific UI branches.
- Local persistence behind a small adapter so backend migration remains possible.
- Daily puzzle generation independent of browser local timezone.
