---
id: T-015-04
story: S-015
title: check-it-where-it-can-act
type: task
status: blocked
priority: high
phase: review
depends_on: [T-015-02, T-015-03]
---

## Context

Move the expensive sweep to the one place that can afford it and can act on the answer.

**You own `.github/workflows/**` and `wrangler.jsonc`.** Do not touch `package.json` (T-015-02) or
anything under `scripts/` (T-015-03). Use the commands those tickets left you, unchanged.

**The sweep has never run before anything shipped.** `ci.yml` runs `npm run verify` on pull
requests. Cloudflare runs the same `npm run verify` before it deploys. Nothing anywhere runs
`verify:mobile`. Fifteen minutes of layout checking happens exclusively on agents' laptops, on
half-finished trees, and never once on the artifact that goes live.

### 1. Put the sweep in CI

Add `verify:mobile` to `.github/workflows/ci.yml` after the existing verify step.

**The second saving is larger than the first and less obvious.** A CI runner has nothing else
writing `dist/`, so the `watchBuild` guard never trips and no run is discarded as non-evidence.
Locally that guard cost T-010-03 four attempts; the phrase *"dist/ changed while this was reading
it"* appears in 12 work artifacts across 9 tickets.

Two things to settle rather than assume:

- **Chrome on the runner.** `scripts/browser.mjs:24` requires `CHROME_BIN` to be a literal path —
  a bare `chromium` is a valid spawn target but fails the `existsSync` gate and exits 2 reading
  like a missing install. T-015-03 recorded this. Set an explicit path and **prove the sweep runs
  green in CI**, do not assume the runner's default is found.
- **Wall clock.** Fifteen minutes of runner time per pull request is real. Report the CI duration
  and say whether it needs to move off the PR path onto post-merge. Either answer is fine; an
  unstated one is not.

### 2. Build once, promote once — and add no branches

**Staging here is an environment, not a branch.** There is no `staging` branch, no release branch,
no versioned branch. Trunk stays trunk. Short-lived pull requests are what already happens.

Today Cloudflare rebuilds on push to `main`, so **the artifact CI verified is discarded and a
fresh, unverified one ships.** That is the part that is off-doctrine, and it is what a promotion
step fixes.

`wrangler versions upload` uploads a version and returns a preview URL **without moving traffic**.
`wrangler versions deploy` promotes that same already-uploaded version to the live route. Nothing
rebuilds between them. That is build-once-promote-many, which is what trunk-based continuous
delivery asks for.

**The gate is on the promotion, not on the merge.** Merges keep flowing into trunk — a queue in
front of `main` is exactly what trunk-based development exists to prevent. A red gate means fix
forward, or promote the previous version back. It never means a blocked trunk.

Verify before building on it: **confirm that version preview URLs serve static assets** on a
Workers project configured with an `assets` directory. If they do not, say so and stop — the rest
of this section rests on it and a workaround invented under time pressure is worse than a recorded
finding.

### 3. This needs the operator, and the ticket must say where

Moving the build from Cloudflare's Git integration into this repo's CI requires things an agent
cannot do: a `CLOUDFLARE_API_TOKEN` repository secret, an account ID, and disconnecting the
existing Git integration so two systems are not both deploying.

**Do the part you can, then block cleanly.** Write the workflow, prove it as far as credentials
allow, and use `review-disposition.json` with `remedy_owner: "operator"`, a one-sentence `ask`,
the exact steps, and a read-only `check` that verifies the remedy without performing it.
**Do not leave a half-wired deploy path that could publish.** If the promotion cannot be completed,
the existing push-to-`main` behaviour must remain exactly as it is.

### 4. What stays local

The cheap gate from T-015-02 is unaffected — agents keep it. What comes off their machines is
`verify:mobile`, and only because it now runs somewhere that can stop a deploy.

Record in `docs/gaps/README.md`, do not build: **sweeping the deployed preview URL rather than a
local `dist/`.** The browser scripts serve a local directory and take `--root`, not a base URL, so
this needs a script change that belongs to a later story. Checking the real deployed artifact is
strictly better than checking a local copy of it; say so and leave it.

## Acceptance Criteria

- `.github/workflows/ci.yml` runs `verify:mobile`, and a real run on GitHub is **green with its run
  URL and duration pasted into the work artifact**. Not a local simulation.
- `CHROME_BIN` is set to a literal path that exists on the runner, and the work artifact shows the
  sweep finding the browser rather than assuming it.
- The CI wall clock is reported, with a stated decision about whether the sweep belongs on the pull
  request path or post-merge, and the reason.
- Whether version preview URLs serve static assets is **established and stated**, with the command
  or documentation that settled it. If they do not, the promotion design stops there and says so.
- If the promotion path is wired: it uploads a version, gates on the sweep, and promotes **that
  same version** — no rebuild between upload and promote. Show the version ID is identical at both
  ends.
- **The gate is on promotion, not on merge.** The work artifact states plainly that a red gate never
  blocks trunk, and names the rollback command.
- **No branch is created for staging.** No `staging`, no release branch, no version branch.
- If credentials block completion, `review-disposition.json` carries `remedy_owner: "operator"`, a
  one-sentence `ask`, exact `steps`, and a read-only `check` — and **push-to-`main` behaviour is
  left exactly as it was**.
- Sweeping the deployed preview URL is recorded in `docs/gaps/README.md` and not built.
- `npm run verify` passes.
- Only `.github/workflows/**`, `wrangler.jsonc`, `docs/gaps/README.md` and
  `docs/active/work/T-015-04/**` are modified.
