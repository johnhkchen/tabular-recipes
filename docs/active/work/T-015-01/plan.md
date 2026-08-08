# T-015-01 — Plan

Seven steps. Steps 2 and 3 are long and must not overlap with anything that builds; everything
else is minutes. Verification for each step is a command, not a judgement.

## Step 1 — Counts and the false green

**Do.** In the repository, read-only: `find recipes -name '*.cook' | wc -l`, the array length of
`src/generated/recipes.json` via `node -e`, `find dist -name '*.html' -not -path '*/_astro/*' | wc
-l`, and `git check-ignore -v src/generated/recipes.json`.

In a `git clone --local` under scratch with `node_modules` symlinked in: change
`recipes/soups/avgolemono.cook`'s `~{3%min}` to `~{300%min}`, run `node scripts/parse-recipes.mjs`,
then run four commands, each redirected to its own file with `$?` read on the next line:

```
npx vitest run src/lib/collection.test.ts
npx vitest run --changed
npx vitest related recipes/soups/avgolemono.cook --run
npx vitest related src/generated/recipes.json --run
```

**Verify.** Four exit codes recorded and four logs kept. The targeted run must name the assertion
it broke; if it passes, the experiment did not do what it claims and nothing downstream is
evidence.

**Status: done.** 685 / 685 / 710 / 21 test files; exit codes 1, 0, 0, 1.

## Step 2 — The eight stage timings

**Do.** `stages.zsh` runs, in one sequence:

1. clear `dist/ .astro/ node_modules/.vite src/generated/`, then verify's five stages — cold
2. clear the same four again, then verify:mobile's three stages — cold
3. verify's five stages again — warm
4. verify:mobile's three stages again — warm
5. `npm run verify` whole, then `npm run verify:mobile` whole — warm, for the sum check

Every stage: output redirected to `runs/<label>.log`, `$?` read on the next line, load average
taken immediately before and immediately after, timing from `$EPOCHREALTIME` so no subprocess is
charged to the stage.

**Verify.** `runs/timings.tsv` has 16 rows. Every exit code is 0; any exit 2 from a sweep means
`dist/` moved underneath it and that pass is rerun, with the attempt counted. The five verify
stage times sum to within a second or two of `pipe-verify`, and the three mobile stage times to
within a second or two of `pipe-verify-mobile`; where they do not, the gap is reported.

**Risk.** A concurrent agent rebuilding `dist/`. The sweeps say so themselves on exit 2, and the
retry count is a finding rather than a nuisance.

## Step 3 — The settle loop, instrumented

**Do.** `instrument.zsh` runs the scratch copy of both sweeps against the real `dist/` through
`--root`, with `PROBE_OUT` set. `browser.mjs`'s `go()` in that copy counts calls, counts sleeps,
sums measured sleep time, counts and times navigations, counts and times settle checks, and
records how many attempts each `go()` needed.

**Verify.** Two JSON tallies. Three things must hold or the instrumentation is wrong:

- `gos` for overflow ≈ 3 × 710 = 2130.
- `gos` for touch ≈ 2130 plus the `/list/` reloads.
- `sleeps` ≥ `gos`, with equality exactly when every page settled on its first attempt.

Then the sleep share is `sleepMs / wallMs` per sweep and across the pair — measured, not
multiplied. The multiplied figure is computed too, and printed **beside** the measured one so a
reader can see whether the arithmetic held.

**Deliberate limit.** This is a ceiling on what T-015-03 can save, not a prediction of it.
Removing a sleep changes what the loop guarantees; measuring the fix is that ticket's job.

## Step 4 — `measurements.md` in the work artifact

**Do.** Write the raw evidence: the TSV, the eight stage logs (trimmed to their last lines where
a log is 700 lines of page names, whole where it is short), the two JSON tallies, the four vitest
outputs, the `check-ignore` line, and `uname`/`sysctl` output for the machine.

**Verify.** Every figure that will appear on the knowledge page can be pointed at here. A figure
that cannot is not written.

## Step 5 — `docs/knowledge/what-the-checks-cost.md`

**Do.** Write the page to the outline in `structure.md`, from `measurements.md` only. Sections:
the machine, the cost table, per-unit costs, the load counts, the measured settle share, the
selection result, the disagreements with S-015 by name, and how to read the numbers elsewhere.

**Verify.** Read every number on the page back to a line in `measurements.md`. The page states
hardware and load average. Each disagreement with S-015 names both figures and says which wins.

**Commit.** `lisa commit-ticket --ticket-id T-015-01 --message "Write down what the two gates
cost" --include docs/knowledge/what-the-checks-cost.md`

## Step 6 — `docs/gaps/README.md`

**Do.** Append one `##` section between `## Recorded and not done` and `## Recorded and closed`,
listing only the levers this story will not attempt. Each carries a ceiling or the word
*unmeasured*, and why it is not being tried.

**Verify.** No existing line changed — `git diff docs/gaps/README.md` shows additions only. No
entry carries an estimated saving written as a figure.

**Commit.** `lisa commit-ticket --ticket-id T-015-01 --message "Record the levers this story is
not pulling" --include docs/gaps/README.md`

## Step 7 — The no-fix proof and the gate

**Do.**

```
git status --porcelain scripts src package.json .github     # must print nothing
npm run verify                                              # must exit 0
git status --porcelain                                      # nothing of this ticket's left loose
```

**Verify.** The first command's output is empty and is pasted into `review.md` as it came back,
empty. `npm run verify`'s exit code is read from the command. Both committed files are already in
through `lisa commit-ticket`; nothing of this ticket's is staged, modified or untracked.

## Testing strategy

There is no code here, so there are no unit tests. What stands in for them:

| claim | how it is falsifiable |
| --- | --- |
| stage times | 16 rows with exit codes; reruns available; load recorded per stage |
| stages sum to pipelines | both pipelines measured whole; a gap is reported, not smoothed |
| 685 recipes | two independent counts — the filesystem and the generated JSON |
| 710 pages | `find` over `dist/`, and `astro build`'s own "710 page(s) built" line |
| 4,263-ish loads | counted by instrumentation, not derived from widths × pages |
| settle share | measured elapsed inside the sleeps over the run's own wall clock |
| false green | four exit codes from four commands in a clone that still fails a real test |
| no fix applied | restricted `git status --porcelain`, empty |

## What would make this ticket fail honestly

If a sweep will not complete without `dist/` moving underneath it, the sweep numbers are not
evidence and the page has to say so instead of printing them. If the instrumented `gos` count
disagrees with 3 × 710, the instrumentation is wrong and the number does not go on the page. If
`--changed` had caught the broken timer, S-015's central argument would be wrong and this ticket
would say so — it did not, and the page records both exit codes either way.
