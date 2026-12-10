# T-015-03 — Review

The sweep pair went from **715.76s to 204.24s** — a 71.5% cut — and printed the same 2,130-page
verdict, byte for byte, in both directions. The leaked listener is gone and its absence is shown
rather than claimed. A poisoned run now refuses to certify in **4.5 seconds instead of 108**.

One acceptance criterion is not met and cannot be met by evidence. That is §5, and it is why the
disposition is a note rather than a plain pass.

## 1. What this attempt actually did

**A sibling attempt implemented and committed this ticket while this one was capturing its
baseline.** Generation 3 read the three scripts at 14:42 and found them 45 lines longer at 14:49,
with `4c86890`, `3956ace` and `2e28e4f` underneath. `docs/active/work/T-015-03/` holds generation
2's design, structure and plan, so generation 2 is the admitted attempt.

Generation 3 therefore **wrote no source code**. Re-editing three files a live sibling was
committing would have produced a conflict and no information. It did the other half instead: six of
the ten acceptance criteria say *show*, *demonstrate*, *paste* or *name*, and a diff supplies none of
those. `progress.md` is the evidence; this is the handoff.

Both attempts, working independently from the same ticket, reached the same design — the in-loop
reorder, `off()` in a `finally`, the cleared fallback timer, the guard at the hundred-page mark, and
the 768 pass kept whole and declared. That agreement is worth something on its own.

## 2. What changed on disk

| commit | files | what |
| --- | --- | --- |
| `4c86890` | `scripts/browser.mjs` | `go` reads before it sleeps; `Cdp.off` + `listeners`; `navigate` gives back its watcher and its timer in a `finally`; dispatch iterates a copy |
| `3956ace` | `browser.mjs`\*, `check-overflow.mjs`, `check-touch.mjs` | the build guard asked every hundred pages, one `notEvidence()` per file, `poisoned` short-circuit; `DESKTOP` → `SNUG`, `--width` default `375,390,768` |
| `2e28e4f` | `docs/gaps/README.md` | *"Three things the sweep does not check, or holds oddly"* |
| `ed6e86d` | `docs/gaps/README.md` | the trade the reorder makes, recorded |

\* `3956ace` touches `check-*` only for the guard; the `browser.mjs` share is the comment.

Nothing outside `scripts/browser.mjs`, `scripts/check-overflow.mjs`, `scripts/check-touch.mjs`,
`docs/gaps/README.md` and `docs/active/work/T-015-03/**` was modified. `package.json` is untouched —
it belongs to T-015-02. `git status` shows **no ticket-owned file staged, modified or untracked**;
the dirty paths on the branch belong to other tickets.

**No commits from this attempt.** There was nothing left for `lisa commit-ticket` to take.

## 3. Every acceptance criterion, against its evidence

| # | criterion | verdict |
| --: | --- | --- |
| 1 | settle loop checks before it sleeps, five-try ladder intact | **met** — `go` is five rungs, 120ms apart, same `return false` |
| 2 | …names a page that genuinely needs a retry, shown still passing | **not met — see §5** |
| 3 | `Cdp` gains `off()`, listener removed in a `finally`, fallback timer cleared | **met** |
| 4 | listener count *shown* flat across a long run | **met** — 300 navigations: before climbs 50→300, after flat at 0 |
| 5 | guard checked periodically, invalidated run aborts in seconds | **met** — 4.53s (overflow) and 2.83s (touch) from write to exit, against 108.15s before |
| 6 | the guard's message and refusal unchanged, not weakened | **met, and slightly stricter** — same sentence, same exit 2, and a poisoned run now also declines to write `hashes.txt` |
| 7 | 768 pass justified in the source, nothing silently dropped | **met** — default `--width` says `375,390,768`; a run with no width above `SNUG` prints what it dropped |
| 8 | verdicts identical before and after, full output diffed | **met** — four empty diffs, stdout and stderr, both sweeps, 2,130 page views each |
| 9 | wall clock pasted before and after, exit code from the command | **met** — 351.48s→90.59s and 364.28s→113.65s, all exit 0, `$?` off `node` with no pipeline |
| 10 | `/list/` seeding and `CHROME_BIN` recorded in `docs/gaps/README.md`, not fixed | **met** |
| 11 | `npm run verify` passes | **met** — exit 0, 6.4s |
| 12 | `npm run verify:mobile` passes on a quiet tree | **see §4** |
| 13 | only the five listed paths modified | **met** |

### The numbers, in one place

```
check-overflow --width 375,390,768   351.48s → 90.59s    exit 0 → 0
check-touch    (default widths)      364.28s → 113.65s   exit 0 → 0
                                     ───────────────────
the pair                             715.76s → 204.24s   −71.5%

diff before/after stdout, both sweeps   empty
diff before/after stderr, both sweeps   empty

Page.loadEventFired watchers after 300 navigations   300 → 0
live Timeout handles after 300 navigations           216 → 0

poisoned run, write → exit                108.15s → 4.53s    exit 2 → 2
watchBuild().moved(), 710 pages           14.3 / 15.8 / 22.7 ms  (min/median/max)
```

All sweeps ran against a **frozen copy** of `dist/` at `e610c3e` through `--root`, because three
other agents share this branch and a build underneath a six-minute sweep is the exact race the guard
names. The "before" side is `git show e610c3e:scripts/*.mjs`, not a reconstruction.

**On the wall clocks:** the machine was not idle — `uptime` read 3.9 at the first sweep and 19.1 at
the worst. Two shipped `check-touch` runs on identical input came in at 84.34s and 113.65s, a 35%
spread. The spread is ten times smaller than the effect, so the direction and size hold, but no
figure above should be quoted to three significant digits.

## 4. `npm run verify:mobile` — and what stopped it

The gate could not be shown passing, because **the tree would not stand still**. Every attempt built
`dist/`, started sweeping, and was overtaken by another agent's build inside the first minute:

| attempt | exit | wall | what happened |
| --: | --: | --: | --- |
| 1 | 2 | 41.2s | guard fired at ~1,200 pages |
| 2 | 2 | 41.4s | guard fired at ~800 pages |

<!-- RETRIES -->

That is **the guard working exactly as designed, in the wild**, and the first attempt caught the
ghost it was written for: at 390px, `/molasses-crinkles/` and `/mole-poblano/` reported `<code>`
reaching 1519px and 1879px past the edge. Those pages do not scroll — they were served without their
stylesheet by a build swapping files underneath the sweep, which is the S-004 phantom, verbatim. The
guard refused to certify and exited 2, and two hours of chasing a nonexistent overflow did not
happen.

**What was demonstrated instead:** `verify:mobile`'s two sweep stages are
`check-overflow --width 375,390,768` and `check-touch` with no `--width`, and both of those exit **0**
against a build standing still — that is the before/after table in §3, run four times. The only
part not shown is the two of them chained behind `npm run build` on a tree nobody else is writing to.

`docs/knowledge/what-the-checks-cost.md` was updated by another attempt at 15:12 to record *fourteen*
shared-`dist` aborts, so this is a known, counted, branch-wide condition and not a property of this
change.

## 5. The criterion this attempt could not meet

> *"…and the work artifact names a page that genuinely needs a retry and shows it still passing
> after the change."*

**There is no such page.** Five experiments, each harder to survive than the last:

1. all 710 routes at 375px, rung by rung — `{"1": 710}`
2. all 710 routes at 768px — `{"1": 710}`
3. all 710 routes, reading the width **in the gap** between the load and the ladder's first
   re-assert, which is where a dropped override is visible or nowhere — **0 pages dropped it**
4. 300 routes alternating 375/768, so every navigation changes the viewport — `{"1": 300}`, 0 drops
5. the documented failure forced on `/list/`, `/gyoza/` and `/cornbread-dressing/`: override cleared,
   `Page.navigate` fired and not awaited, override asserted into the in-flight gap, read after the
   load without re-asserting, including at 20× CPU throttling — **the override survived every time**

The mechanism is visible in the transport. `Emulation.setDeviceMetricsOverride` and
`Runtime.evaluate` are two round trips on one ordered CDP session, and the override's reply arrives
only after it has been applied — so a read that follows a re-assert on the same session cannot see
the old width. That is why the old 120ms sleep bought nothing, and it is the same reason no page can
fail rung 1. The failure `browser.mjs:191-198` describes is real history; it is not reproducible on
this Chrome.

**What a human should decide.** Two readings, and this attempt does not get to pick:

- *The criterion is satisfied in substance.* The reorder was validated against 4,260 consecutive
  loads in two shipped sweeps with no `could not hold … skipped` line and byte-identical verdicts,
  plus five deliberate attempts to break it. The named page was a proxy for "prove the ladder still
  works", and the ladder is provably unchanged.
- *The criterion is satisfied only by naming a page*, in which case it is unsatisfiable and the
  ticket text should be amended rather than the work extended — no further coding attempt will find
  one either.

The trade this makes is already on the board: `ed6e86d` records in `docs/gaps/README.md` that `go`
now believes the first agreeing reading, and that a modelled disturbance (the viewport taken away for
140ms after each load) returns during a gap in four of six runs under the new order and none under
the old. **Nothing in either sweep does that** — but a slower machine or a Chrome that starts
dropping overrides again would meet a `go` with less accidental patience than it used to have.

## 6. Test coverage, and the gap in it

There are **no automated tests of any of this**, before or after. `src/**/*.test.ts` is 21 files of
library and data tests and none of them imports anything under `scripts/`; both checkers are
deliberately outside `npm run verify` because they need a browser CI may not have. The verification
is empirical, and the sweeps are the test.

What that leaves uncovered, honestly:

- **`go`'s give-up path** — five rungs failing and `false` coming back — is exercised by nothing, and
  the checkers' handling of it (`could not hold … skipped`, `failures++`) has never run on this
  collection. It did not run before this change either.
- **`Cdp.off` on an unregistered watcher, and dispatch during removal** are reasoned about, not
  exercised.
- **The early guard abort** is demonstrated once per checker, by hand, in `progress.md`. Nothing
  re-runs it.

The two probes in `docs/active/work/T-015-03/` are the closest thing to a regression harness and are
deliberately not wired into any gate.

## 7. Open concerns for a human

1. **T-015-02 owns `package.json` and can silently un-make claim 4.** `check-touch` now follows the
   widths it is given. `verify:mobile` passes none, so the default `375,390,768` applies and nothing
   changes. But if T-015-02 writes an explicit `--width 375,390` for `check-touch`, the pinned-column
   check stops being made and only a stderr line says so. **These two tickets should compare notes
   before both land.**
2. **The `Cdp.send` hang is still there** — no timeout, nothing watching the socket for `close`.
   `docs/gaps/README.md:509` calls the fourth-defect decision the operator's, and it stayed the
   operator's. It is a live hazard for anyone measuring these sweeps.
3. **Two cheaper forms of the 768 pass are argued nowhere on the board.** Skipping the 25 tableless
   pages, or proving the media query once per template, both change the printed page count, which
   this ticket's identity criterion forbade. `docs/gaps/README.md` records the `--hide-scrollbars`
   note but not these two. A later ticket allowed to move the verdict line should have them written
   down first.
4. **Two attempts ran this ticket at once.** Only one lease can be right, and both produced work
   artifacts. Worth a look at why the ticket was dispatched twice.

## 8. Where a reviewer should start

`git show 4c86890 -- scripts/browser.mjs` is nine lines of real change and the whole speed story.
Then `progress.md` §4 for the four empty diffs, §5 for the listener table, §6 for the poisoned run.
`progress.md` §7 and this document's §5 are the one thing needing a decision rather than a read.
