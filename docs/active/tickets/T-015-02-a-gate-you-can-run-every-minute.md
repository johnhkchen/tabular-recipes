---
id: T-015-02
story: S-015
title: a-gate-you-can-run-every-minute
type: task
status: done
priority: critical
phase: done
depends_on: [T-015-01, T-014-03]
---

## Context

Give an agent a gate it can run in the middle of Implement without costing anyone fifteen minutes.

**You own `package.json`'s `scripts` block.** Do not touch `scripts/browser.mjs`,
`scripts/check-overflow.mjs` or `scripts/check-touch.mjs` — **T-015-03 holds all three**, and this
ticket must work with them exactly as they are today.

**Agents reach for the expensive gate because it is the only gate that has a name.** There is
`verify` and `verify:mobile` and nothing else, so an agent halfway through an edit runs one of
them. This ticket is mostly an act of naming.

### 1. The cheap gate

Add a script that answers *did I break what I touched* in seconds. Its parts, each already
possible today:

- **Check only the recipes this ticket changed.** `scripts/check-recipes.mjs` already takes file
  arguments, and its own header at `:12` says it writes nothing, so any number of agents may run
  it at once. Scope it off `git diff --name-only --diff-filter=d`.
- **Run only the suites the ticket's files can reach.** Take them from the ticket's own ownership
  line, not from a module graph — S-015 records why the graph cannot be trusted here.
- **Build, but not into the shared directory.** See §2.

Measure the result and put the figure in the script's comment. **If it does not come in under
about five seconds it has not solved the problem** — say what is over budget rather than shipping
a gate agents will skip.

### 2. Build somewhere nobody else is writing

This is the half that stops runs being thrown away.

`astro build` takes `--outDir`, and both browser scripts already take `--root`
(`check-overflow.mjs:41`, `check-touch.mjs:71`). `LISA_TICKET_ID` is in every ticket agent's
environment. So a per-ticket build directory needs no code change at all — only a script entry.

**Two agents already invented this by hand** (`T-011-06/review.md:248-250`,
`T-010-02/progress.md:81`) and nobody promoted it to a command. Meanwhile the shared `dist/` cost
T-010-03 four attempts, and `T-014-03/progress.md:172` records eighteen minutes of deliberate
idling waiting for a peer to finish.

Add `verify:mobile:isolated` alongside the cheap gate for the same reason. **Keep the shared-`dist`
`verify:mobile` exactly as it is** — the pre-merge run must sweep the real deployable artifact,
not a scratch copy.

### 3. Say what the cheap gate cannot see

Write this into the script comment and into the work artifact, in plain words, because a gate
whose blind spots are undocumented gets trusted for things it cannot do:

- **Cross-recipe invariants** — slug uniqueness, `pairs-with` resolution and mutualisation, dish
  and kit variants, counter inheritance. These live in `parse-recipes.mjs` rather than
  `check-recipes.mjs` deliberately; the comment at `parse-recipes.mjs:106-113` says why. They
  cannot pass mid-story on a shared branch anyway — `T-001-07/progress.md:93` records an agent
  unable to complete `npm run recipes` because three peers were writing `recipes/` at once.
- **`check-menus`** — a slug on a counter that prints on no page. It is 0.07s and it cannot read an
  isolated build (`check-menus.mjs:25` hardcodes `dist/menu` and parses no argv). **A ticket that
  owns `src/data/counters.json` keeps running it.**
- **Anything only a rendered page shows** — sideways scroll, tap-target size, the sticky column.

### 4. Do not touch the ticket text

Rewriting the 39 tickets that name `npm run verify` is **T-015-05's** job and it does it in one
place rather than 39. This ticket adds commands and nothing more.

## Acceptance Criteria

- A cheap gate exists as a named `package.json` script, and its measured wall clock on a quiet tree
  is pasted into the work artifact across **three consecutive runs**, with the exit code taken from
  the command rather than a pipeline.
- The cheap gate comes in **under five seconds**, or the work artifact names exactly which stage is
  over budget and by how much. Do not ship an over-budget gate silently.
- The cheap gate scopes its recipe check to changed files and its tests to the ticket's declared
  files, and **fails** on a deliberately broken recipe and a deliberately broken test — shown, both
  exit codes recorded.
- `verify:mobile:isolated` builds to a per-ticket directory and sweeps it, demonstrated by running
  it while a second build writes the shared `dist/`: it completes rather than aborting on the guard.
- **`npm run verify` and `npm run verify:mobile` are unchanged in behaviour.** Diff the script
  entries and show that the pre-merge path still sweeps the shared `dist/`.
- The cheap gate's blind spots are written into its comment: cross-recipe invariants, `check-menus`,
  and everything only a rendered page can show.
- No file under `scripts/` is modified. Show it — that directory belongs to T-015-03.
- No ticket file under `docs/active/tickets/` is modified.
- `npm run verify` passes, and `npm run verify:mobile` passes on a quiet tree with its exit code
  captured from the command.
- Only `package.json`, `docs/knowledge/what-the-checks-cost.md` and
  `docs/active/work/T-015-02/**` are modified.
