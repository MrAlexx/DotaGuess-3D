# DotaGuess automation contract

Version: 1.0.0

## Free control plane
- GitHub is the source of truth for code, versioned project context, pull requests, task intake, and CI.
- GitHub Issues using the `DotaGuess automation task` form are the canonical task intake and queue.
- Vercel Hobby is the deployment/preview platform: pull requests receive previews; merges to `main` update Production.
- ChatGPT is the current orchestrator. It scopes tasks, uses available connected tools, checks evidence, and reports blockers.
- Replit Agent is suspended while its daily credit limit is exhausted. Do not call it, spend credits, or require an upgrade.
- The Vercel Board is currently a secondary tracker only: it exposes ChatGPT as its sole actor, so it is not represented as a functioning multi-agent executor pool.

No paid services, paid API calls, local LLMs, or new infrastructure are permitted.

## Task lifecycle
`draft → ready → claimed → running → review → completed`
Alternative hold/terminal states: `blocked`, `failed`, `canceled`.

A task may be marked completed only when:
1. Its resulting commit/PR is identified by full SHA.
2. Required CI checks pass on that exact SHA.
3. Scope and exclusions are checked against the diff.
4. A reviewer other than the implementing executor has reviewed the change.
5. User approval is recorded if the task crosses an approval gate.

## Execution rules
- Never push directly to `main`. Work on a task branch and use a pull request.
- Never force-push, reset, clean, or overwrite uncommitted work.
- Do not install dependencies or connect new services without user approval.
- Keep secrets outside Git.
- No map/3D-map revival; the map direction is canceled. Hero-model homepage work requires an approved concept.
- Do not claim a test, build, visual inspection, sync, or deployment succeeded without tool evidence.
- If no independent executor/reviewer is available, mark the task blocked or request user review; ChatGPT cannot count as its own independent reviewer.

## Automated verification
Every pull request and push to `main` runs:
1. TypeScript typecheck.
2. Automation-contract integrity checks (`node scripts/validate-automation.mjs`).
3. Vitest unit tests.
4. Production build.

The contract check verifies required task fields, repository/SHA guards, lifecycle states, approval gates, and the free-only budget invariants. It uses Node.js built-ins and adds no project dependency.

The existing browser QA scripts target a Windows Chrome executable and are not run on GitHub-hosted Linux runners. They must not be reported as CI coverage until a portable, approved browser setup exists.

## Executor availability
The Vercel Board currently exposes ChatGPT as its only registered agent actor. Replit Agent has repeatedly returned `no_reply` and its daily credit limit is currently exhausted; it is disabled until a free, verified route becomes available. Do not invent additional agents or treat tool availability as proof of executor health.

## Free-only policy
Use existing connected integrations and GitHub-hosted CI within their free allowances. Before introducing another provider or service, verify that the required functionality is genuinely available at no cost and obtain user approval for any new connection or installation.
