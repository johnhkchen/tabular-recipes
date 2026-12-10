# T-017-01 — what the gate costs now

## What changed

Three files, three commits, **449 lines added and 2 changed. Nothing was deleted.**

| file | change | proof |
| --- | --- | --- |
| `docs/knowledge/what-the-checks-cost.md` | **§13 appended**, dated 9 August 2026, with §13.1–§13.9 | `git diff --numstat 731d406..HEAD` → **424 insertions, 0 deletions** |
| `docs/gaps/README.md` | one new subsection: the four re-measured figures, what expired in the lever table, and the full list of every path quoting a stale gate figure | **79 insertions, 0 deletions** |
| `package.json` | the two `//verify:*` comment strings corrected | **2 insertions, 2 deletions** — the two strings and nothing else |

Commits, all through `lisa commit-ticket`:

- `6118d1a` Measure the same two gates again and date the answer beside the old one
- `6c2a9a0` Say the gate is two and a half minutes where npm run prints it, and list every page that still says thirteen
- `babec6f` Attribute sections 11 and 12 to the ticket that wrote them, and point the load count at where it is counted

## What was measured

All of it on 9 August 2026, on the machine §1 describes, at one-minute load **1.65 – 12.01** recorded
before and after every stage. Every stage its own command, output redirected to its own file, `$?`
read on the next line, **no pipeline in any timed command**. The harness is
`measure-lib.zsh` in this work directory; the raw runs are pasted in full at §13.8.

### The four figures the ticket named

| | page said, 7 Aug | S-017, one run | measured here | verdict |
| --- | ---: | ---: | ---: | --- |
| `npm run verify` | 6.55s | 3.30s | **3.2s** (14 runs; 13 in 3.09–3.30, one at 4.75) | **confirmed** |
| `check-overflow`, 3 widths | 393.89s | 70.70s | **73.56s** (6 runs, 72.56–74.57) | **corrected**, 4.0% higher |
| `check-touch`, 3 widths | 396.53s | 71.35s | **72.57s** (6 runs, 72.52–72.60) | **corrected**, 1.7% higher |
| a sweep page load | 184.92 ms | 30.29 ms | **31.52 / 31.05 ms** | **corrected**, ~3% higher |

**None of the four is unreproduced.** Three are a few per cent above S-017's single run, which is
what taking them at load 3–12 rather than on a quiet tree buys.

**One figure nobody had before: `npm run verify:mobile` measured whole** — 147.18 / 147.18 / 146.15s,
exit 0 each time. §2 could only ever publish a sum of stages, because the pipeline never finished.

### Cold versus warm, re-tested rather than inherited

- **Sweeps: still meaningless, now to three decimal places.** `check-overflow` cold mean 73.563s
  against warm mean 73.563s; `check-touch` 72.570s against 72.570s.
- **`verify`: the distinction has gone.** Tested interleaved A/B — one cold and one warm in the same
  round, four rounds — because blocked runs cannot tell a cache effect from a load effect on this
  machine. Cold 3.24–3.26, warm 3.24–3.30. §2's 3.92s cold against 4.52s warm does not reproduce.
- The only surviving cache effect is the `vitest` stage alone at about **0.11s**, 3% of the gate.

### The units, each counted with its command shown (§13.5)

**695** recipe files · **720** built pages · **778** routes (58 of them `#fragment`) · **1,293** tests
in **24** files · **940** menu slugs. The ticket's line reproduced exactly; none of it was copied.
Page loads were counted the way §5 counted them — an instrumented copy over `/` and `/list/` gave
`6 page views` and `gos: 9`, so **2,334** loads for `check-overflow` and **2,337** for `check-touch`,
**4,671** for the pair.

### §7's exposure (§13.7)

**18 full sweep attempts, 18 completions, exit 0 every time, no hang, nothing restarted or dropped.**
Six `check-overflow`, six `check-touch`, six inside three `verify:mobile` pipelines. Every sweep
carried a 300-second harness limit and none reached it.

**The finding is left standing.** `Cdp.send` (`browser.mjs:229-235`) still has no timeout and
`Cdp.connect` (`:200-206`) still watches the socket for errors only during the connect. §13.7 sets
the 18 against §7's nine and shows what it does and does not license: at §7's per-load rate this
ticket's 42,039 loads should have produced ~16.5 hangs, so a **load**-proportional fault is
inconsistent with the afternoon; at §7's per-second rate its 1,313 seconds should have produced
~1.7, so a **time**-proportional one is entirely consistent. That is evidence for T-017-03 about
*what the fault scales with*, not evidence that it is fixed.

## How it is tested

- **`npm run verify` passes**, exit code taken from the command and not from a pipeline:
  `npm run verify > logs/verify-final.log 2>&1` then `echo "exit=$?"` → **0**. Run after every edit
  including the two `package.json` strings, so the comment keys are still JSON.
- **`node -e "JSON.parse(readFileSync('package.json'))"` parses**, and `npm run` still prints both
  corrected comment keys.
- **Nothing above §13 was edited**, shown two ways: `head -503` of the new file is byte-identical to
  the file before the append (`diff` empty, both `md5` = `db8b12977dd91b13fb36a877ba4b9abc`), and
  `git diff --numstat` reports **0 deletions** for that file.
- **`git status --porcelain` limited to each forbidden tree:**
  - `-- recipes/` → empty
  - `-- src/` → empty
  - `-- docs/active/tickets/` and `-- docs/active/stories/` → only `??` untracked entries, every one
    of which was already untracked when this ticket started. The snapshot taken before any edit is
    at `logs/git-status-at-start-of-measurement.txt` and matches exactly. **No modified (` M`) entry
    in either tree.**
- **Only the three intended files are modified.** `git diff --numstat 731d406..HEAD` lists
  `docs/gaps/README.md`, `docs/knowledge/what-the-checks-cost.md`, `package.json` and nothing else.

Raw evidence in this work directory: `logs/index-clean.tsv` (every timed run with its exit code and
its load before and after), one `.log` per stage, `logs/run-*.out`, `logs/count-loads.out`,
`logs/verify-final.log`.

## What still concerns me

**1. The 6× drop in per-load cost is only half explained, and §13.6 says so rather than papering
over it.** Removing the 121.76 ms sleep predicts about 62.6 ms a load; the measured figure is
31.3 ms. Two candidates are named — the `Page.loadEventFired` watcher that no longer leaks, and the
58 same-document `#fragment` routes — and **no number is offered for either**, because neither was
timed here. The fragment one is bounded rather than guessed: even if every fragment route were free,
the remaining 2,160 loads would be 34.06 ms each, so route composition does not close the gap.
Someone will eventually want that accounted for; it is T-017-02's neighbourhood, not this ticket's.

**2. The lede of `what-the-checks-cost.md` still says 6.55 seconds and thirteen minutes.** That is
deliberate and it is the acceptance criterion — no figure in the existing survey may be edited — but
it means the first thing a reader of that file sees is the old number, with the correction 500 lines
below. The list in `docs/gaps/README.md` says so explicitly. If that trade is wrong, the fix is a
ticket that owns the head of the page, not an edit here.

**3. Eighteen for eighteen is one afternoon.** §13.7 is careful about this and the argument stands
on §7's own tallies, but the Poisson reading is a model rather than a measurement: it assumes hangs
arrive independently at a constant rate, which nobody has established. What it rules out is the
strong load-proportional reading; it does not rule out "conditions differed today".

**4. The sweeps were timed as stages against the isolated build root, not `dist/`.** §13.1 states
this rather than burying it. Both roots hold the same pages, both sweeps reported the same
`2334 page views`, and the three `verify:mobile` pipeline runs did sweep the shared `dist/` — but a
reader comparing stage figures to §2's should know the root differs.

**5. `//verify:quick`'s own figures are stale and this ticket did not touch them.** That key still
says *"all 21"* files and *"a full 685-file recipe check"* at 2.85–2.94s. The ticket names two
comment strings and that is not one of them, and re-measuring `verify:quick` three times is
T-015-02's measurement to redo rather than a figure to adjust. It is on the list in
`docs/gaps/README.md`.

**6. Nothing under `docs/active/work/` was corrected, on purpose.** Thirteen attempt records quote
superseded gate figures. They are dated records of what was true when the work was done, which is the
same rule §13 is written under. They are listed as a class rather than enumerated line by line.
