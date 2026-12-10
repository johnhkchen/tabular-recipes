# T-015-01 — Review

**What this ticket was for:** reproduce every number S-015 rests on, on this machine, and write
them into the repository. **No fix of any kind.** Five tickets are planned against these figures.

**Headline: the story's argument survives, three of its numbers do not, and the measuring turned up
a defect the story does not know about.**

---

## 1. What changed

| path | action | lines |
| --- | --- | --- |
| `docs/knowledge/what-the-checks-cost.md` | **created** | 387 |
| `docs/gaps/README.md` | **modified** — one new `##` section inserted before `## Recorded and closed` | +30, **−0** |
| `docs/active/work/T-015-01/measurements.md` | created (work artifact) | the raw evidence |
| `docs/active/work/T-015-01/progress.md` | updated (work artifact) | |

**No source file was touched.** `git status --porcelain scripts src package.json .github` comes
back empty — §6.

`git diff docs/gaps/README.md` is additions only; no existing line was edited, nothing renumbered.

## 2. What was measured, and what it changed

Nine full sweep attempts, five `verify` stage timings cold and warm, `verify` measured whole, three
independent instrumented tallies, four vitest exit codes.

| S-015 says | measured | verdict |
| --- | --- | --- |
| `npm run verify` **14.80s** | **6.55s** | story overstates 2.3× |
| `check-overflow` **468.91s** | **393.89s** cold, **396.50s** warm | story high by 72–75s |
| `check-touch` **436.90s** | **396.53s** | story high by 40s |
| `verify:mobile` **918.46s** | **792.77s** as a sum of stages | story high by 126s |
| **4,263** page loads | **4,263**, counted 2,130 + 2,133 | **agreed** |
| **120 ms** per settle | **121.76** and **121.81 ms** | agreed, marginally low |
| sleep is **56%** of sweep time | **65.7%** | **story understates the main lever** |
| **85 ms** of real work in a 205–220 ms load | **61.1 ms** in a **184.4 ms** load | both high |
| 685 recipes / 710 pages / 1,229 tests | identical | agreed |

**The errors point the same way.** S-015 overstated what `verify` costs and understated the
sleep's share, so its ordering of the work — sweep first, `browser.mjs:227` first within that — is
still right. Its arithmetic is not.

**Two claims of the ticket were confirmed exactly.** The collection is 685, not 227 (227 is
`docs/gaps/filter.md:57`'s dial row, and 227 + 42 + 416 = 685). `check-touch` does sweep three
widths from a default naming two, and it loads 2,133 pages while reporting 2,130.

**The false green reproduced.** Broken tree, `vitest run <file>` exits 1, `vitest run --changed`
prints `No test files found` and exits 0, `git check-ignore` confirms the one working selector is
unreachable. S-015's central argument stands.

## 3. Test coverage

There is no code here, so there are no unit tests. What stands in for them, and where each claim
could be falsified:

| claim | how it is falsifiable | status |
| --- | --- | --- |
| stage times | 21 labelled rows across two TSVs, each with its own exit code and load average | **all raw logs kept** |
| stages sum to the pipeline | `verify` measured whole as well; the 1.36s gap is reported, not smoothed | **reported** |
| 685 recipes | two independent counts — filesystem and generated JSON | **agree** |
| 710 pages | `find` over `dist/`, and `astro build`'s own line | **agree** |
| 4,263 loads | counted by instrumenting `go()`, twice, plus a subset run | **counted, not derived** |
| settle share | measured inside one complete sweep; corroborated by a second sweep's rate and a third subset run | **three independent agreements** |
| false green | four exit codes from four commands in a clone that still fails a real test | **reproduced** |
| no fix applied | restricted `git status --porcelain`, empty | **empty** |

**Every figure on the knowledge page traces to a line in `measurements.md`.** Figures that could
not be measured are named as unmeasured rather than estimated.

## 4. Critical — needs a human decision

**A fourth defect in `browser.mjs`, not in S-015's list and not in T-015-03's scope.**

`Cdp.send` (`scripts/browser.mjs:182-188`) has no timeout, and nothing watches the socket for
`close` or `error` after the opening handshake. When the CDP socket goes away mid-run, every
pending and future `send()` is a promise nobody will ever settle: the process drops to **0.0% CPU**
and never exits.

**Six of nine full sweep attempts hung this way, and `check-touch` as shipped failed all four of
its own.** The instrumented run names the exact call: its tally at the kill reads
`gos: 1463, navs: 1463, sleeps: 1463, settleChecks: 1462`, so load 1,463 navigated, slept, and then
its `clientWidth` read never returned.

This matters more than the 120ms sleep it was measuring. **`npm run verify:mobile` — the gate
eleven tickets demand — could not be run to completion once during this ticket.** T-015-03 is
scoped to three defects: the sleep, the leaked `Page.loadEventFired` listener, and the late
build-moved check. Adding a fourth is a scoping decision and it is the operator's, so it is
recorded in `docs/gaps/README.md` with its ceiling rather than acted on here.

## 5. Open concerns and limitations, stated rather than buried

1. **`npm run verify:mobile` was never measured whole.** The 792.77s on the page is a sum of three
   separately measured stages and is labelled as one. A pipeline reading needs both sweeps to
   survive the same run, and each survives about one time in three.
2. **`check-touch`'s completed timing came from an instrumented copy, not the shipped command.**
   The copy differs only by `performance.now()` counters, and its own tally accounts for 99.17% of
   its wall clock — but the shipped `check-touch` did not finish in four attempts, and the page
   says so in the same table as the figure.
3. **`check-touch` has no cold figure.** `check-overflow` has both — 393.89s cold, 396.50s warm,
   a 0.7% spread — and that spread is itself the answer to why: a sweep reads a finished build off
   disk, so cold and warm is a real distinction for `verify` and very nearly a meaningless one for
   the sweeps. The page says so rather than leaving an empty cell unexplained.
4. **Attempt 1's figures are reused, not re-measured.** The five `verify` stage timings, the cold
   `check-overflow` run and the false-green reproduction were taken by the first attempt at this
   ticket, on the same machine against the same tree, with its raw logs preserved and copied into
   this attempt's scratch. Nothing tracked changed between the attempts. Re-running them would
   have cost an hour of a machine the sweeps needed quiet.
5. **The machine was not idle.** One-minute load ran 1.17–4.69 with other agents on the same board.
   Recorded per stage rather than averaged, and §10 of the page says which figures travel and
   which do not.
6. **The instrumented sleep share is a ceiling on T-015-03, not a prediction.** Removing a sleep
   changes what `go()` guarantees. Measuring the fix is that ticket's job and this page does not
   guess at it.

## 6. The no-fix proof

```
$ git status --porcelain scripts src package.json .github
$
```

Empty, as required. `npm run verify` result and the final working-tree state are recorded below.

## 7. Verification

| check | result |
| --- | --- |
| `git status --porcelain scripts src package.json .github` | **empty** |
| `npm run verify` | see §7.1 |
| only the three permitted paths modified | see §7.2 |
| both files committed through `lisa commit-ticket` | see §7.2 |

### 7.1 `npm run verify`

```
$ npm run verify
…
22 counter(s): 930 slug(s) listed, 930 printed.
every listed slug prints under the heading it was listed under.
$ echo $?
0
```

**Exit 0**, read from the command. Full log in scratch at `final-verify.log`.

### 7.2 Final working tree

```
$ git log --oneline -2
9c652f1 Record the levers this story is not pulling
01e3a1b Write down what the two gates cost

$ git status --porcelain
?? docs/active/stories/S-015-where-the-checking-happens.md
?? docs/active/tickets/T-014-03-ship-it.md
?? docs/active/tickets/T-015-01-write-the-cost-down.md
?? docs/active/tickets/T-015-02-a-gate-you-can-run-every-minute.md
?? docs/active/tickets/T-015-03-stop-sleeping-through-the-sweep.md
?? docs/active/tickets/T-015-04-check-it-where-it-can-act.md
?? docs/active/tickets/T-015-05-say-which-gate-a-ticket-owes.md
?? docs/active/tickets/T-015-06-the-two-seconds-in-the-test-suite.md
?? docs/active/work/T-014-03/
?? docs/active/work/T-015-01/
```

**Both owned files are committed through `lisa commit-ticket`** — `01e3a1b` and `9c652f1` — and
**neither is staged, modified or untracked.** What remains loose is the story and ticket files and
the work directories, which are Lisa's to publish, plus T-014-03's, which is not this ticket's.

Only `docs/knowledge/what-the-checks-cost.md`, `docs/gaps/README.md` and
`docs/active/work/T-015-01/**` were modified.
