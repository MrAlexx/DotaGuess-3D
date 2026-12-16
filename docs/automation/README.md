# DotaGuess automation contract

Version: 1.0.0

## Control plane
- GitHub is the source of truth for code, versioned project context, pull requests and CI.
- Vercel Board is the operational task queue and dependency/blocker tracker.
- ChatGPT is the orchestrator: scopes work, assigns an available executor, checks evidence and reports.
- Replit Agent is an optional cloud executor. It is eligible only after a successful response and an exact workspace HEAD match to the task base SHA.
- GitHub Actions is the required automated verification gate.

No paid services, paid API calls, local LLMs, or new infrastructure are permitted.

## Task lifecycle
`draft → ready → claimed → running → review → completed`
Alternative terminal/hold states: `blocked`, `failed`, `canceled`.

A task may be marked completed only when:
1. Its resulting commit/PR is identified by full SHA.
2. Required CI checks pass on that exact SHA.
3. Scope and exclusions are checked against the diff.
4. A reviewer other than the implementing executor has reviewed the change.
5. User approval is recorded if the task crosses an approval gate.

## Execution rules
- Never push directly to main. Work on a task branch and use a pull request.
- Never force-push, reset, clean, or overwrite uncommitted work.
- Do not install dependencies or connect new services without user approval.
- Keep secrets outside Git.
- No map/3D-map revival; the map direction is canceled. Hero-model homepage work requires an approved concept.
- Do not claim a test, build, visual inspection, sync, or deployment succeeded without tool evidence.
- If no independent executor/reviewer is available, mark the task blocked or request user review; ChatGPT cannot count as its own independent reviewer.

## Required task fields
See `task.schema.json`. Every task must define scope, exclusions, base SHA, acceptance criteria, dependencies, executor, approval gate, budget, and evidence fields.

## Current known executor limits
The Vercel Board currently exposes ChatGPT as its only registered agent actor. Replit Agent integration is available but has repeatedly returned `no_reply`; it is not considered healthy until a read-only diagnostic returns a response. Do not invent additional agents or treat tool availability as proof of executor health.

## Free-only policy
Use existing connected integrations and GitHub-hosted CI within their free allowances. Before introducing another provider or service, verify that the required functionality is genuinely available at no cost and obtain user approval for any new connection or installation.
