---
id: T-017-01
story: S-017
title: what-the-gate-costs-now
type: task
status: done
priority: critical
phase: done
depends_on: []
---

## Context

**`docs/knowledge/what-the-checks-cost.md` is the page every other ticket quotes, and it was
measured before the three tickets that changed the answer landed.** T-015-03 reordered the settle
loop, T-015-06 took the pretty-printing out of the corpus and added `vitest.config.ts`, T-015-02
added the isolated build. The page still reports the tree as it was on 7 August 2026.

S-017 measured this on 9 August 2026 and every one of its figures is **a single run**:

| gate | the page says | one run on 9 August |
| --- | ---: | ---: |
| `npm run verify` | 6.55s | 3.30s |
| `check-overflow`, 3 widths | 393.89s | 70.70s |
| `check-touch`, 3 widths | 396.53s | 71.35s |
| a sweep page load | 184.92 ms | 30.29 ms |

**Treat all four as a claim to be tested, not a result to be restated.** They came off an isolated
build on a quiet tree with nothing else running, which is the best case rather than the case an
agent meets.

### 1. Measure to the standard the page already sets, and do not lower it

`what-the-checks-cost.md` §1 records the machine and §2 records the discipline: **each stage run as
its own command, output redirected, `$?` read on the next line, no pipelines anywhere.** §2 also
records that the warm stages sum to 7.91s against a 6.55s pipeline and refuses to reconcile them,
naming `npx` resolution as the gap. Keep both readings and keep the refusal.

Three consecutive runs of each stage, cold and warm distinguished where the distinction is real.
§2 already found it very nearly meaningless for the sweeps and real for `verify` — **check whether
that still holds** rather than inheriting it, because the corpus is no longer pretty-printed and
the suite now has a config.

**Record the machine load per stage.** §9 exists because S-015's figures were taken on a loaded
laptop and disagreed with T-015-01's; the rule that settled it was *these win, because the load was
recorded*. Give the next re-measurement the same footing.

### 2. Date the new survey beside the old one. Do not edit a figure in place.

`docs/gaps/filter.md` is the model and S-017 binds you to it: the 7 August survey stays exactly as
it stands, and the second measurement sits below under its own date and its own heading. A reader
who arrives at an old figure must be able to see it was correct for the date it carries.

The units moved too, and the new section restates them counted rather than remembered:
**695 recipe files, 720 built pages, 778 routes, 1,293 tests in 24 files.** Count each; do not copy
this line. `routes()` in `scripts/browser.mjs:108-119` is what the sweeps iterate and it emits a
`#fragment` entry per extra vessel pane, so route count and page count are different numbers on
purpose.

### 3. Say plainly which of §7's findings survive

§7 — *the sweeps do not reliably finish* — is the page's largest finding: three of nine attempts
completed, every failure a silent hang at 0.0% CPU. **This ticket does not fix that** (T-017-03
does) and it does not get to retire it on a quiet afternoon either.

What it owes is an honest exposure figure: the sweep window is now about a fifth of what it was, so
say **how many complete runs this ticket observed out of how many attempted**, and say that a
smaller window is a smaller chance rather than a repair. If a hang happens during this ticket's
measurement, that is data — record where it stopped, keep the run in the tally, and do not restart
quietly.

### 4. Then find every page that quotes a stale figure, and list them

`fifteen minutes`, `thirteen minutes`, `918`, `792`, `184.92` and their kin appear across
`docs/knowledge/`, `docs/gaps/`, five stories and several tickets, and in two `package.json` script
comments — `//verify:quick — what it cannot see` ends *"and it is still thirteen minutes"*, and
`//verify:mobile:isolated` says *"same thirteen minutes"*.

**You may correct `package.json`'s two comment strings and `docs/gaps/README.md`.** You may not
touch anything under `docs/active/tickets/` or `docs/active/stories/` — fifty files is the wrong
shape and T-015-05 exists because one inherited page is the right one. **The list is the
deliverable**: every path, with the figure it carries and what it should now say, written into
`docs/gaps/README.md` so T-015-05 can work from it.

## Acceptance Criteria

- `docs/knowledge/what-the-checks-cost.md` carries a **new dated section** for 9 August 2026 or
  later. **No figure in the existing survey is edited**; diff and show that the sections above it
  are byte-identical.
- Every stage is measured **three consecutive times**, each as its own command with `$?` read on
  the next line and no pipeline anywhere. The raw runs are pasted, not summarised.
- The machine load is recorded per stage, as §1 and §9 require.
- The four figures in the table above are each **confirmed or corrected**, and the section says
  which. A figure this ticket cannot reproduce is reported as unreproduced rather than averaged
  away.
- Whether cold-versus-warm is still a real distinction for `verify` and still meaningless for the
  sweeps is **re-tested**, not inherited.
- The units — recipe files, built pages, routes, tests, test files — are **counted** and the
  counting command is shown for each.
- §7's exposure is restated: complete runs out of attempts observed by this ticket, with the
  finding left standing rather than retired.
- `docs/gaps/README.md` carries the full list of paths quoting a stale figure, each with its
  current text and what it should say.
- `package.json`'s two `//verify:*` comment strings are corrected, and `npm run verify` still
  passes afterwards — a comment key is still JSON.
- **No file under `docs/active/tickets/` or `docs/active/stories/` is modified**, and no file under
  `recipes/` or `src/`. Show `git status --porcelain` limited to each.
- `npm run verify` passes with its exit code taken from the command rather than a pipeline.
- Only `docs/knowledge/what-the-checks-cost.md`, `docs/gaps/README.md`, `package.json` and
  `docs/active/work/T-017-01/**` are modified.
