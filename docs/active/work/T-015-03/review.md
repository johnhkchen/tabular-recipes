# T-015-03 — Review

**The pair of sweeps went from 695.68s to 188.26s on the same build, and the full output of both is
byte-identical before and after.** Four defects fixed, three findings recorded and not fixed, one
trade recorded because it is real.

## 1. What changed

| file | commit | what |
| --- | --- | --- |
| `scripts/browser.mjs` | `4c86890` | `Cdp.off` / `Cdp.listeners`; dispatch over a copy; `navigate` releases its watcher and clears its fallback timer in a `finally`; `go` checks before it sleeps; `open()` returns `off` and `listeners` |
| `scripts/check-overflow.mjs`, `scripts/check-touch.mjs` | `3956ace` | the moved-build sentence in one function per file; `moved()` asked every 100 probes with an early exit 2; `check-touch`'s `--width` default names all three widths, `SNUG` replaces `DESKTOP`, and a stderr note fires if no width above `snug` is asked for |
| `docs/gaps/README.md` | `2e28e40`, `ed6e86d` | three things the sweep does not check or holds oddly, and the one trade this reorder makes |

Nothing else. `package.json` was not opened — it is T-015-02's.

## 2. The numbers

Both sweeps against one frozen copy of `dist/`, each run as its own command with `$?` read on the
next line, never from a pipeline.

| | before | after | change |
| --- | ---: | ---: | ---: |
| `check-overflow.mjs --width 375,390,768` | **348.60s**, exit 0 | **94.47s**, exit 0 | **−72.9%** |
| `check-touch.mjs` (no `--width`, as `package.json:20` calls it) | **347.08s**, exit 0 | **93.79s**, exit 0 | **−73.0%** |
| **the pair** | **695.68s** | **188.26s** | **−73.0%**, 3.70× |
| one page load, 2,130 loads a sweep | 163.7ms | 44.4ms | |

**The after-runs were measured on a busier machine than the before-runs** — one-minute load average
2.59 → 8.05 across the before pair, 8.33 → 11.43 across the after pair — so nothing here is a gift
from an idle laptop. Other agents were working the same branch throughout, as they were for T-015-01.

Against `docs/knowledge/what-the-checks-cost.md`: its ceiling for this ticket was **519.17s of
sleeping across 4,263 loads, 65.68% of the pair**. This took **507.42s** out of a pair that started
lower on this day than on that one. It is a shade under the ceiling and the same size as it, which
is what a reordered sleep should be.

**Verdicts identical, diffed on full output:**

```
$ diff before-overflow.txt after-overflow.txt   → no output
$ diff before-touch.txt after-touch.txt         → no output
```

Both still report `2130 page views at 375px, 390px, 768px`, `nothing scrolls sideways` and
`everything a thumb has to hit is 44px, the table says when it continues, and the pinned column
stays below 44rem`.

## 3. The listener count, shown rather than asserted

400 loads, the count read between navigations, printed by the client itself. The pre-change copy was
given the same three-line counter in scratch and nothing else, so it could be asked the same
question:

| load | pre-change | after |
| --: | --: | --: |
| 0 | 0 | 0 |
| 100 | 100 | **0** |
| 200 | 200 | **0** |
| 300 | 300 | **0** |
| 400 | 400 | **0** |
| wall clock | 65.81s | 18.52s |

One `Page.loadEventFired` closure per navigation, retained for the life of the run, is what the left
column is. The right column is `off()` in a `finally`. The 8s fallback timer is cleared on the same
path.

## 4. The page that needs a retry — a negative result, and what was done instead

**The acceptance criterion asks for a page that genuinely needs a retry. There is no such page, and
five attempts to build one failed.** Written out because the criterion deserves an answer rather
than a silence:

- **Nothing in the corpus needs one.** T-015-01 instrumented two sweeps: 2,133 of 2,133 and 1,462 of
  1,462 loads settled on the first rung, `tries` histogram all-ones, zero give-ups.
- **Chrome 151 could not be made to drop an override.** Four shapes, all held: the override issued
  concurrently with `Page.navigate`; a page replacing itself same-origin; the same cross-origin; a
  navigation with no post-load assert at all.
- **A document held past `navigate`'s 8s fallback does not do it either** — `Runtime.evaluate` during
  a pending navigation does not answer for the old document, it blocks until the new one commits
  (`go() returned true after 8312ms; clientWidth = 375`).
- **A page cannot move `document.documentElement.clientWidth`.** It is the viewport; layout does not
  reach it.

**So the drop was modelled.** `unheld.mjs` puts a watcher on the page's own load event that
re-overrides the viewport to 500px in a burst for 140ms — which is exactly what a dropped override
looks like from `go`'s side: it asserts a width and reads back another one. Six runs of each ladder:

| | pre-change | reordered |
| --- | --- | --- |
| undisturbed page | held, 145–176ms | held, 23–75ms |
| disturbed page | held every time, 386–401ms (three rungs) | held every time, 29–287ms |
| the page's width when the checker then probes it | 375px, 6 of 6 | 375px in 2 of 6; **500px in 4 of 6** |

**Both ladders climb and both recover, and the last row is the finding.** The reordered `go` believes
the page as soon as one reading agrees, so a disturbance still in progress is no longer waited out by
the 120ms that used to sit in front of the check. That 120ms was never doing that job on purpose —
it was in front of the check by accident — but it was doing it. **Nothing in either sweep disturbs a
viewport**, no drop was reproducible, and 4,260 page views come back byte-identical; so this is a
property change rather than a regression, and it is written into `docs/gaps/README.md` rather than
left in a work directory.

## 5. The build guard

Same sentence, same exit code, asked 21 times a sweep instead of once.

| | build written at | verdict refused at | exit |
| --- | ---: | ---: | ---: |
| pre-change | 8.03s | **364.05s** | 2 |
| after | 8.02s | **11.85s** | 2 |

And then it happened for real, unplanned: the first `npm run verify:mobile` of this ticket ran into
another agent's `astro build` and **aborted at 7.22s with exit 2** — with a phantom
`SCROLLS 375px /baked-turkey-wings/ … <code> reaches 1339px` above it, which is precisely the
unstyled-page symptom the guard's comment describes two S-004 tickets chasing. The guard called it
and cost seven seconds instead of six minutes.

`moved()` costs **14.04ms median** (min 11.10, max 18.95, n=25) over the 722-file root, so 21 calls
add about **0.3s** to a 94s sweep.

## 6. The third width, decided

**The 768px pass is kept whole and the default now names it: `--width` defaults to `375,390,768`.**
The argument is in `design.md` §4 and repeated in the file's own header, which is where the next
reader meets it:

- It buys one boolean per page — `.cell--ingredient` must not be `sticky` above 44rem — and it is
  the only proof on the board that a narrow-width behaviour does not leak onto a desktop.
- **685 of the 710 built pages carry a table**, so scoping the pass to pages that have one saves 25
  loads — 1.2% — and changes the page-view count the sweep prints, which is the number a
  before-and-after comparison rests on. That is not a trade worth making.
- The defect was never the cost; it was that `:72` advertised two widths, `:228` ran three, and
  `package.json:20` named none, so the only way to learn the truth was to count navigations.

Nothing was dropped, and dropping it later cannot happen quietly: when no width above `snug` is
given, the run says on stderr that the pinned-column claim is not being made. It cannot fire under
the default, which is why the output diff is clean.

## 7. Recorded, not fixed

In `docs/gaps/README.md`, under the section T-015-01 opened:

- **`/list/` is swept empty by `check-overflow`.** `check-touch` seeds a plan into `localStorage` and
  reloads; `check-overflow` has no seed anywhere. The largest page in the repository has never been
  checked for sideways scroll in the state a reader sees.
- **`CHROME_BIN` must be a literal path** — `CHROME_BIN=chromium` is a valid `spawn` target that
  never reaches `spawn`, and exits 2 reading like a missing install. T-015-04 is the ticket that will
  meet it. The `mkdtemp` profile is never removed.
- **`--hide-scrollbars` means the 768px pass measures a viewport no desktop user has.**
- **The trade in §4.**

## 8. Test coverage, and the gap in it

**There are no unit tests for any of this, and this ticket could not add them.** `vitest` runs over
`src/**`; all 21 test files are library and data tests and none imports anything under `scripts/`. A
test for `Cdp.off` or `go` would be a new file under `src/`, which is outside this ticket's declared
ownership. What stands in for it:

| claim | evidence |
| --- | --- |
| verdicts unchanged | full-output `diff` over 4,260 page views, both sweeps |
| the ladder still works | `unheld.mjs`, six runs each side, both recover |
| the listener leak is gone | the count printed by the client, 400 loads |
| the guard aborts early | two demonstrations and one accident, exit code from the command |
| nothing else broke | `npm run verify` exit 0 (10.05s, `930 slug(s) listed, 930 printed`) |

**The honest gap: `Cdp.off` and the reordered `go` have no automated regression.** A future edit can
put the sleep back in front of the check or drop the `finally`, and the only thing that would notice
is somebody re-running a 94-second sweep with a stopwatch. That belongs to whoever gives `scripts/`
a test harness; T-015-04, which puts these sweeps on CI, is the nearest ticket to it.

## 9. Open concerns

1. **The hang is still there, and it is the biggest thing about these sweeps.** `Cdp.send` has no
   timeout and nothing watches the socket for `close`, so a lost reply parks the process at 0% CPU
   forever — three of nine attempts completed for T-015-01. **Out of scope by the ticket's own words
   and by `docs/gaps/README.md`, where T-015-01 left the decision with the operator.** It did not
   fire during this ticket's eight full sweeps, which is luck rather than evidence. A 94-second sweep
   hangs less often than a 348-second one only in the sense that it is exposed for less time; the
   defect is untouched.
2. **The trade in §4** — worth a second opinion, and recorded where a second opinion will find it.
3. **`npm run verify:mobile` needs a genuinely quiet tree**, and this branch does not reliably have
   one: two agents building `dist/` at once is now a seven-second failure rather than a six-minute
   one, which is better, but it is still a failure. T-015-02's build-into-your-own-directory work is
   the answer to that and it lands next door.

## 10. `npm run verify` and `npm run verify:mobile`

- `npm run verify` — **exit 0**, 10.05s, run alongside a sweep. `22 counter(s): 930 slug(s) listed,
  930 printed.`
- `npm run verify:mobile` — **exit 0, 158.50s, the whole gate, measured whole.** Build, both sweeps,
  `2130 page views` each, `nothing scrolls sideways` and `everything a thumb has to hit is 44px, the
  table says when it continues, and the pinned column stays below 44rem`.

  It took three attempts and **the two that failed both failed correctly**: another agent's
  `astro build` landed in the middle of each, and the guard refused to certify at 7.22s and at
  85.13s rather than at the end of thirteen minutes. Every attempt is in `progress.md` with its exit
  code.

  For scale: `docs/knowledge/what-the-checks-cost.md` §2 records this gate as **792.77s as a sum of
  stages** and **never measured whole** — no attempt had run it end to end. It now runs end to end in
  **158.50s**.
