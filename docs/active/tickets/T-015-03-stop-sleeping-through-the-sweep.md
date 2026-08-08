---
id: T-015-03
story: S-015
title: stop-sleeping-through-the-sweep
type: task
status: done
priority: high
phase: done
depends_on: [T-015-01, T-014-03]
---

## Context

Fix what is slow because it is broken. **Leave alone what is slow because the work is slow.**

**You own `scripts/browser.mjs`, `scripts/check-overflow.mjs` and `scripts/check-touch.mjs`.**
Do not touch `package.json` — **T-015-02 holds it**.

**The sweep's real work is not the target.** Roughly 85ms of each measured 205–220ms load is
genuine navigate-and-probe time, and it has to be: `RecipeTable.astro:160-161` computes overflow
from live geometry, and below 34rem the table drops `min-width` entirely (`site.css:1144-1145`),
so its width is a pure function of the text in every cell. `cornbread-dressing` sits 1px past the
edge at 375px. **Do not sample, do not skip, do not cache.** Four things below are defects; the
rendering is not one of them.

### 1. The settle loop sleeps before it checks

`scripts/browser.mjs:227`. The ladder re-asserts the viewport override, sleeps 120ms, *then* reads
`clientWidth` — so the check is never reached before the first sleep. T-015-01 measured what share
of sweep time that is; it is expected to be over half.

**Reorder it: assert, read, and sleep only if the read is wrong.** The load event has already
fired at `:213-220`, so the override has usually taken by the first read.

**Do not remove the five-try ladder.** The comment at `:191-198` is correct — a dropped override
makes a page measure itself at Chrome's 980px fallback and read as a phantom overflow. Keep every
retry; stop paying for the first one up front. **Validate against a page known to need a retry**
before trusting the reorder, and say in the work artifact which page that was and how you found it.

### 2. A listener leaked per navigation

`scripts/browser.mjs:215` calls `browser.on('Page.loadEventFired', ...)` on every navigation, and
`on()` at `:178-181` only pushes onto an array — there is no `off`. After N navigations every load
event invokes all N closures. The 8s fallback timer at `:216` is never cleared either.

Add `off(method, watcher)`, remove in a `finally`, and `clearTimeout` the fallback. It is
survivable today because the callbacks resolve into settled promises — but it makes a long sweep
get slower as it runs, which looks like Chrome getting tired and is very hard to diagnose later.

### 3. The build guard admits defeat seven minutes late

`scripts/browser.mjs:112` checks whether `dist/` moved **only at the very end**, so a poisoned run
costs the full sweep before reporting that none of it was evidence. Check `moved()` every hundred
pages or so and abort early.

**Do not weaken the guard.** Its comment at `:92-101` records two S-004 tickets chasing a phantom
overflow caused by a page served mid-build without its stylesheet. The guard cannot prevent the
race, only refuse to certify the result — that is its entire value. The string *"dist/ changed
while this was reading it"* appears in 12 work artifacts across 9 tickets.

### 4. The third width nobody knew about

`check-touch.mjs:72` defaults `--width` to `375,390`; `:228` then iterates `[...widths, DESKTOP]`
with `DESKTOP = 768` hardcoded; `package.json:20` passes no `--width`. So a third full pass runs
that buys exactly one boolean per page — `seen.table?.pinned === true` at `:258`, with everything
else `continue`ing past at `:261`.

**Decide and declare, rather than delete.** Either the 768 pass earns its cost and the default
says so out loud, or it checks one thing and should be scoped to that one thing. Write the
argument down either way. **Do not quietly drop a check** — that is how coverage disappears.

Note while you are in there: `--hide-scrollbars` at `browser.mjs:128` means the 768 pass measures
a viewport no desktop user has. Record it; do not fix it here.

### 5. Two findings that are correctness, not speed

Record these in `docs/gaps/README.md`. **Do not fix them in this ticket** — they change what the
sweep reports, and a ticket that changes both cost and verdict cannot prove either.

- **`/list/` has never been checked for sideways scroll in its real state.** `check-touch` seeds a
  plan into localStorage first (`:99-102`, `:238-245`) because the page is empty without one;
  `check-overflow` has no `SEED` or `localStorage` anywhere. The largest page in the repo is swept
  empty.
- **`CHROME_BIN` must be a literal path** (`browser.mjs:24`) — `CHROME_BIN=chromium` is a valid
  spawn target but fails the `existsSync` gate and exits 2 reading like a missing install. The
  `mkdtemp` profile at `:118` is never removed.

## Acceptance Criteria

- The settle loop checks before it sleeps, **the five-try ladder is intact**, and the work artifact
  names a page that genuinely needs a retry and shows it still passing after the change.
- `Cdp` gains an `off()`, the load listener is removed in a `finally`, and the fallback timer is
  cleared. Show the listener count staying flat across a long run rather than asserting it.
- The build guard is checked periodically during the sweep, and an invalidated run aborts in
  seconds. Demonstrate it: start a sweep, write `dist/` underneath it, show the early abort and
  its exit code.
- The guard's message and its refusal to certify are unchanged. **It is not weakened.**
- The 768 pass is either justified in the source with its reason, or scoped to the one check it
  performs — with the argument in the work artifact. Nothing is silently dropped.
- **The sweep's verdicts are identical before and after.** Run both sweeps on the same build at the
  same widths, before and after the change, and diff the full output. Any difference is a bug in
  this ticket, not an improvement.
- The measured wall clock of both sweeps is pasted before and after, on a quiet tree, **exit code
  captured from the command not a pipeline**.
- The `/list/` seeding gap and the `CHROME_BIN` behaviour are recorded in `docs/gaps/README.md`
  and **not fixed here**.
- `npm run verify` passes, and `npm run verify:mobile` passes on a quiet tree.
- Only `scripts/browser.mjs`, `scripts/check-overflow.mjs`, `scripts/check-touch.mjs`,
  `docs/gaps/README.md` and `docs/active/work/T-015-03/**` are modified.
