# T-017-02 — one pass, two questions

**The pair of sweeps is now one traversal.** `npm run verify:mobile` loads every page once and asks
both questions of it. Counted, not derived: **2,337 page loads**, exactly what `check-touch` alone
performed before, against **4,671** for the two sweeps together. Nothing was dropped — same 778
routes, same three widths, same probes, same words, same exit codes.

## What changed

Five files, one commit — `a02a001` *"Ask both questions on one page load, and put the widths in one
list"*, through `lisa commit-ticket`.

| file | change |
| --- | --- |
| `scripts/browser.mjs` | **+213, -7.** The traversal moved here: `sweep()`, `options()`, `WIDTHS`, `asked()`, and the one copy of the build-moved sentence that used to be written twice. The 7 removed lines are the file header and one import; no existing function was touched. |
| `scripts/check-overflow.mjs` | **+76, -128 — net 52 shorter.** Its sweep loop is gone; what is left is the probe, the words it prints, `--shots`, and a `question` object. |
| `scripts/check-touch.mjs` | **+117, -169 — net 52 shorter.** The same: probe, words, the `/list/` seed, a `question` object. |
| `package.json` | `verify:mobile` and `verify:mobile:isolated` are one command each; a `//verify:mobile` comment key added (there was none); `//verify:mobile:isolated` and `//verify:quick — what it cannot see` re-stated with the new figures. |
| `.github/workflows/ci.yml` | the header comment: "two headless-Chrome passes" → one pass asking both questions. **No step, command or job changed.** |

## The design decision, and why this one

The ticket named three candidate shapes and asked for an argument rather than a pick.

**What was rejected.** *One script with `--only overflow|touch`* inverts the default: the common
case becomes "both", so a person chasing one overflow at 375px has to remember a flag to stop
paying for the other probe, and one of the two files has to absorb the other's header — 78 lines of
check-touch's reasoning about labels, clip-paths and the sticky column, which is the most valuable
thing in either file. *A third script driving two libraries* is the cleanest on paper and was ruled
out on the ticket's own scope line: only these three script files may be modified, and a new
`scripts/check-mobile.mjs` is a new file outside that set.

**What was built: the walk moved down, the questions stayed put.** `browser.mjs` already owned
everything both checkers shared. It now also owns the traversal — serve, launch, walk every route
at every width, ask each question on the page that is open, count the pages, watch the build, print
the summaries, return the exit code. Each checker exports a `question`: a probe, a `look` that says
what is wrong in its own vocabulary, a `summary`, and optional hooks (`start`, `prepare`, `after`,
`finish`). **`browser.mjs` cannot tell the two apart** — it never reads a probe's result, only hands
it back. The header's old promise ("it knows nothing about overflow, tap targets, recipes or this
site") is still true and still written there.

Three properties fall out of that shape, and they are why it was chosen:

1. **Each question alone is the command it always was.** `node scripts/check-touch.mjs` is
   unchanged. No selector to remember, no new entry point, no flag to *avoid* work.
2. **`--also` is symmetric.** Either file is an entry point and either can ask for the other, so
   neither is demoted to a library. `npm run verify:mobile` runs `check-overflow --also touch`.
3. **A question that re-navigates cannot disturb one that does not.** Questions are asked in the
   order named, each on the page as the one before it left it. `check-touch` seeds `localStorage`
   and re-loads `/list/`; `check-overflow` has already measured `/list/` as it loads — the empty
   state it was reading before. Neither question's coverage moved.

The one merge-shaped hazard was the `/list/` seed, and it is handled by ordering rather than by a
special case in the driver.

## The measurements

Method is T-017-01's §13: every run its own command, output to its own file, `$?` read on the next
line, **no pipeline in any timed command**, one-minute load read immediately before and after.
Harness: `measure.zsh`. Raw table: `logs/index.tsv` — **31 timed runs, every one exit 0**, of which
28 are whole-site sweeps totalling 44.1 minutes.

**Where the evidence is.** Every `logs/…` path below is relative to this attempt's work directory,
`.lisa/attempts/T-017-02/1/work/`, which also holds the harness (`measure.zsh`, `before.zsh`,
`after.zsh`, `again.zsh`, `demos.zsh`, `poison.zsh`, `instrument.mjs`), the instrumented copies and
`old-scripts/` — `scripts/` as it stood at `9b6f20f`, taken out of git. Only `review.md` and
`review-disposition.json` are published to `docs/active/work/T-017-02/`.

Everything below swept `node_modules/.cache/tabular-recipes/dist-T-017-02` — this ticket's own build
root, so a peer rebuilding `dist/` could not abort a run and silently shorten the tally.

### Set A — before and after, three consecutive runs each

`before-*` is the arrangement as it stood at `9b6f20f`; `after-*` is this ticket's.

| run | 1 | 2 | 3 | mean | exit | page views |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **before** `check-overflow --width 375,390,768` | 72.39s | 72.64s | 72.98s | **72.67s** | 0,0,0 | 2334 |
| **before** `check-touch` | 71.57s | 72.29s | 72.64s | **72.17s** | 0,0,0 | 2334 |
| **before, the pair** | | | | **144.84s** | | |
| **after** `check-overflow` (alone) | 72.15s | 72.91s | 72.97s | **72.68s** | 0,0,0 | 2334 |
| **after** `check-touch` (alone) | 71.64s | 72.13s | 72.31s | **72.03s** | 0,0,0 | 2334 |
| **after** `check-overflow --also touch` | 75.18s | 78.70s | 74.91s | **76.26s** | 0,0,0 | 2334 + 2334 |

**144.84s → 76.26s. 68.58s saved, 47.3% of the pair.** Each question alone costs what it always
did, to within a tenth of a second — the walk moving files did not cost anything.

**What the second question actually costs, now that it is not paying for a traversal:** the merged
pass is **+3.58s** on `check-overflow` alone (mean) or **+2.50s** (median), for 2,334 extra
`evaluate` calls — **1.53ms** or **1.07ms** a probe. §6 of `what-the-checks-cost.md` measured one
`check-touch` probe at **0.97ms**. That is the ticket's premise reproduced from the other direction:
the load is the cost and the probe is not.

### Set B — the same two arrangements re-measured, interleaved, because the machine drifted

**At 11:26 the same command against a byte-identical build went from 76s to 134s.** It is not this
change: `diff -r` between the build directory and a copy taken before the rebuild is empty, the
route count and page-view count are identical, and the *old* scripts are equally slow on it (below).
The desktop browser was sitting above 100% of a core. Every figure taken after that moment is
incomparable with Set A, so both arrangements were measured again — the old scripts taken out of
git at `9b6f20f` into `old-scripts/`, not reconstructed by hand — **interleaved**, one run of each
per round, so drift lands on all three equally.

| round | `check-overflow` (old) | `check-touch` (old) | pair | `--also touch` | saved |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 130.72s | 128.28s | 259.00s | 130.18s | 128.82s — **49.7%** |
| 2 | 129.70s | 128.18s | 257.88s | 117.64s | 140.24s — **54.4%** |
| 3 | 85.48s | 76.15s | 161.63s | 75.10s | 86.53s — **53.5%** |

All nine exit 0, all 2334 page views. Round 3 is the machine coming back; the point of interleaving
is that the *ratio* survives it. **Set A says 47.3% on a quiet machine, Set B says 49.7–54.4% on a
drifting one, and the counted load count says exactly one traversal of the two.**

### The saving stated against T-017-01's numbers

The criterion asks for T-017-01's figures rather than S-017's single runs. T-017-01 measured
`check-overflow` at **73.56s**, `check-touch` at **72.57s** — **146.13s** for the pair — and
`npm run verify:mobile` whole at **146.84s** (147.18 / 147.18 / 146.15, all exit 0), with
`npm run verify` at **3.2s**.

The merged pass is one traversal plus one extra probe per page, which Set A prices at +2.5 to
+3.6s. Against T-017-01's traversal that is **≈77.2s**, so:

- **the sweep: 146.13s → ≈77.2s, ≈68.9s saved, 47.2%**
- **what an agent waits for on `npm run verify:mobile`: 146.84s → ≈77.9s, 47%**
- **of both gates together** — `verify` 3.2s plus `verify:mobile` 146.84s, **150.04s** — the saving
  is **45.9% of everything an agent waits for**, and `verify`'s share of the pair rises from 2.2%
  to 4.1%.

Measured directly on this afternoon's slower machine, `npm run verify:mobile` **whole** ran at
**135.67s and 134.52s**, both **exit 0**, where the same command took two traversals before.

## The load count, counted

An instrumented copy of the three scripts — §5's and §13.5's method, `instrument.mjs`, the only
difference being three tallies around `go()` and `Page.navigate`.

| | `go()` calls | `Page.navigate` | of those, `about:blank` |
| --- | ---: | ---: | ---: |
| `check-overflow` alone, before | 2,334 | 2,508 | 174 |
| `check-touch` alone, before | 2,337 | 2,511 | 174 |
| **the pair, before** | **4,671** | **5,019** | **348** |
| **`check-overflow --also touch`, after** | **2,337** | **2,511** | **174** |

**The merged pass performs exactly `check-touch`'s single-sweep count, to the load.** Accounted for
individually, as the ticket asks:

- **2,334** = 778 routes × 3 widths, one `go()` each.
- **+3** = `/list/` loaded a second time at each width, because the page reads its plan out of
  `localStorage` and `SEED_PLAN` has to be written before the read. One route, three widths, three
  extra loads. In the merged pass these are **shared**: `check-overflow` gets its look at `/list/`
  as it loads, before the seed, so the extra loads did not multiply.
- **+174** = the `about:blank` round trips in `navigate` — 58 `#fragment` routes × 3 widths, one
  extra load each, which is what stops a same-document move waiting out the 8-second load fallback.
  Unchanged by this ticket and unchanged by the merge.
- **2,337 `go()` calls, 2,511 navigations.** `checked` counts probes, so the printed
  `2334 page views` line is still a floor for the load count, and now it is printed twice — once by
  each question — for one set of loads.

The method reproduced on two routes, exactly as §13.5 did it: merged `gos: 9`, `check-touch` alone
`gos: 9`, `check-overflow` alone `gos: 6`.

## Every question still runnable alone — the exact commands

All in `logs/demos.log`, each with the exit code read from the command:

```
node scripts/check-overflow.mjs /aioli/                    # sideways scroll only     → exit 0
node scripts/check-touch.mjs /aioli/                       # tap targets only         → exit 0
node scripts/check-overflow.mjs --also touch /aioli/       # both, one traversal      → exit 0
node scripts/check-touch.mjs --also overflow /aioli/       # both, other way round    → exit 0
node scripts/check-overflow.mjs --shots shots/before /aioli/   # PNGs + hashes.txt    → exit 0
```

Each takes `--width`, `--root` and a list of routes; the demos ran every one of them with
`--root <this ticket's build>` on the single route `/aioli/`, three page views each.

**`--shots` on one route** wrote `375_aioli_.png`, `390_aioli_.png`, `768_aioli_.png` — `file` says
`PNG image data, 375 x 1841` for the first — and `hashes.txt` with one sha256 line per shot, then
printed `3 shots and their hashes in …`. The manifest is still withheld from a build that moved.

## The three widths, and which default was adopted

**`375,390,768` — `check-touch`'s default — is now `WIDTHS` in `scripts/browser.mjs`, and both
questions read that one list.** `check-overflow`'s old default of `375` was adopted by nobody: it
was never what the gate ran, because `package.json` passed the other two on the command line. The
list that was already true is the one kept, for the reason `3956ace` put it there — a reader
counting widths off the command line saw two and got three, and T-015-01 had to count navigations
to find the third. `package.json` no longer passes `--width` at all; the file says the widths.

768 in particular is not optional: it is the only width above `snug` (44rem), so it is the only one
that can catch the pinned ingredient column leaking onto a desktop. `check-touch` still says so out
loud when a caller narrows the widths past it — that warning now fires from the question's `start`
hook, before the walk.

## Exit codes 0, 1 and 2

| code | shown by | evidence |
| --- | --- | --- |
| **0** | every clean run above | 28 whole-site sweeps, `logs/index.tsv` |
| **1** | a real fault: a page carrying a 2000px `<div>` and a 12px `<a>` | `logs/demos.log` §4 |
| **2** | no browser, no build, an unknown question name | `logs/demos.log` §5 |
| **2** | the build moved mid-sweep | `logs/poison.log` |

**The fault run is the one worth reading**, because it shows both vocabularies surviving in one
pass and neither becoming less specific:

```
SCROLLS  375px  /aioli/  (2012px of content in a 375px window)
           <div> reaches 2012px
SHORT    375px  /aioli/  <a> is 12px, wants 44  "tiny link"
...
3 page views at 375px, 390px, 768px — 3 scroll sideways.
3 page views at 375px, 390px, 768px — 2 faults, 2 distinct. Each is printed once, on the first page it was seen.
exit=1
```

Each question also reports the same fault alone, at exit 1, and `SHORT` correctly appears only at
375 and 390 — above `snug` only claim 4 is being made, which is the behaviour before the merge.

**Exit 2 on a missing browser** — `CHROME_BIN=/nowhere/Google Chrome` — prints
`No browser at …. Set CHROME_BIN to one, or install Chrome.` followed by the whole `BY_HAND` block,
and exits 2. Same for a root that does not exist, and for `--also nonsense`
(`No question called "nonsense". There is overflow and touch.`).

## The build-moved guard still fires every hundred pages

`logs/poison.log`. A full 720-page copy of the build was swept, and one file inside it touched two
seconds in:

```
touched …/poison-root/aioli/index.html at +2s
  …100 pages

…/poison-root/ changed while this was reading it — a build running alongside, most likely.
Nothing above is evidence either way. Re-run against a build standing still.
exit=2 after 7.78s
```

**It stopped at 100 pages, 7.78 seconds in, on a walk that takes 75 to 134 seconds.** That is the
cadence T-015-03 bought, and a merged pass that asked at the end instead would have burned the
whole traversal. The sentence is byte-identical to the one both checkers used to print separately —
it is now written once, in `browser.mjs`.

## `--root`, and the isolated gate

`--root` is parsed in one place now (`options()`) and applies to whichever questions are asked, so
it works on both by construction. Every demo and every timed run above passed it.

**`npm run verify:mobile:isolated` completes at exit 0** against
`node_modules/.cache/tabular-recipes/dist-$LISA_TICKET_ID`: **135.12s, exit 0**, `2334 page views`
printed by each question. Its command is now one sweep rather than two.

## CI

`.github/workflows/ci.yml`'s `sweep` job is **byte-identical except for the header comment**: the
step is still `run: npm run verify:mobile`, whole and unpiped, so the exit code still comes from the
command rather than from a pipeline. `git diff` on the file shows two hunks and both are comment
lines. The comment now describes one pass asking both questions, and says what it was.

**The job itself was not observed running on a runner, and could not be from here** — see the
concerns below.

## How it is tested

- **`npm run verify` passes**, exit code from the command, not a pipeline: **6.02s, exit 0**
  (`logs/gate-verify.log`). Run after every source edit.
- **`npm run verify:mobile` passes**: **135.67s and 134.52s, both exit 0**, each with
  `2334 page views` printed twice — one set of loads, two answers.
- **`npm run verify:mobile:isolated` passes**: 135.12s, exit 0.
- **`package.json` parses** (`JSON.parse`) and `npm run` lists all five `//` comment keys.
- **Behaviour parity is shown rather than asserted**: identical page-view counts (2334) on every
  run before and after, identical fault vocabulary on a seeded fault, identical `notEvidence`
  sentence, identical exit codes, and a counted load tally equal to one sweep's.
- **Scope**: `git status --porcelain -- recipes/ src/` is **empty**. `git show --stat a02a001` lists
  exactly `scripts/browser.mjs`, `scripts/check-overflow.mjs`, `scripts/check-touch.mjs`,
  `package.json`, `.github/workflows/ci.yml`.

**What is not covered by an automated test**: nothing here is, and nothing here was before — these
scripts sit outside `npm run verify` on purpose, because they need a browser CI may not have. The
gate tests itself by running; that is why this ticket is 31 timed runs and 44 minutes of sweeping.

## What still concerns me

**1. The CI `sweep` job has not been seen green with this change.** The criterion says the job
passes. It cannot be exercised from inside the repository: the branch is **36 commits ahead of
`origin/ship-the-season`**, there is no open pull request, and `workflow_dispatch` needs the
workflow on a pushed ref — so observing it means pushing 36 commits of other tickets' work and
opening a PR, which is not this ticket's to do. What was done instead: the job's step commands are
unchanged (the diff is comments only), the browser step's shell was run verbatim locally
(`test -x "$CHROME_BIN"` then `--version` → `Google Chrome 151.0.7922.77`, exit 0), and
`npm run verify:mobile` — the job's one real command — was run whole and unpiped twice at exit 0.
**A reviewer who needs the runner's own word will have to open the PR.**

**2. The afternoon's machine drift is recorded, not explained.** Set B exists because the same
command doubled in cost against a byte-identical build. I showed what it is *not* — not the change,
not the collection, not the route count — but not what it *is*. The desktop browser at 100% of a
core is a hypothesis, not a measurement. Both sets are pasted so a reader can see the raw runs
either way, and the ratio agrees across them.

**3. One divergence in a failure path, stated because it is real.** If `check-touch`'s re-load of
`/list/` fails to hold its viewport, that page is dropped for the questions behind it — but a
question *in front* of it has already probed and counted the page. Alone, `check-touch` dropped the
page entirely. It only bites when `page.go()` fails on `/list/`, which is the "could not hold"
path, and it changes a count by at most 3 out of 2,334. Nothing in the runs above hit it.

**4. `check-overflow` alone now sweeps three widths where it used to sweep one.** That is the
adopted default and the ticket asked for one, but it means a habit — `node scripts/check-overflow.mjs
--shots shots/before` — now writes three PNGs per route instead of one. The header's usage block
says so, and `--width 375` is the one-line way back.

**5. `Cdp.send` was not touched, as instructed, and nothing here hung.** 31 whole-site sweeps — 28
timed plus 3 instrumented — 31 completions, exit codes read every time, no hang and nothing
restarted, on top of T-017-01's 18.
That is more evidence for T-017-03 about what the fault scales with, and no evidence that it is
fixed.

**6. A knowledge-base page was written outside this ticket's file set, at the operator's request,
and is deliberately left uncommitted.** `docs/knowledge/what-measuring-costs.md` — why a ticket like
this one spends fifteen minutes changing code and two hours measuring it, with this ticket's own
numbers and five things to do about it. The scope criterion allows only the five files above, so it
is **not** in `a02a001` and not in any commit; it sits untracked in the working tree for whoever
wants to own it. If it should land, it wants its own ticket.
