---
id: T-015-01
story: S-015
title: write-the-cost-down
type: task
status: done
priority: critical
phase: done
depends_on: []
---

## Context

Reproduce every number S-015 rests on, on this machine, and write them into the repo. **You fix
nothing.** The five tickets after this one are planned against these figures; if they are wrong,
five tickets are wrong.

**You own `docs/knowledge/what-the-checks-cost.md` (new) and `docs/gaps/README.md`.** Touch no
script, no test, no config.

The figures in S-015 were measured once, on a loaded laptop, under contention from peer agents.
Treat them as claims to check rather than facts to restate. **Where your number disagrees, yours
wins and the story is wrong** — say so plainly in the page.

### 1. Time every stage as its own command

Not the pipelines — the stages inside them. Both gates, cold and then warm, back to back:

```
npm run check | npm run recipes | npx vitest run | npx astro build | node scripts/check-menus.mjs
npm run build | node scripts/check-overflow.mjs --width 375,390,768 | node scripts/check-touch.mjs
```

**Capture the exit code from the command itself.** Redirect to a file under a scratch path and
read `$?` immediately. A pipeline reports the last stage's status, which is how T-010-03 certified
an aborted sweep as green.

**Run on a quiet tree with nothing else building.** If a sweep dies with *"dist/ changed while
this was reading it"*, nothing above it is evidence — its own message says so. Wait, rerun, and
record how many attempts it took, because that count is itself a finding.

Derive a per-unit cost for each stage and state the units: 685 `.cook` files, 710 built pages,
1,229 tests, and for the sweeps the real load count from §2.

### 2. Settle the two unit counts that were wrong

Both matter more than they look, because every projected saving is divided by them.

- **The collection is 685 recipes, not 227.** 227 is how many pass one dial setting. Confirm with
  `node -e` over `src/generated/recipes.json` and with `find recipes -name '*.cook' | wc -l`.
- **`check-touch` sweeps three widths, not one.** `check-touch.mjs:72` defaults `--width` to
  `375,390`, then `:228` iterates `[...widths, DESKTOP]` with `DESKTOP = 768` hardcoded, and
  `package.json:20` passes it no `--width`. Confirm by counting loads, not by reading the source.

State the total load count across the pair. Every saving in T-015-03 and T-015-04 is a fraction of
that number.

### 3. Confirm the sleep arithmetic, because it is the largest single lever

`scripts/browser.mjs:227` sleeps 120ms per settle attempt, and the loop reaches its check only
after the first sleep. **Measure it rather than multiplying** — instrument a copy in scratch,
count actual `go()` calls and actual sleeps, and report the real total. If the arithmetic holds it
is over half of all sweep time and T-015-03 is the highest-value ticket in the story. If it does
not, say what the true share is.

### 4. Reproduce the false green, or refute it

This is the claim that decides whether test selection is on the table at all. In a **scratch copy
of the repo, never here**: change one timer in a `.cook` file so a collection test fails, run
`node scripts/parse-recipes.mjs`, then run both:

```
npx vitest run <the failing test file>     # expected: exit 1
npx vitest run --changed                   # expected: "No test files found", exit 0
```

Also record what `npx vitest related <a .cook file> --run` returns, and confirm
`git check-ignore -v src/generated/recipes.json`. **If `--changed` catches it, S-015's central
argument is wrong and this ticket says so** — that is a legitimate and valuable outcome.

### 5. Where it goes

One new page, `docs/knowledge/what-the-checks-cost.md`, in the shape of the existing knowledge
pages: the cost table, the per-unit figures, the load counts, the sleep share, the selection
result, and the machine the numbers came from. **Say what hardware and what load average**, since
agents may run elsewhere and the ratios travel better than the seconds.

Add to `docs/gaps/README.md` only what this story will not do: the levers that came back
unmeasured, each with its ceiling and why it is not being attempted.

## Acceptance Criteria

- Every stage of both gates is timed separately, cold and warm, with **the exit code captured from
  the command rather than a pipeline**, and the raw outputs pasted into the work artifact.
- The stage times add up to the measured pipeline totals. **If they do not, say so** rather than
  adjusting a figure to make the table balance.
- The corpus size and the real page-load count across both sweeps are each established by counting,
  not by reading source, and stated against the figures S-015 used.
- The 120ms settle share is **measured by instrumenting a scratch copy**, not derived by
  multiplication, and reported as a percentage of total sweep time.
- The `--changed` false-green result is reproduced or refuted in a scratch copy, with both exit
  codes recorded, and `git check-ignore -v src/generated/recipes.json` output included.
- Every number that disagrees with S-015 is called out by name, with which one is right.
- `docs/knowledge/what-the-checks-cost.md` exists, carries the cost table, and names the machine
  and its load average when the numbers were taken.
- Unmeasured levers are recorded in `docs/gaps/README.md` with their ceilings, not attempted.
- **No fix of any kind is applied.** Show it: `git status --porcelain` limited to `scripts/`,
  `src/`, `package.json` and `.github/` comes back empty.
- `npm run verify` passes.
- Only `docs/knowledge/what-the-checks-cost.md`, `docs/gaps/README.md` and
  `docs/active/work/T-015-01/**` are modified.
