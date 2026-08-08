# T-015-03 — Plan

Ordered steps, each with what proves it. Every acceptance criterion is claimed by exactly one step
below; §9 is the map.

## Testing strategy, stated once

**There is no unit test for any of this, and there cannot be one inside this ticket's ownership.**
`vitest` runs over `src/**`; all 21 test files are library and data tests and none imports anything
under `scripts/`. A test for `Cdp.off` or `go` would be a new file under `src/`, which this ticket
is not allowed to add (`scripts/*.mjs`, `docs/gaps/README.md`, `docs/active/work/T-015-03/**`).

So verification is by **demonstration against the shipped scripts**, run as their own commands with
the exit code read from the command:

| what | how it is shown |
| --- | --- |
| the reorder is safe | a page that genuinely needs a retry, before and after |
| the reorder is faster | both sweeps, whole, before and after, same build |
| the reorder changed nothing | `diff` of full sweep output, before against after |
| the listener leak is gone | a long run printing its own `Page.loadEventFired` count |
| the guard aborts early | a sweep with `dist/` written underneath it, exit code captured |
| nothing else broke | `npm run verify`, then `npm run verify:mobile` on a quiet tree |

Every command writes its output to a file, then `$?` is read on the next line. No pipelines — that
is how T-010-03 certified an aborted sweep as green.

## Step 0 — freeze a build and take the baseline (before any edit)

1. `cp -R dist "$S/dist-frozen"` — the before and after sweeps must read **one** build. Other agents
   share this branch and this `dist/`; a live `dist/` invites the very guard failure this ticket is
   also demonstrating.
2. `cp scripts/{browser,check-overflow,check-touch}.mjs "$S/before/scripts/"` — the pre-change code,
   so later steps can re-run "before" behaviour without a revert.
3. Run, sequentially, each as its own command against `--root "$S/dist-frozen"`:
   - `check-overflow.mjs --width 375,390,768`
   - `check-touch.mjs` (no `--width`, exactly as `package.json:20` invokes it)
4. Record for each: full stdout+stderr, wall clock, exit code, and the one-minute load average
   before and after. **A hung run is re-run, not salvaged** — §7 of `what-the-checks-cost.md` says
   two thirds of attempts hang, and a partial sweep is not a baseline.

## Step 1 — `browser.mjs`: the settle loop, the listener, the timer

One commit, because the three touch one file and one of them is meaningless without the others.

1. `Cdp.off(method, watcher)` — splice; drop the key when empty; silent on an unknown watcher.
2. `Cdp.listeners(method)` — count, for the demonstration in step 5.
3. Dispatch at `:166` iterates a copy of the watcher list.
4. `navigate` names its watcher and its timer and releases both in a `finally`.
5. `go` reorders to assert → read → sleep-if-wrong, five rungs intact.
6. `open()` returns `off` and `listeners` alongside `on`.
7. The comment at `:191-198` gains the sentence that the check now runs first; nothing is removed.

Verified by: `node scripts/check-overflow.mjs --width 375,390,768 / /list/ /miso-ramen/` — 9 page
views, exit 0, output identical to the same command before the change.

Commit: `lisa commit-ticket --ticket-id T-015-03 --include scripts/browser.mjs`.

## Step 2 — the build guard, in both checkers

1. `notEvidence()` beside `watchBuild(root)` in each file, holding today's string character for
   character.
2. The sweep loop labelled; a `poisoned` flag; the check on the existing `checked % 100 === 0` line.
3. After teardown: `if (poisoned || build.moved()) { notEvidence(); process.exit(2); }`.
4. `--shots` manifest skipped on a poisoned run (`check-overflow` only).

Verified by step 6's demonstration and by the after-sweeps exiting 0 on a still build.

Commit: both checkers together — one behaviour, two files.

## Step 3 — the third width

In `check-touch.mjs` only:

1. `--width` defaults to `375,390,768`.
2. `SNUG = 704` named; `DESKTOP` stops being appended to the loop; `width === DESKTOP` becomes
   `!narrow`.
3. A stderr note when no width above `snug` is given, so claim 4 cannot vanish quietly.
4. Header usage block and the claim-4 paragraph rewritten to say what runs, what it costs and what
   it buys.

Verified by: `node scripts/check-touch.mjs / /list/` printing `375px, 390px, 768px` and 6 page
views, matching the same command before the change; and `--width 375 /` printing the note.

Commit: `--include scripts/check-touch.mjs`.

## Step 4 — the recordings

`docs/gaps/README.md`: the `/list/` seeding gap, `CHROME_BIN`'s literal-path requirement with the
unremoved `mkdtemp` profile, and the `--hide-scrollbars` note. Three findings, no fixes, each with
its line reference and this ticket as the source.

Commit: `--include docs/gaps/README.md`.

## Step 5 — the evidence runs

Each writes a file under the work directory and is quoted in `review.md`.

**5a. A page that genuinely needs a retry.** The corpus has none — 2,133 of 2,133 loads settled on
their first try. The only path that returns from `navigate` with a navigation still in flight is the
8 s fallback at `browser.mjs:216`, so the fixture is a page whose load event does not arrive: a
one-page root served by the checkers' own server, whose document requests a subresource the server
never finishes. Procedure: run the fixture through the **pre-change** script and confirm it takes
more than one rung (or fails), then through the **post-change** script and confirm it still returns
true and the page still passes. If the fixture cannot be made to need a second rung, that is
reported as a negative result, not hidden.

**5b. The listener count, flat.** A short script importing the shipped `browser.mjs`, sweeping
several hundred loads and printing `page.listeners('Page.loadEventFired')` every 50. Expected: 0
between navigations, for the whole run. The same script against the pre-change copy (with the same
one-line accessor added to it in scratch, and said so) is expected to print 1, 2, 3, … — the leak,
shown rather than argued.

**5c. The guard aborts early.** Start `check-overflow` against a **copy** of the build, `touch` a
file inside that copy while it runs, and record: the message, the exit code from the command, and
the wall clock from start to abort. Expected: the same sentence the end-of-run guard prints, exit 2,
seconds rather than minutes.

**5d. The after-sweeps.** Exactly step 0's two commands, same frozen build, same widths, same
sequence. Record wall clock, exit code, load averages.

**5e. `diff` before against after**, on full output of both sweeps. **Any difference is a bug in
this ticket** — including the page-view counts and the order of lines.

**5f. The cost of asking.** Time `moved()` on the frozen root, so the periodic check's price is a
measured number rather than an assumption.

## Step 6 — the gates

1. `npm run verify` — its own command, exit code read from it.
2. `npm run verify:mobile` — on a quiet tree, nothing else building. This rebuilds `dist/` and
   sweeps it, so it is run **after** every before/after comparison is captured.

Both are recorded with wall clock and exit code. A hang in `verify:mobile` is re-run and reported as
what it is: the out-of-scope defect in §7 of `what-the-checks-cost.md`, not a result of this change.

## Step 7 — Review

`review.md` and `review-disposition.json`, then `lisa check-disposition T-015-03`.

## Risks, and what is done about each

| risk | answer |
| --- | --- |
| **A sweep hangs** (two attempts in three, historically) | Re-run and say so. Never quote a partial run as a measurement |
| **Another agent rebuilds `dist/`** mid-comparison | Before/after sweeps read a frozen copy under `--root`; the live `dist/` is used only for the final `verify:mobile` |
| **The machine is not quiet** — load average moved between 2.6 and 10.2 during the baseline | Load recorded before and after every timed command, as T-015-01 did. The before/after ratio is the claim; the seconds are context |
| **The retry fixture proves nothing** | Reported as a negative result with what was tried |
| **The reorder changes a verdict** | That is the bug this ticket must not ship; 5e is the gate and a diff means stop |

## Map from acceptance criteria to steps

| criterion | step |
| --- | --- |
| settle loop checks before it sleeps; ladder intact | 1 |
| a page that genuinely needs a retry, still passing | 5a |
| `off()`, removal in a `finally`, timer cleared | 1 |
| listener count flat across a long run | 5b |
| guard checked periodically; invalidated run aborts in seconds, with its exit code | 2, 5c |
| guard's message and refusal unchanged | 2 (string copied), 5c (shown) |
| 768 justified in source or scoped, argument written down | 3, `design.md` §4 |
| verdicts identical before and after, full-output diff | 5e |
| wall clock before and after, exit code from the command | 0, 5d |
| `/list/` seeding and `CHROME_BIN` recorded, not fixed | 4 |
| `npm run verify` and `npm run verify:mobile` pass | 6 |
| only the five paths modified | `git status` in `review.md` |
