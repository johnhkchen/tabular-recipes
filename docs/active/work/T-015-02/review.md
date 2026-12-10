# T-015-02 — Review

**Three commands now have names, and the expensive one is no longer the only one.** `verify:quick`
answers *did I break what I touched* in **2.9 seconds**; `verify:mobile:isolated` runs the thirteen-
minute sweep against a build nobody else can move; `build:isolated` is the piece both of them share,
and the piece four agents had already written by hand without being able to reuse each other's work.

`npm run verify` and `npm run verify:mobile` are **byte-identical** to what they were.

One acceptance criterion is not met — `npm run verify:mobile` has not completed once today — and
§6 says why, with the count.

---

## 1. What changed

Two commits, and between them they touch exactly two files:

```
5ffe8d2  Name a gate you can run every minute, and a sweep that builds where nobody else is writing
         package.json                             8 +, 1 -
706f6d4  Write down what the cheap gate costs and what it cannot see
         docs/knowledge/what-the-checks-cost.md  116 +
         package.json                              1 +, 1 -
```

`git show --name-only` over both lists `package.json` and `docs/knowledge/what-the-checks-cost.md`
and nothing else. **No file under `scripts/` was modified** — `git log -- scripts/` shows only
T-015-03's commits there. **No ticket file was modified.** Rewriting the 72 lines that name
`npm run verify` is T-015-05's job and this ticket left them alone.

### `package.json` — four new commands and four comments

| key | what it is |
| --- | --- |
| `build:isolated` | `astro build --outDir node_modules/.cache/tabular-recipes/dist-${LISA_TICKET_ID:-local}` |
| `verify:quick` | changed-recipe check → `build:isolated` → `vitest run [suites]` |
| `verify:mobile:isolated` | `npm run recipes` → `build:isolated` → both sweeps with `--root <iso>` |
| `//build:isolated`, `//verify:quick`, `//verify:quick — what it cannot see`, `//verify:mobile:isolated` | the comments JSON cannot otherwise hold |

Three mechanics were tested before anything was written, and each one shapes the result:

1. **npm appends `--` arguments to the very end of the whole script string.** So `vitest run` has to
   be the last stage of `verify:quick`, and anything appended after it would silently steal the
   suite names.
2. **npm runs scripts under `sh`**, where `$(git diff …)` word-splits correctly. It does **not**
   split under `zsh` — the same expression pasted into an interactive shell hands vitest one filter
   containing a space and gets `No test files found, exiting with code 1`. Reproduced three times.
   Loud, not silent, but it means the gate must be exercised through `npm run`.
3. **`//`-prefixed keys are accepted, never run, and printed by bare `npm run`.** That is why the
   blind spots live there: they appear in the output of the one command an agent uses to find out
   what gates exist.

### The isolated directory

`node_modules/.cache/tabular-recipes/dist-$LISA_TICKET_ID`, chosen because `.gitignore:1` already
covers it — this ticket may not add a `.gitignore` line — because it is a short relative path that
reads plainly in three flags, and because `npm ci` clears it, which is the right lifetime for
scratch output. A sibling `dist-T-015-02/` at the repo root would have shown up untracked in every
peer's `git status`.

No script changed to make this work. `astro build` already took `--outDir`, both sweeps already
took `--root` (`check-overflow.mjs:41`, `check-touch.mjs:85`), and `browser.mjs`'s `watchBuild`
already watched **the root it was handed** (`check-overflow.mjs:108`, `check-touch.mjs:243`).

## 2. Test coverage

**There are no unit tests, and that is a decision rather than a gap.** The deliverable is four
strings in a JSON file; a test asserting the text of a `package.json` script would restate the diff
and catch nothing. What can go wrong is behavioural, and each failure mode was demonstrated:

| failure mode | demonstration | result |
| --- | --- | --- |
| does not fail on a broken recipe (tracked) | `>> servings` deleted from `avgolemono.cook` | **exit 1**, `1 of 1 file(s) would not draw a table` |
| does not fail on a broken recipe (**untracked**) | a new `.cook` with no metadata | **exit 1** — and `git diff` alone saw **0** files |
| does not fail on a broken test | failing assertion in `layout.test.ts`, suite named | **exit 1** |
| unscoped default is not safe | same break, no suite named | **exit 1**, 21 of 22 files passed |
| too slow to use mid-edit | three consecutive runs | **2.92 / 2.99 / 3.27s**, all exit 0 |
| the isolated build is not isolated | `dist/` rebuilt twice mid-sweep | **exit 0**, twice |
| the old gates changed | key-by-key byte comparison vs `git show HEAD:package.json` | all eight **IDENTICAL** |
| something outside the ticket moved | `git show --name-only` over both commits | two files |

Every deliberate break was made in a `git clone --local` with `node_modules` symlinked and the
edited `package.json` copied in, so the shared branch was never held broken — a broken `.cook` file
in the real `recipes/` breaks every peer's `npm run recipes` for as long as it exists, and between
two and four peers were building throughout. The clone is deleted.

**The control case was run too**: with nothing broken, the same command exits 0. A gate that fails
is only interesting if it also passes.

## 3. The numbers

Measured on 8 August 2026 at `9065ecf`, each timed as its own command with the exit code read from
the command and never from a pipeline, one-minute load recorded either side.

| | wall | exit |
| --- | ---: | ---: |
| `verify:quick`, two suites named — run 1 | **3.27s** | 0 |
| run 2 | **2.99s** | 0 |
| run 3 | **2.92s** | 0 |
| `verify:quick`, no suites named | 7.17 / 9.68 / 9.24s | 0 |
| `npm run verify` | 14.23s | 0 |
| `verify:mobile:isolated` | 189.01s and 204.03s | 0 |

**Under the five-second budget with 1.7–2.1 seconds to spare, at a one-minute load average of 7.2 –
7.6** — where `what-the-checks-cost.md` §2 took its figures at 1.17 – 4.69. A quieter machine gets
better numbers than these, not worse. No stage is over budget, so the ticket's "name what is over"
clause does not apply.

Stage by stage: the two git calls plus the skip are **0.06s**, `build:isolated` is **2.65s**, two
named suites are **1.76s**, all of them are **7.16s**. The parts do not add to the whole — 4.47s of
stages against a 2.92–3.27s pipeline — because the stages were timed later at a higher load, and
they are **not adjusted to make them add up**. Quote the pipeline figure; read the stage table for
shape. The shape is that the build is the floor and **naming your suites is the whole saving.**

## 4. Two things in the record that are warnings, not reassurances

Both are in `docs/knowledge/what-the-checks-cost.md` §11 and in the `//` comments, and neither
should be softened:

**Name the wrong suite and the gate is green on a broken tree.** With a real failing test in
`layout.test.ts`, `verify:quick -- src/styles/breakpoints.test.ts` **exits 0**. That is what a
declared scope means. The alternative was tested and is worse: `what-the-checks-cost.md` §8
reproduced `vitest --changed` exiting **0** on a genuinely broken tree, because 685 `.cook` files
are outside the module graph. A scope that can be wrong beats a graph that is silently wrong — and
it is why `npm run verify` still gates the merge and why the default with no argument is every
test, not none.

**`git diff` prints nothing for a brand-new recipe.** Measured: `git diff sees: 0 | ls-files
--others sees: 1`. A gate scoped off `git diff` alone — the command the ticket names — would exit 0
on the file most likely to be broken, which in S-016 is the ordinary case. That is why the scoping
is two git commands and not one.

## 5. What the gate cannot see

Four things, in `//verify:quick — what it cannot see`, which bare `npm run` prints:

1. **Cross-recipe invariants** — slug uniqueness, `pairs-with` resolution and mutualisation, dish
   and kit variants, counter inheritance. They live in `parse-recipes.mjs` on purpose
   (`:106-113` says why), and the cheap gate does not run it.
2. **Whether a `.cook` edit changed what the site renders.** `check-recipes` reads your edit off
   disk; `astro` and `vitest` read `src/generated/recipes.json` and do not see it until
   `npm run recipes`. This is new — see §7, deviation 1.
3. **`check-menus`** — 0.04s, and `check-menus.mjs:25` hardcodes `dist/menu` and parses no argv, so
   it cannot read an isolated build at all. **A ticket that owns `src/data/counters.json` keeps
   running `npm run verify`.**
4. **Anything only a rendered page shows** — sideways scroll, 44px tap targets, the sticky column.

## 6. The criterion that is not met

> *"`npm run verify` passes, and `npm run verify:mobile` passes on a quiet tree with its exit code
> captured from the command."*

`npm run verify` passes: **exit 0, 14.23s.**

**`npm run verify:mobile` has not completed once today.** Every attempt ends the same way:

```
dist/ changed while this was reading it — a build running alongside, most likely.
Nothing above is evidence either way. Re-run against a build standing still.
```

| | attempts | completions |
| --- | --: | --: |
| `verify:mobile:isolated` | 3 | **3** |
| `verify:mobile` | 6 | **0** |

Aborts at 126.10s, 31.21s, 11.96s, 10.96s, 9.63s and 8.90s — **getting faster**, because
T-015-03's `3956ace` now asks the build-moved guard every hundred pages instead of only at the end.
One attempt waited a full ten minutes for no peer sweep to be running before it started, and still
died in 9.63 seconds: a peer rebuilt `dist/` within moments of it beginning.

**Nothing here is a fault in the sweep, in this ticket's commands, or in the site.** The guard is
correct — a build that moves under a sweep makes the result meaningless in either direction. What
the run needs is a `dist/` nobody writes for three minutes, on a branch where four agents are
building every few tens of seconds. **That is the exact condition this ticket exists to stop anyone
needing**, and the isolated gate completed three times under deliberately worse conditions, twice
with `dist/` rewritten underneath it on purpose.

The honest reading: the criterion is satisfiable only when the board is idle. It is a real check and
it should be run — before the merge, which is what `verify:mobile` is for — but it cannot be run
mid-story, which is the finding rather than an excuse.

**One thing this attempt owns rather than blames.** At 15:02:25 a peer check reported two processes
sweeping the shared `dist/`, and `npm run verify` was run anyway in the same command, rebuilding
`dist/` at 15:02:40. That may have aborted a peer's sweep. The check should have gated the run
rather than printed alongside it.

## 7. Deviations

1. **The operator revised `package.json` mid-Implement and committed both units directly.** The
   substantive change: **`build:isolated` no longer runs `npm run recipes`**, so `verify:quick` has
   no shared write left at all — `design.md` had listed `src/generated/recipes.json` as an
   unavoidable one. The cost is blind spot (2) above. Verified rather than assumed: on a tree with
   no `src/generated/`, `build:isolated` **exits 1** with `[UNRESOLVED_IMPORT]` — a loud failure,
   not a stale build. Because those commits exist, there was nothing left for `lisa commit-ticket`;
   no ordinary-index git command was run on ticket work by this attempt.
2. **T-015-03 landed `4c86890` and `3956ace` during this ticket's Implement**, so a sweep now costs
   ~190s rather than the 792.77s `what-the-checks-cost.md` §2 measured. Those are T-015-03's numbers
   to claim; they are noted so a 189s sweep is not read as contradicting the knowledge page.

## 8. Open concerns for a human

1. **`npm run verify:mobile` still needs one green run before the season merges.** It is the
   pre-merge gate and it has never been observed to pass on this board. The cheapest way to get it
   is a few minutes with no other agent building — or T-015-04's CI, where the tree is nobody
   else's.
2. **Two stale numbers in shipped prose.** `//verify:mobile:isolated` says "same thirteen minutes"
   (measured: 189.01s and 204.03s, after T-015-03's reorder), and `//verify:quick` and §11 say "all
   21 files" where `vitest` now reports **22**. Neither changes what any command does. Left as-is
   rather than edited, because the file was committed by the operator and T-015-03 has not finished
   claiming its own measurements.
3. **`measurements.md` is cited from the knowledge page but Lisa does not publish it.**
   `docs/knowledge/what-the-checks-cost.md` §11 points at
   `docs/active/work/T-015-02/measurements.md`, and §14 of the same page already points at
   `docs/active/work/T-015-01/measurements.md` — **which is not in the repository**: Lisa publishes
   only the seven RDSPI artifacts, and `git ls-files docs/active/work/T-015-01/` confirms no
   measurements file was ever committed. Both citations dangle. The raw figures are reproduced in
   §3 above and in `progress.md` so the evidence survives regardless, but somebody should decide
   whether that path is meant to be published or the citations reworded.
4. **The isolated directory is per-ticket, not per-attempt.** Two agents on the same ticket share
   `dist-$LISA_TICKET_ID`. They already share a working tree, so this is not a new hazard, but it is
   not isolation either.
