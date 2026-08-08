# T-015-03 — Research

What exists, where, and how it connects. No proposals; the argument is in `design.md`.

## 1. The three files this ticket owns

| file | lines | what it is |
| --- | --: | --- |
| `scripts/browser.mjs` | 243 | the shared plumbing: static server, Chrome launch, a small CDP client, one attached page |
| `scripts/check-overflow.mjs` | 197 | sweep 1 — does anything scroll sideways |
| `scripts/check-touch.mjs` | 324 | sweep 2 — is everything 44px, does the table tell the truth, does the pinned column stay narrow |

`package.json:20` is `verify:mobile`: `npm run build && node scripts/check-overflow.mjs --width
375,390,768 && node scripts/check-touch.mjs`. **T-015-02 holds `package.json`**, so the command line
that reaches these scripts is not this ticket's to change — only what the scripts do with it.

Nothing in `src/` imports any of the three; `astro build` never sees them. They are the only two
consumers of `browser.mjs`, and `scripts/measure-pages.mjs` does not use it (checked: it has no
import of `./browser.mjs`).

## 2. The path one page load takes

`check-overflow.mjs:129` and `check-touch.mjs:232` both call the same entry point, `page.go(url,
metrics)`, built in `browser.mjs:200-234` by `open()`:

```
go(url, metrics)                       browser.mjs:222
  send Emulation.setDeviceMetricsOverride           :223
  navigate(url)                                     :213-220
      new Promise: browser.on('Page.loadEventFired', done)   :215
                   setTimeout(done, 8000)                    :216
      send Page.navigate                                     :218
      await loaded                                           :219
  for tries in 0..4                                 :225
      send Emulation.setDeviceMetricsOverride       :226
      await sleep(120)                              :227
      if clientWidth === metrics.width → true       :228
  false                                             :230
```

Three facts about that shape, all of them established by T-015-01 rather than by reading:

- **The sleep at `:227` precedes the read at `:228`,** so no load can return before 120ms have
  elapsed, however early the override actually took.
- **Every load in two complete instrumented sweeps settled on the first try** — 2,133 of 2,133 and
  1,462 of 1,462, `tries` histogram `{"1": …}`, zero give-ups. The ladder has never been observed
  taking a second lap on this collection.
- **The sleep is 121.76 ms measured, 66.0% of a 184.37 ms load.** Across the pair's 4,263 counted
  loads that is 519.17s of 790.42s — `docs/knowledge/what-the-checks-cost.md` §6.

## 3. What the numbers are, and where they come from

`docs/knowledge/what-the-checks-cost.md` is T-015-01's output and is the authority; where it
disagrees with S-015 it wins, and its §9 lists every disagreement. The figures this ticket is
planned against:

| | measured |
| --- | --- |
| `check-overflow --width 375,390,768` | **393.89s** cold, **396.50s** warm, exit 0 |
| `check-touch` as shipped | *never completed in four attempts*, exit 143 |
| `check-touch`, instrumented copy | **396.53s**, exit 0, 2,133 loads |
| page loads across the pair | **4,263** (2,130 + 2,133), counted |
| one sleep | **121.76 ms** / **121.81 ms**, two independent runs |
| sleep share of the pair | **65.68%** |
| real navigate-and-probe work | **61.1 ms** of a 184.37 ms load |

The ticket's own framing — "roughly 85ms of each measured 205–220ms load is genuine" — is S-015's
arithmetic, which §9 corrects to 61.1ms of 184.37ms. **The conclusion is unchanged and sharpened:**
the rendering is real work, it is a third of a load, and it is not the target.

## 4. Defect 1 — the settle loop sleeps before it checks

`browser.mjs:225-229`. The comment at `:191-198` records why the ladder exists: an
`Emulation.setDeviceMetricsOverride` issued while a navigation is in flight is silently dropped, and
the page then measures itself at Chrome's 980px fallback — a phantom overflow. `go` returns false
when the override never held, and both checkers treat that as a fault and skip the page
(`check-overflow.mjs:130-132`, `check-touch.mjs:233-235`).

`navigate` awaits `Page.loadEventFired` before `go` starts asserting, so by the first assert the
navigation has usually committed — which is exactly why the histogram is all-ones. **The retries are
insurance against a case this corpus does not currently produce.** Nothing in the repository
exercises the second lap, and no test covers `go()` at all: `src/**/*.test.ts` is 21 files of
library and data tests, none of which import anything under `scripts/`.

The 8s fallback at `:216` is the one path that can return from `navigate` with a navigation still in
flight. That is the shape a page needing a retry would have.

## 5. Defect 2 — a listener leaked per navigation

`Cdp` (`browser.mjs:151-189`) keeps `watchers: Map<method, fn[]>`. `on()` at `:178-181` pushes;
**there is no `off`**. `navigate` at `:215` registers a fresh `Page.loadEventFired` closure on every
call and never removes it, and its 8s `setTimeout` at `:216` is never cleared.

After N navigations, one load event calls N closures. Each resolves an already-settled promise, so
nothing observable goes wrong — the cost is O(N) work per load event and O(N) retained closures,
growing across a run. Over 2,130 loads the last page's load event runs 2,130 callbacks. The
dispatch site is `:166`, iterating the live array.

The uncleared timers are 2,130 pending 8s `setTimeout`s per sweep; each holds its closure until it
fires, and each fires into a settled promise.

## 6. Defect 3 — the build guard admits defeat at the end

`watchBuild(dir)` (`browser.mjs:102-113`) records the newest mtime under the root at construction
and compares on demand. It is constructed at `check-overflow.mjs:108` / `check-touch.mjs:207`, and
`moved()` is called **once**, after the sweep, at `check-overflow.mjs:182` / `check-touch.mjs:307`.
On a poisoned run the whole sweep is paid before the verdict is thrown away.

The guard's value is entirely in its refusal: the comment at `:92-101` records two S-004 tickets
chasing a phantom overflow caused by a page served mid-build without its stylesheet. The message
*"dist/ changed while this was reading it"* is written out identically in both checkers and appears
in 12 work artifacts across 9 tickets. Its exit code is 2 — "could not look" — not 1.

`moved()` walks the tree with `readdirSync` + `statSync` per entry; the root is 710 HTML files plus
`_astro/`. Its cost per call has not been measured by anybody yet.

Both checkers already have a natural place to hang a periodic check: the `checked % 100 === 0`
progress line (`check-overflow.mjs:157`, `check-touch.mjs:254`), which prints every ~19s at today's
per-load cost.

## 7. Defect 4 — the third width nobody knew about

`check-touch.mjs:72` defaults `--width` to `'375,390'`. `:79` declares `const DESKTOP = 768` with the
comment *"Above `snug` the pinned column must be gone"*. `:228` iterates `[...widths, DESKTOP]`, so
the third width is appended regardless of what the caller asked for, and `package.json:20` passes no
`--width` at all. A reader counting widths from the command line sees two and gets three
(`what-the-checks-cost.md` §5 settled this by counting `go()` calls: 9 for 2 routes).

What the 768 pass buys, exactly: `:257-262` — if `width === DESKTOP`, check
`seen.table?.pinned === true` and `continue` past everything else. One boolean per page, and only on
pages that have a table.

Measured against the built tree: **685 of 710 pages contain `.table-scroll`** (`grep -rl table-scroll
dist --include='*.html' | wc -l`). `/list/` is not one of them. So 25 of the 710 loads at 768px
report nothing at all, and the other 685 report the computed `position` of `.cell--ingredient`,
which comes from one media-query rule in `src/styles/site.css` rendered by one component.

`narrow` at `:229` is `width <= 704` — 44rem, `snug` — and drives two other claims: the pinned-column
check in the other direction (`:287-292`) and, through the `width === DESKTOP` early `continue`, the
whole of the tap-target and table checks.

The `--hide-scrollbars` flag at `browser.mjs:128` applies to every width, so the 768 pass measures a
viewport no desktop user has — a desktop browser reserves scrollbar width. The ticket says record
it, do not fix it.

## 8. The two correctness findings, which are not this ticket's to fix

- **`/list/` has never been checked for sideways scroll in its real state.** `check-touch` seeds a
  plan into `localStorage` (`:99-102` `SEED_PLAN`, `:238-245` seed-then-reload) because the page is
  empty without one. `check-overflow.mjs` contains no `SEED`, no `localStorage`, no `/list` special
  case — verified by grep. It sweeps the largest page in the repository in its empty state.
- **`CHROME_BIN` must be a literal path.** `browser.mjs:24` reads it straight into `CHROME`, and both
  checkers gate on `existsSync(CHROME)` (`check-overflow.mjs:96`, `check-touch.mjs:195`) before
  exiting 2 with *"No browser at chromium"*. `spawn()` would have resolved a bare `chromium` on
  `PATH` perfectly well. Related, same function: the `mkdtemp` profile directory at `:118` is never
  removed, so every launch leaves a `b28-shot-*` directory in `$TMPDIR`.

`docs/gaps/README.md` is the recording place. It is 582 lines; the section this belongs beside is
**"What the checking costs, and what this season is not going to do about it"** (`:483-511`), which
T-015-01 wrote and which already carries the `Cdp.send` hang as *"one defect nobody has costed"*.

## 9. What else is standing in the same room

- **The hang.** `what-the-checks-cost.md` §7: three of nine full sweep attempts completed; the rest
  went silent at 0% CPU and were killed (exit 143). The cause is pinned exactly — `Cdp.send`
  (`:182-188`) has no timeout and nothing watches the socket for `close`, so one lost reply leaves
  every pending call unsettled. **The ticket's scope names three defects and this is not one of
  them**, and `docs/gaps/README.md:501-511` says the fourth-defect decision is the operator's. It is
  a live hazard for this ticket's own before/after measurements, not a thing to fix in it.
- **Verdict identity is a hard acceptance criterion.** Anything that changes the printed lines —
  including the `N page views at …` count — fails it. That constrains what "scope the 768 pass" can
  mean.
- **Other agents share this branch and this `dist/`.** A sweep reads `dist/` off disk and the guard
  fails a run that moves underneath it, so a before/after comparison run against the repository's
  live `dist/` is at the mercy of anyone running `npm run build`.

## 10. Constraints this ticket inherits

1. `package.json` is T-015-02's. The scripts must keep working under `--width 375,390,768` and under
   no `--width` at all.
2. The five-try ladder stays. The guard's message and its refusal to certify stay.
3. Verdicts identical before and after, proven by diffing full output of both sweeps on one build.
4. Wall clock before and after, exit code read from the command and not from a pipeline.
5. Nothing silently dropped; anything not fixed is recorded in `docs/gaps/README.md`.
6. Only `scripts/browser.mjs`, `scripts/check-overflow.mjs`, `scripts/check-touch.mjs`,
   `docs/gaps/README.md`, `docs/active/work/T-015-03/**`.
