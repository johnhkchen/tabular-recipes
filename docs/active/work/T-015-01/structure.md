# T-015-01 — Structure

Two files change in the repository. Everything else lives in the work artifact or in scratch.

## Files in the repository

| path | action | owner | why |
| --- | --- | --- | --- |
| `docs/knowledge/what-the-checks-cost.md` | **create** | this ticket | the cost page S-015's five other tickets are planned against |
| `docs/gaps/README.md` | **modify** — one new section, appended near the existing recorded-and-not-done material | this ticket | the levers this story will not attempt, each with its ceiling |

Nothing under `scripts/`, `src/`, `package.json` or `.github/` is touched. The acceptance
criterion is a `git status --porcelain` restricted to those four paths coming back empty, and it
is checked as the last step rather than asserted.

`docs/active/work/T-015-01/**` is Lisa's to publish from the attempt directory; the phase
artifacts are written to `.lisa/attempts/T-015-01/1/work/` and never to the shared path.

## Files in scratch, none of them committed

Under the session scratchpad, `…/37f3d698-…/scratchpad/`:

| path | what it is |
| --- | --- |
| `stages.zsh` | the eight-stage timing harness — `run()` redirects, reads `$?` on the next line, records load before and after |
| `runs/timings.tsv` | one row per stage: label, seconds, exit code, load before, load after |
| `runs/<label>.log` | the raw stdout+stderr of each stage, pasted into `measurements.md` |
| `instrumented/scripts/{browser,check-overflow,check-touch}.mjs` | a copy of the three sweep files, with `browser.mjs`'s `go()` counting rather than fixed |
| `instrument.zsh` | runs both instrumented sweeps against the real `dist/` via `--root`, read-only |
| `probe/{overflow,touch}.json` | the tallies: `gos`, `sleeps`, `sleepMs`, `navs`, `navMs`, `settleChecks`, `triesToSettle`, `wallMs` |
| `falsegreen/` | `git clone --local` of the repository with `node_modules` symlinked in, one timer broken |
| `fg-*.log` | the four vitest outputs and their exit codes |

## Shape of `docs/knowledge/what-the-checks-cost.md`

House shape, taken from `docs/knowledge/counters.md`: H1, a bolded one-sentence claim, then
sections that each state their evidence. Every dated figure says when and against what it was
taken, the way `docs/gaps/README.md` does.

```
# What the checks cost

**<the one-sentence claim, with the pair's total>**

## The machine these numbers came from
    hardware, OS, node version, load average range, what else was running, how cold was defined

## The cost table
    one row per stage of both gates, cold and warm, with the exit code column
    the two pipeline totals, and whether the stages sum to them

## What it costs per unit
    per recipe (685), per built page (710), per test (1,229), per page load (measured)

## How many pages the sweeps actually load
    per width, per sweep, the pair total; where 227 and "one width" came from

## The 120ms settle, measured
    go() calls, sleeps, measured sleep total, share of sweep wall clock, tries distribution

## Running only the tests a change can affect does not work here
    the four commands, their exit codes, the check-ignore line, what it means

## Where these numbers disagree with S-015
    a row per disagreement, naming which is right

## Reading these numbers somewhere else
    why the ratios travel and the seconds do not
```

The disagreement section is its own section rather than footnotes, because the ticket's rule is
that a disagreement is called out **by name** and a footnote is not a name.

## Shape of the addition to `docs/gaps/README.md`

One new `##` section. It goes **after** `## Recorded and not done` and before
`## Recorded and closed`, which is where that file already keeps things that are real, understood
and deliberately not acted on. Existing sections are not edited; nothing is renumbered.

Section title: `## What the checking costs, and what this season is not going to do about it`.

Each entry is a bullet or a table row carrying three things, in this order:

1. **The lever** — named as a thing somebody could do.
2. **Its ceiling** — the measured number it could not possibly beat, or the word *unmeasured*
   where nobody measured it. Never an estimate written as a figure.
3. **Why it is not being attempted** — in the register the rest of that file uses: what kind of
   decision or work it actually is.

Candidate entries, subject to what the measurements return:

- Test selection by module graph (`--changed` / `related`) — ceiling is the whole vitest stage;
  refused because it produces a false green, with the reproduction cited.
- Removing the settle loop entirely rather than reordering it — ceiling is the measured sleep
  total; not attempted because T-015-03 owns the reordering and a removal is a different claim
  about what `go()` guarantees.
- Parallelising the sweeps across browser tabs or processes — **unmeasured**; it is a rewrite of
  `browser.mjs`'s single-page model.
- Sweeping a sample of pages rather than all of them — ceiling is arithmetic on the load count;
  not attempted because a sampled gate has a different meaning, not a cheaper one.
- Caching sweep results per built page hash — **unmeasured**; needs a per-page identity the build
  does not currently emit.

Any entry whose ceiling the measurements do not establish is written with the word *unmeasured*
in it, per S-015's own convention, rather than dropped.

## Ordering

The order matters because later steps consume earlier numbers.

1. Counts and the false green — cheap, independent, already done.
2. The eight stage timings, cold then warm, then both pipelines whole.
3. The instrumented sweeps, against the `dist/` step 2 leaves behind.
4. `measurements.md` in the work artifact — raw outputs, the TSV, the tallies.
5. `docs/knowledge/what-the-checks-cost.md`, written from step 4 only.
6. `docs/gaps/README.md`, written last, because a ceiling it quotes has to exist in step 5.
7. `npm run verify`, then the restricted `git status --porcelain`.

Steps 2 and 3 must not overlap with each other or with anything else that builds. Step 5 cannot
begin before step 4 is complete, or the page ends up quoting a number from memory — which is the
failure mode this whole ticket was written against.

## Public interfaces

None. Nothing here is imported, spawned or read by any program. The two documents are read by
people and by the five tickets that follow, which is why the per-unit figures and the machine
description are load-bearing rather than decorative.
