# What the checks cost

**Read this before you plan work against either gate.** `npm run verify` costs **6.55 seconds**.
The two sweeps behind `npm run verify:mobile` cost **393.89s** and **396.53s** — **792.77s for the
gate**, about thirteen minutes, a ratio of roughly **1 to 121**. **Two thirds of that is one line
of code sleeping.**

And the gate is worse than slow: **`npm run verify:mobile` has never once been observed to run to
completion.** Across nine full sweep attempts on this machine, three finished. The other six went
silent and had to be killed — §7.

Measured on 7 August 2026 against 685 recipes and 710 built pages. Every figure here was taken by
running the command, with its exit code read from the command itself rather than from a pipeline.
The raw outputs are in `docs/active/work/T-015-01/measurements.md`. Where a figure here disagrees
with the one S-015 was argued from, **the figure here is the one that was measured on this
machine**, and §9 names every disagreement.

---

## 1. The machine these numbers came from

| | |
| --- | --- |
| Hardware | `Mac17,2` — Apple silicon, `arm64` T8142, **10 cores**, **24 GiB** |
| OS | macOS **26.5.2** (build 25F84), Darwin 25.5.0 |
| Node | **v24.18.1** |
| Vitest | **4.1.10** |
| Chrome | **151.0.7922.77** (`HeadlessChrome/151.0.0.0`) |
| One-minute load average across the timed stages | **1.17 – 4.69** |

**The machine was not idle, and that is not an apology.** Other coding agents were working the same
board throughout. The load average was recorded immediately before and immediately after every
stage rather than averaged into a single figure, because on this machine load is the largest source
of variance: the same five `verify` stages came in at 7.01s at load 1.5 and 7.91s at load up to
4.69.

**Cold** here means what a fresh clone has — `dist/`, `.astro/`, `node_modules/.vite` and
`src/generated/` removed. All four are gitignored, so nothing tracked is touched, and it is the
state CI actually runs in. **Warm** means the same command run again immediately with all four
present. Because `verify` builds and `verify:mobile` builds again, the derived paths are cleared
**twice** in a cold pass — once before `verify`, once before `verify:mobile` — rather than
reporting the second build as cold when it is not.

**§10 is the part that travels.** Seconds on this laptop are not seconds anywhere else; the
per-unit ratios are.

---

## 2. The cost table

Each stage run as its own command, output redirected, `$?` read on the next line. No pipelines
anywhere: a pipeline reports its last stage's status, which is how T-010-03 once certified an
aborted sweep as green.

### `npm run verify` — five stages, and it is not the problem

| stage | cold | warm | exit |
| --- | ---: | ---: | ---: |
| `npm run check` → `check-recipes.mjs` | 0.58s | 0.58s | 0 |
| `npm run recipes` → `parse-recipes.mjs` | 0.56s | 0.56s | 0 |
| `vitest run` | 3.92s | 4.52s | 0 |
| `astro build` | 1.91s | 2.21s | 0 |
| `node scripts/check-menus.mjs` | 0.04s | 0.04s | 0 |
| **sum of stages** | **7.01s** | **7.91s** | |
| **`npm run verify` measured whole** | | **6.55s** | **0** |

**The stages do not add up to the pipeline, and the figures are not adjusted to make them.** The
warm stages sum to 7.91s against a 6.55s pipeline — the parts are **1.36s slower than the whole**.
The cause is in the invocation, not the work: `package.json:19` runs `vitest` and `astro` straight
off `node_modules/.bin`, while the stage harness ran `npx vitest run` and `npx astro build`, and
`npx` resolves the binary before handing over. Two `npx` invocations at roughly 0.7s each is the
gap. **Quote the 6.55s pipeline figure, and treat ±1.4s as this gate's noise floor.**

### `npm run verify:mobile` — three stages, and two of them do not reliably return

| stage | cold | warm | exit | attempts → completions |
| --- | ---: | ---: | ---: | --- |
| `npm run build` | 2.35s | 2.43s | 0 | 2 → 2 |
| `check-overflow --width 375,390,768` | **393.89s** | **396.50s** | 0 | 4 → 2 |
| `check-touch`, as shipped | *no completed run* | *no completed run* | 143 | 4 → 0 |
| `check-touch`, instrumented copy, same `dist/` | | **396.53s** | **0** | 1 → 1 |
| **sum of the three measured stages** | | **792.77s** | | |
| **`npm run verify:mobile` measured whole** | — | *never measured whole* | — | 0 completions |

**792.77s is a sum of stages, not a pipeline reading, and it is labelled that way because the
pipeline has never finished.** Read it as the gate's cost when it works, not as a number anybody
has watched a clock produce.

One caveat on the `check-touch` figure, stated rather than buried: **the run that completed was an
instrumented copy**, differing from the shipped script only by counters — `performance.now()` calls
around the sleep, the navigation and the two evaluates. Its own tally accounts for **99.17%** of its
wall clock, so the counters are not hiding anything. It swept the repository's real `dist/` through
`--root`, read-only.

**The two sweeps cost almost exactly the same, and cold and warm barely differ either.**
`check-overflow` came in at 393.89s cold and 396.50s warm; `check-touch` at 396.53s. Over 2,130 and
2,133 loads that is **184.92, 186.15 and 185.90 ms per page load** — a spread of 0.7%. A sweep reads
a finished build off disk, so there is almost nothing for a warm cache to help with; **cold and warm
is a real distinction for `verify` and very nearly a meaningless one for the sweeps.**

So whatever is true of one sweep is true of the other, which is worth knowing before optimising
either of them separately. The four killed `check-touch` runs corroborate the rate from a third
direction: they reached 1,700, 1,900 and 1,900 probes at about 186 ms per load before going silent.

---

## 3. What it costs per unit

The units, each established by counting rather than by reading source:

| unit | count | how it was counted |
| --- | --: | --- |
| recipe files | **685** | `find recipes -name '*.cook' \| wc -l`, and `src/generated/recipes.json` is a JSON array of 685 |
| built pages | **710** | `find dist -name '*.html' -not -path '*/_astro/*' \| wc -l`, and `astro build` says `710 page(s) built` |
| tests | **1,229** in 21 files | `vitest` says `Test Files 21 passed (21)` / `Tests 1229 passed (1229)` |
| menu slugs | **930** across 22 counters | `check-menus` says `22 counter(s): 930 slug(s) listed, 930 printed.` |
| page loads across both sweeps | **4,263** | `go()` calls counted by instrumentation, 2,130 + 2,133 — §5 |

Dividing the cold stage times through:

| stage | per unit |
| --- | --- |
| `check-recipes` | **0.85 ms** per `.cook` file |
| `parse-recipes` | **0.82 ms** per recipe |
| `vitest run` | **3.19 ms** per test — 187 ms per test file |
| `astro build` | **2.69 ms** per built page |
| `check-menus` | **0.04 ms** per slug |
| a sweep page load | **184.92 ms** (`check-overflow`) and **185.90 ms** (`check-touch`) |

**The comparison that explains the whole gate.** `astro build` renders a page in **2.69 ms**. A
sweep loads that same page in **184.92 ms** — **69× more expensive per page than building it was**.
Everything in `verify` is priced in milliseconds per thing; the sweep is priced in fifths of a
second per page view, and it takes three views of every page, twice over.

---

## 4. Nobody should divide a saving by 227

**The collection is 685 recipes.** 227 is a filter result that has been mistaken for a corpus size.
It comes from `docs/gaps/filter.md:57`, the `standing ≤ 15` row of the dial table, which reads
**227 pass · 42 fail · 416 we can't say** — and 227 + 42 + 416 = **685**. The total is in the same
table as the fraction.

Anything that divides a per-recipe cost by 227 overstates it **3.0×**.

---

## 5. How many pages the sweeps actually load

Counted by instrumenting `go()` in a scratch copy and tallying calls, not by multiplying widths by
pages.

**`check-overflow` sweeps the three widths it is given.** `check-overflow.mjs:42` defaults `--width`
to `375` and `:121` iterates exactly the list it was passed; `package.json:20` passes
`--width 375,390,768`. Its own last line on the run that completed: `2130 page views at 375px,
390px, 768px`.

**`check-touch` sweeps three widths from a default that names two, and it is passed none.**
`check-touch.mjs:72` defaults `--width` to `375,390`; `:79` declares `const DESKTOP = 768`; `:228`
iterates `[...widths, DESKTOP]`; and `package.json:20` passes it no `--width` at all. **A reader
counting widths off the command line sees a two-item default and misses the third.**

It also loads more pages than it reports. `check-touch.mjs:237-245` loads `/list/` a second time at
each width, because the page reads its plan out of `localStorage` and the seed has to be in place
before the read. There is exactly one `/list` route in `dist/`. And `checked` counts *probes*, not
navigations, in both scripts — so the printed "N page views" line is a **floor** for the load count,
not the load count.

Both facts were settled by counting rather than by reading the source. An instrumented
`check-touch` given two routes and no `--width` reported `6 page views at 375px, 390px, 768px` and
tallied **9 `go()` calls** — three widths confirmed, and exactly one extra load per width for
`/list/`:

| sweep | widths | routes | probes reported | **page loads** | how the load count was established |
| --- | --: | --: | --: | --: | --- |
| `check-overflow` | 3 | 710 | 2,130 | **2,130** | the completed run's own line, and an instrumented `go()` tally that agrees |
| `check-touch` | 3 | 710 | 2,130 | **2,133** | a **complete** instrumented run: `gos: 2133` against `2130 page views` printed |
| **the pair** | | | 4,260 | **4,263** | |

**Both figures are counted, not derived.** The three extra loads in `check-touch` are the gap
between what it reports and what it does — it says `2130 page views` and performs 2,133. And
**4,263 is the figure S-015 used**, which is the one number in the story that survives contact with
a counter unchanged.

---

## 6. The 120ms settle, measured

`scripts/browser.mjs:222-231`:

```js
const go = async (url, metrics) => {
  await send('Emulation.setDeviceMetricsOverride', metrics);
  await navigate(url);
  for (let tries = 0; tries < 5; tries++) {
    await send('Emulation.setDeviceMetricsOverride', metrics);
    await new Promise((r) => setTimeout(r, 120));      // :227
    if ((await evaluate('document.documentElement.clientWidth')) === metrics.width) return true;
  }
  return false;
};
```

**The sleep is at `:227` and the check at `:228`, so the loop cannot reach its check before the
first sleep has elapsed.** Every successful load pays at least one full sleep whether or not the
override had already taken.

Measured rather than multiplied, by counting and timing inside a scratch copy of `go()`:

| what | `check-touch`, one complete run | `check-overflow`, partial |
| --- | --- | --- |
| loads (`go()` calls) | **2,133** — the whole sweep | 1,462 complete before it hung on its 1,463rd |
| sleeps | **2,133 — one per load, exactly** | 1,463 for 1,463 |
| time per sleep | **121.76 ms** | 121.81 ms |
| tries histogram | `{"1": 2133}` | `{"1": 1462}` |
| gave up | **0** | 0 |
| the command's wall clock | **396.53 s** | — (killed) |
| **sleep as a share of that wall clock** | **65.50%** | — |

**Every page settled on its first attempt — 2,133 of 2,133, and 1,462 of 1,462.** Nothing ever
reached a second pass and nothing ever gave up. That is what makes the arithmetic safe in *shape*:
sleeps and page loads are the same number. Both the per-sleep cost and its share are nonetheless
larger than S-015 assumed. A third, independent 9-load subset run agrees at **121.73 ms**.

**65.50% is a single-run measurement**, not a ratio assembled from two places: 259.71 seconds spent
inside `setTimeout` out of the 396.53 seconds that command took. Measured against the sweep's own
in-process clock, which excludes about three seconds of Node startup, it is 66.04%. Applying
`check-overflow`'s measured per-sleep cost to its 2,130 counted loads puts that sweep at **65.87%**
of its 393.89s — the same answer arrived at from the other sweep.

Where a single page load goes, from the complete `check-touch` run, against its in-process clock:

| part of one page load | measured | share |
| --- | ---: | ---: |
| `setTimeout(…, 120)` at `:227` | **121.76 ms** | **66.0%** |
| `Page.navigate` and its load event | 59.28 ms | 32.2% |
| the settle loop's `clientWidth` read | 0.83 ms | 0.5% |
| the checker's own probe | 0.97 ms | 0.5% |
| unaccounted — the two override sends and loop overhead | 1.53 ms | 0.8% |
| **one page load** | **184.37 ms** | |

Across the **4,263** counted loads of the pair that is **519.17 seconds spent inside `setTimeout`**,
against **790.42 seconds** of measured sweep — **65.68% of the pair**. Every term in that is
measured or counted; none of it is 4,263 × 120.

**This is a ceiling on T-015-03, not a prediction of it.** Reordering the loop so the check runs
before the first sleep would save the sleeps that were never needed. What that turns out to be is
that ticket's measurement, and this page does not guess it.

---

## 7. The sweeps do not reliably finish, and that is the largest finding here

**Three of nine full sweep attempts completed.** Every failure looked the same: the process goes
silent, sits at **0.0% CPU**, and never exits. It is not slowness — a live sweep prints
`  …N pages` every 100 pages, about every 19 seconds — so each hung run had to be killed, and the
exit code recorded is 143.

| attempt | sweep | outcome |
| --: | --- | --- |
| 1 | cold `check-overflow` | **completed**, 393.89s, exit 0 |
| 2 | cold `check-touch` | hung at probe ~459 of 2,130; killed at 511.81s |
| 3 | warm `check-overflow` | hung at ~1,500; killed at 547.56s |
| 4 | instrumented `check-overflow` | hung on load **1,463**; killed at 989.66s |
| 5 | warm `check-touch` | hung at ~1,700; killed at 435.19s |
| 6 | warm `check-touch` | hung at ~1,900; killed at 473.87s |
| 7 | warm `check-touch` | hung at ~1,900; killed at 479.08s |
| 8 | instrumented `check-touch` | **completed**, 396.53s, exit 0, all 2,133 loads |
| 9 | warm `check-overflow` | **completed**, 396.50s, exit 0 |

Two further runs were killed by the operator rather than by the defect and are excluded from that
tally rather than counted against the sweep.

**Neither checker is the culprit and neither is safe.** Both completed once and both hung; they
share `browser.mjs`, which is where the fault lives. The hang points — 459, 1,463, ~1,500, ~1,700,
~1,900, ~1,900 — are spread across the run rather than clustered at one route, so it is not a page
that breaks it. Roughly one attempt in three finished. **`check-touch` as shipped is the worst of
it: four attempts, none finished.**

**The instrumented run names the exact call that hangs.** Its tally at the moment of the kill reads
`gos: 1463, navs: 1463, sleeps: 1463, settleChecks: 1462`. So load 1,463 navigated, re-asserted its
override and slept — and then the `evaluate('document.documentElement.clientWidth')` on the next
line never came back.

That is `Cdp.send`, `scripts/browser.mjs:182-188`. It stores `{ok, fail}` in `this.waiting` and
settles only when a reply carrying the same id arrives. **There is no timeout**, and nothing watches
the socket for `close` or `error` after the opening handshake — `Cdp.connect` (`:170-177`) attaches
an `error` listener `{once: true}` for the connect only. So a CDP socket that goes away mid-run
leaves every pending and every future `send()` permanently unsettled: the event loop empties and
the process sits there. Diagnosed live on attempt 2, `lsof` showed the node process holding exactly
one TCP entry — its own static file server — and **no connection to Chrome's debugging port at
all**, while Chrome itself was alive and answering HTTP.

`navigate` (`:213-220`) has an 8s `setTimeout` fallback, so a lost *load event* cannot hang a run.
`evaluate` and the two `Emulation.setDeviceMetricsOverride` calls in `go()` have no fallback at all.

**This defect is not in S-015's list.** That story names three — the 120ms sleep, the leaked
`Page.loadEventFired` listener at `:215`, and the late build-moved check — and T-015-03 is scoped to
those three. A gate that does not terminate is a larger problem than a gate that is slow, and
nothing currently owns it.

Worth keeping alongside it, because it shows the failure is specifically *silent* failure: when the
browser goes away in a way the client **notices**, the checker behaves correctly — it exits 2 with
`Could not finish: {"code":-32001,…}` and prints the by-hand instructions. The hang is the case
where nothing notices.

### Closing note, 9 August 2026 — T-017-03: this is now an exit 2 with a sentence

**Nothing above this line has been edited.** The nine attempts, the hang points, the instrumented
tally and the `lsof` diagnosis are as they were taken on 7 August, and they are why the change
below has the shape it has. What follows is what happens now instead of a hang.

**Every `Cdp.send()` settles.** Four ways rather than one: a reply carrying its id, a CDP error
carrying its id, the socket closing or erroring, or its own budget. And the socket is watched for
`close` and `error` **for its whole life** rather than only during the opening handshake, so one
lost socket rejects every pending send at once and refuses every later one without sending it —
rather than leaving each to wait out a budget for a reply nothing is going to send.

**The budget is 10 seconds, and 30 for `Page.captureScreenshot`, measured rather than picked.** Two
full instrumented sweeps timed every send — 14,197 without `--shots` and 16,531 with — and the
slowest legitimate call in either was **544.51 ms**, the one `Target.attachToTarget` that opens the
page. `Runtime.evaluate` peaked at **34.02 ms** across 7,009 calls, `Page.navigate` at **18.00 ms**
across 2,511, and `Page.captureScreenshot` at **201.01 ms** across 2,334 shots of the longest
documents in the collection. Ten seconds is 18× the slowest call ever observed.

**Reproduced against a real disappearance rather than a mock**, both runs on this ticket's own
build, exit code read from the command:

| what happened to the browser | before | after |
| --- | --- | --- |
| killed 20s into a sweep | **hung** — still running 90 seconds later, and killed from outside | **exit 2, 8.00s after the kill**: `Could not finish: Emulation.setDeviceMetricsOverride was not sent: the browser's DevTools socket errored — /nixtamalised-masa/ at 375px, page view 515 of 2334`, then `BY_HAND` |
| frozen with `SIGSTOP`, socket left open | nothing could have ended it | **exit 2, 17.99s after the freeze**: `Could not finish: Emulation.setDeviceMetricsOverride did not answer within 10s — /muhammara/ at 375px, page view 501 of 2334` |

The 8.00 seconds is not a new wait: it is `navigate`'s existing 8-second load fallback, which is
what ends the gap between a `Page.navigate` reply and a load event that is never coming. It stays,
for the reason this section already gives — a lost load event cannot hang a run.

**What this does not do is say why the socket goes.** The question §7 asks — what took the
connection away while Chrome was alive and answering HTTP — is still open, and there is no retry
and no reconnect, because a reconnect turns a diagnosable failure into an intermittent one. What
changed is the price of the answer: ten seconds and a sentence naming the call, the route and the
page number, instead of an hour and nothing.

---

## 8. Running only the tests a change can affect does not work here

Reproduced, not argued. In a `git clone --local` of this repository with `node_modules` symlinked
in, `recipes/soups/avgolemono.cook:15` was changed from `~{3%min}` to `~{300%min}` and
`node scripts/parse-recipes.mjs` rerun. The tree is genuinely broken and git can genuinely see the
file move — `git status` in the clone reports `M recipes/soups/avgolemono.cook`.

| command | exit | what it printed |
| --- | --: | --- |
| `vitest run src/lib/collection.test.ts` | **1** | `Tests 1 failed \| 10 passed (11)` — `expected [ 'avgolemono: 300 min' ] to deeply equal []` at `collection.test.ts:87` |
| `vitest run --changed` | **0** | `No test files found, exiting with code 0` |
| `vitest related recipes/soups/avgolemono.cook --run` | **0** | `No test files found, exiting with code 0` |
| `vitest related src/generated/recipes.json --run` | **1** | `Test Files 1 failed \| 16 passed (17)` — the same assertion |

And the reason the one working selector is unreachable:

```
$ git check-ignore -v src/generated/recipes.json
.gitignore:5:src/generated/	src/generated/recipes.json
```

Vitest selects from static import specifiers. All 685 `.cook` files are outside the module graph,
as are the `.astro` templates and the `.css` that `breakpoints.test.ts` reads off disk.
`src/generated/recipes.json` **is** a real graph edge and selects 17 files correctly — and it is
the one file git is configured never to report as changed.

**Do not adopt `--changed` here.** The ceiling on the whole idea is the `vitest` stage, which is
3.92s cold and 4.52s warm inside a 6.55s gate. A gate that passes silently on a broken tree is
worse than a gate that is slow, and there is under five seconds on the table either way.

---

## 9. Where these numbers disagree with S-015

The story's figures were taken once, on a loaded laptop, under contention. These were taken with
the load recorded per stage and every exit code read from its own command. **Where they differ,
these win** — that is the rule this ticket was written under.

| S-015 says | measured here | which is right |
| --- | --- | --- |
| `npm run verify` **14.80s** | **6.55s** whole; 7.01s as five cold stages | **here.** The story overstates it 2.3× |
| `check-overflow` **468.91s** | **393.89s** cold, **396.50s** warm | **here**, by 72–75s |
| `check-touch` **436.90s** | **396.53s** | **here**, by 40s — and the shipped command did not finish in four tries; the figure comes from an instrumented copy |
| `npm run verify:mobile` **918.46s** | **792.77s** as a sum of stages; **never measured whole** | **here** on the number, and the story understates the problem: the gate does not reliably terminate at all |
| **4,263** page loads across the pair | **4,263** | **agreed** — and now counted, 2,130 + 2,133, rather than derived |
| **120 ms** per settle | **121.76 ms** and **121.81 ms** in two independent runs | here, marginally |
| **511.56s** of sleeping across the pair | **519.17s** | here, marginally |
| the sleep is **56%** of all sweep time | **65.7% of the pair**, measured; 65.50% within the one sweep timed end to end | **here.** The lever is a fifth larger than the story claims |
| "roughly **85ms** of each measured **205–220ms** load is real navigate-and-probe work" | **61.1 ms** of real work in a **184.37 ms** load | **here.** Both figures were high, and the ratio of real work to overhead is worse than stated |
| **685** recipes, **710** pages, **1,229** tests | identical | **agreed** |
| `verify` is **1.59%** of the pair | 6.55s against 792.77s — **0.83%** | **here**, but the story's point stands and sharpens: `verify` is half as significant as it thought, not more |

The direction of the errors is consistent and worth naming: **S-015 overstated what `verify` costs
and understated the sleep's share.** Both errors point the same way — toward the sweep, and toward
`browser.mjs:227` — so the story's conclusions survive its arithmetic. Its ordering of the work is
still right; three of its numbers are not.

---

## 10. Reading these numbers somewhere else

**The seconds do not travel; the ratios do.** A CI runner is not a ten-core laptop, and the figures
above were taken with other agents on the machine.

Four things are stable enough to plan against elsewhere:

1. **The shape of the pair.** `verify` is a rounding error against the sweeps — 6.55s against
   792.77s, **0.8%**. Any plan that speeds up `verify` is optimising the wrong gate.
2. **The sleep's share of a page load. About two thirds** — a measured 121.76 ms inside a 184.37 ms
   load. It is a fixed `setTimeout` and it does not get faster on faster hardware, so **on a
   quicker machine its share goes up, not down**, because everything around it shrinks and it does
   not.
3. **Load counts are properties of the collection, not the machine.** 710 pages × 3 widths, plus
   `/list/` again at each width, is **4,263** page loads anywhere.
4. **The hang is not a property of this laptop either.** It is a missing timeout on a WebSocket
   round trip. A slower or busier machine should be expected to hit it more often, not less.

What does not travel: every wall-clock figure in §2, and the per-load cost, which is dominated by
Chrome's navigation time and by whatever else the machine is doing.

---

## 11. What the cheap gate costs, and what it cannot see

Added by T-015-02. §1–§10 are T-015-01's and nothing in them has been edited.

**`npm run verify:quick` is 2.9 seconds.** It is the gate to run in the middle of an edit, and it
exists because until now there were only two gates and the cheaper of them was still a whole
`verify`. Thirty-nine tickets reach for `npm run verify` because it is the only name there is.

```
npm run verify:quick -- src/lib/layout.test.ts src/styles/breakpoints.test.ts
```

### The measurement

Three consecutive runs, each timed as its own command with `$?` read on the next line, one-minute
load recorded before and after. Raw runs in `docs/active/work/T-015-02/measurements.md`.

| run | wall | exit | load |
| --- | ---: | ---: | ---: |
| first run into a build directory that does not exist yet | 3.26s | 0 | 11.84 |
| 1 | **2.85s** | 0 | 11.37 |
| 2 | **2.90s** | 0 | 11.42 |
| 3 | **2.94s** | 0 | 11.42 |
| with no suites named — all 21 files | 6.07 – 6.74s | 0 | 9.6 – 11.4 |

**Nothing is over the five-second budget, with 2.1 seconds to spare.** And the load is the point:
these were taken at **9.6 – 12.4**, where §2's figures were taken at 1.17 – 4.69. Four Lisa panes
were working and two were sweeping. **A quiet machine gets better numbers than these, not worse.**

Where the 2.90s goes, each stage timed on its own:

| stage | wall |
| --- | ---: |
| `npm run build:isolated` | **1.74s** — 60% of the gate |
| `vitest run`, two named suites | 1.18s |
| `vitest run`, all 21 files | 5.58s |
| `check-recipes.mjs`, all 685 files — the worst case, and a quiet tree skips it | 0.39s |

Stages sum to 2.92s against a 2.90s pipeline. §2's stages summed 1.36s *above* its pipeline
because that harness went through `npx`; this one calls the binaries the script calls.

**Naming your suites is the whole saving** — 1.18s against 5.58s. Forget the argument and you get
all 21 and about 6.3 seconds. That is the deliberate direction: the default is more checking, not
less.

### It fails on real faults, and it is scoped, and both were shown

In a `git clone --local` with `node_modules` symlinked, so the shared branch was never held broken:

| broken | command | exit |
| --- | --- | ---: |
| nothing (control) | `verify:quick -- src/lib/layout.test.ts` | **0** |
| `avgolemono.cook`, `>> servings` deleted | same | **1** — `1 of 1 file(s) would not draw a table` |
| a new, **untracked** `.cook` with no metadata | same | **1** |
| a failing `it()` in `layout.test.ts` | `verify:quick -- src/lib/layout.test.ts` | **1** |
| the same break, **a different suite named** | `verify:quick -- src/lib/time.test.ts` | **0** |
| the same break, **no suite named** | `verify:quick` | **1** |

Two of those rows are warnings rather than reassurances. **Name the wrong suite and the gate is
green on a broken tree** — that is what scoping *means*, and it is why `npm run verify` still gates
the merge. And the untracked row is why the scoping is two git commands: `git diff` alone prints
nothing for a brand-new recipe, so a gate scoped off it would exit 0 on the file most likely to be
broken.

### What it cannot see

Four things, written here and in `package.json`'s `//verify:quick — what it cannot see` key, which
`npm run` prints:

1. **Cross-recipe invariants** — slug uniqueness, `pairs-with` resolution and mutualisation, dish
   and kit variants, counter inheritance. They live in `parse-recipes.mjs`, and
   `parse-recipes.mjs:106-113` says why: it is the only thing that sees the whole collection at
   once. The cheap gate does not run it, because it writes the shared 4.2 MB
   `src/generated/recipes.json` and because mid-story those invariants are answering for peers'
   half-finished edits, not yours — `T-001-07/progress.md:93`.
2. **Whether a `.cook` edit changed what the site renders.** `check-recipes` reads your edit off
   disk; `astro` and `vitest` read `src/generated/recipes.json`, so they do not see it until you
   run `npm run recipes`.
3. **`check-menus`** — a slug listed on a counter that prints on no page. 0.04s, and
   `check-menus.mjs:25` hardcodes `dist/menu` and parses no argv, so it cannot read an isolated
   build at all. **A ticket that owns `src/data/counters.json` keeps running `npm run verify`.**
4. **Anything only a rendered page shows** — sideways scroll, 44px tap targets, the sticky column.

## 12. Building where nobody else is writing

`npm run build:isolated` and `npm run verify:mobile:isolated` build into
`node_modules/.cache/tabular-recipes/dist-$LISA_TICKET_ID` instead of the shared `dist/`. No script
under `scripts/` changed to make this possible: `astro build` already took `--outDir`, both sweeps
already took `--root`, and `browser.mjs`'s `watchBuild` already watched **the root it was handed**
rather than a global one.

**The contrast, measured the same afternoon on the same tree, is the argument.**

| | attempts | completions | outcome |
| --- | --: | --: | --- |
| `npm run verify:mobile:isolated` | **1** | **1** | 178.15s, **exit 0**, 2,130 page views per sweep — *while the shared `dist/` was deliberately rebuilt twice underneath it* |
| `npm run verify:mobile` | **14** | **0** | exit **2** every time — `dist/ changed while this was reading it`. Longest survivor 156.20s, shortest 7.42s |

The isolated run's two interfering builds are on the clock rather than asserted: `dist/index.html`
moved at 14:54:58 and 14:55:31, both inside the sweep's 14:54:11 – 14:57:09 window, and no guard
line appears anywhere in its 792-line log.

**The fourteen `verify:mobile` aborts were not this ticket's doing and not a defect.** The guard is
right: a build that moves under a sweep makes the result meaningless in either direction. Since
T-015-03 asks the guard every hundred pages the answer now arrives in seconds instead of at the
end, which is why the aborts get faster down the column. **What the pair shows is that on a
four-agent board the shared `dist/` cannot be swept at all, and a private one can.**

**`npm run verify:mobile` is unchanged and stays the pre-merge run.** It has to sweep the `./dist`
that `wrangler.jsonc` actually serves; a scratch copy would only prove the scratch copy. What
changed is that nobody has to hold the whole board still to get an answer mid-story —
`T-014-03/progress.md:172` recorded eighteen minutes of deliberate idling waiting for a peer, and
that is the wait this replaces.

---

## 13. What the same gates cost after S-015 — measured on 9 August 2026

**Nothing above this line has been edited.** §1–§10 are T-015-01's survey of 7 August 2026 and
§11–§12 are T-015-02's, and all of it is correct for the dates it carries. This section
is a second measurement of the same commands on the same machine after T-015-02, T-015-03 and
T-015-06 landed, and it sits below rather than over them for the reason `docs/gaps/filter.md` gives:
a reader who arrives at an old figure has to be able to see it was true when it was taken.

**`npm run verify` costs 3.2 seconds. `npm run verify:mobile` costs 147 seconds — and that is a
pipeline reading, not a sum of stages, because for the first time the gate finishes.** The pair is
about two and a half minutes and the ratio is roughly **1 to 46**, where §2 recorded 1 to 121. The
sentence at the top of this page — *thirteen minutes*, *two thirds of that is one line of code
sleeping* — was true on 7 August and is not true now: T-015-03 moved the check in front of the
sleep, and the sleep is no longer on the path a settled page takes.

**What has not changed is §7.** Nothing here fixes the hang and nothing here retires it — §13.7.

### 13.1 The machine, and what else was on it

| | |
| --- | --- |
| Hardware | `Mac17,2` — Apple silicon, `arm64` T8142, **10 cores**, **24 GiB** |
| OS | macOS **26.5.2** (build 25F84), Darwin 25.5.0 |
| Node | **v24.18.1** |
| Vitest | **4.1.10** |
| Astro | **7.1.6** |
| Chrome | **151.0.7922.77**, the same binary `browser.mjs:23-24` defaults to |
| One-minute load average across the timed stages | **1.65 – 12.01** |

The same machine as §1, the same Node, Vitest and Chrome, and **a busier one than §1's
1.17 – 4.69**. The
one-minute average was read immediately before and immediately after every stage with
`sysctl -n vm.loadavg` and both readings are in the raw table at §13.8, because §9 exists: S-015's
figures were taken on a loaded laptop and lost to T-015-01's on exactly that ground, and the rule
that settled it was *these win, because the load was recorded*.

**What the load was.** A desktop Google Chrome with tabs, other Claude panes working other
repositories, and this measurement's own stages, which spend most of their wall clock inside a
`pool: 'threads'` vitest or a headless Chrome. No other agent was working *this* repository: the
board was on T-017-01 alone throughout, which is why the shared `dist/` could be swept at all — §12
is the record of what happens when it is not.

**Cold and warm mean what §1 says they mean**: `dist/`, `.astro/`, `node_modules/.vite` and
`src/generated/` removed for cold, all four present for warm. For the sweeps, cold additionally
means the build directory was removed and rebuilt immediately before the run, so the sweep reads a
directory nothing has read yet.

**One deviation from §2's method, stated rather than buried: the sweeps were timed as stages
against the isolated build root, not against `dist/`.** `npm run build:isolated` and
`--root node_modules/.cache/tabular-recipes/dist-T-017-01`, which is what §12 added and what an
agent is now told to run. The three `npm run verify:mobile` pipeline runs swept the shared `dist/`,
because that is what that command does. Both roots hold the same pages and both sweeps report the
same `2334 page views`, so the two sets are comparable; the isolated root was used for the stage
runs so that a peer rebuilding `dist/` could not abort a run and silently shorten the tally.

### 13.2 The four figures S-017 measured once, each confirmed or corrected

S-017 took one run of each on a quiet tree. Three consecutive runs of each say the direction was
right in every case and the magnitude is slightly optimistic in three of the four.

| | this page said, 7 Aug | S-017, one run | **measured here** | verdict |
| --- | ---: | ---: | ---: | --- |
| `npm run verify` | 6.55s | 3.30s | **3.2s** — 13 of 14 runs in 3.09–3.30, one at 4.75 | **confirmed** |
| `check-overflow`, 3 widths | 393.89s | 70.70s | **73.56s** — six runs, 72.56–74.57 | **corrected**, 4.0% higher |
| `check-touch`, 3 widths | 396.53s | 71.35s | **72.57s** — six runs, 72.52–72.60 | **corrected**, 1.7% higher |
| a sweep page load | 184.92 ms | 30.29 ms | **31.52 ms** (`check-overflow`), **31.05 ms** (`check-touch`) | **corrected**, ~3% higher |

**Not one of the four is unreproduced.** Where a figure here is higher than S-017's it is because
these runs were taken at load 3 – 12 rather than on a quiet afternoon, and that is the case an agent
meets rather than the best case.

**And one figure S-017 did not have, because nobody has ever had it: `npm run verify:mobile`,
measured whole.** 147.18s, 147.18s, 146.15s, exit 0 every time. §2 could only publish a sum of
stages and said so; this is the pipeline.

### 13.3 The cost table

Each stage run as its own command, output redirected to its own file, `$?` read on the next line.
**No pipeline anywhere**, for the reason §2 gives. The harness is
`.lisa/attempts/T-017-01/1/work/measure-lib.zsh` and every run it timed is pasted at §13.8.

#### `npm run verify` — five stages, and it is now a third of what it was

Two harnesses, warm, three consecutive runs each. The left column calls the binaries
`package.json:19` calls; the right column goes through `npx`, which is what §2's harness did.

| stage | warm, binaries called directly | warm, through `npx` | exit |
| --- | ---: | ---: | ---: |
| `npm run check` → `check-recipes.mjs` | 0.31s | 0.31s | 0 |
| `npm run recipes` → `parse-recipes.mjs` | 0.30s | 0.30s | 0 |
| `vitest run` | 1.52s | 1.64s | 0 |
| `astro build` | 0.98s | 1.09s | 0 |
| `node scripts/check-menus.mjs` | 0.02s | 0.02s | 0 |
| **sum of stages** | **3.13s** | **3.36s** | |
| **`npm run verify` measured whole** | **3.24 – 3.30s** | | **0** |

Cold is not a column here because there is nothing to put in it: §13.4 is the re-test, and it found
no cold-warm difference in this gate at all.

**§2 refused to reconcile a 7.91s sum against a 6.55s pipeline and named `npx` as the gap. That
refusal is kept, and the gap has now been measured from the other side rather than adjusted.** When
the stage harness calls the same binaries `package.json:19` calls, the parts sum to 3.12–3.14s
against a 3.09–3.30s pipeline: **the parts and the whole agree.** When the identical stages go
through `npx`, they sum to 3.34–3.39s — about **0.11s per `npx` invocation**, two of them. Neither
figure has been moved to fit the other; both are in §13.8. What has changed since §2 is the size:
`npx` cost about 0.7s a call then and costs about a tenth of that now, so the discrepancy that
survey declined to explain away is 0.23s here rather than 1.36s.

**Quote 3.2s, and treat ±0.2s as this gate's noise floor** — except that one run in fourteen came in
at 4.75s under rising load, and a gate that is 3.2s thirteen times can still be 4.8s the fourteenth.

#### `npm run verify:mobile` — three stages, and all three return

| stage | cold | warm | exit | attempts → completions |
| --- | ---: | ---: | ---: | --- |
| `npm run build` | 1.28s | 1.35s | 0 | 6 → 6 |
| `npm run build:isolated` | 0.97s | 1.03s | 0 | 9 → 9 |
| `check-overflow --width 375,390,768` | **73.56s** | **73.56s** | 0 | 6 → 6 |
| `check-touch`, as shipped | **72.57s** | **72.57s** | 0 | 6 → 6 |
| **sum of the three stages** | | **147.48s** | | |
| **`npm run verify:mobile` measured whole** | | **146.84s** | **0** | 3 → 3 |

**Read the last two rows together, because this is the row §2 could not print.** The stages sum to
147.48s against a 146.84s pipeline — the parts are **0.64s slower than the whole**, and the shape of
that gap is the same as `verify`'s: the stage harness pays two `npm run` wrappers the pipeline does
not. It is not adjusted either.

**`check-touch` as shipped completed six times out of six.** §2 recorded *no completed run* in that
cell and had to take its figure from an instrumented copy. There is no instrumented copy in this
table: every figure is the shipped script.

### 13.4 Cold and warm, re-tested rather than inherited

§2 found the distinction real for `verify` and very nearly meaningless for the sweeps. **Half of
that survives.**

**For the sweeps it is not merely nearly meaningless, it is gone to the hundredth of a second.**
Three cold runs and three warm runs of each sweep, cold meaning the build directory removed and
rebuilt first:

| sweep | three cold | three warm | cold mean | warm mean |
| --- | --- | --- | ---: | ---: |
| `check-overflow` | 73.55 / 73.57 / 73.57 | 74.57 / 72.56 / 73.56 | **73.563s** | **73.563s** |
| `check-touch` | 72.52 / 72.59 / 72.60 | 72.54 / 72.58 / 72.59 | **72.570s** | **72.570s** |

Both means agree to three decimal places, which is a coincidence in the third digit and not in the
first two. A sweep reads a finished build off disk and always did; §2's reasoning was right and is
now visible at a resolution it could not reach.

**For `verify` the distinction has gone too, and that is a change.** Testing it needed a different
method: blocked runs an hour apart cannot tell a cache effect from a load effect, and this machine
moves by more than a second on what else is compiling. So it was run interleaved A/B — one cold and
one warm in the same round, four rounds — which is the method `vitest.config.ts` established on this
repository for exactly this question.

| round | cold | warm |
| --: | ---: | ---: |
| 1 | 3.24s | 3.30s |
| 2 | 3.26s | 3.24s |
| 3 | 3.26s | 3.25s |
| 4 | 3.26s | 3.28s |

**Cold is 3.24–3.26 and warm is 3.24–3.30. There is no difference to report**, and §2's 3.92s cold
against 4.52s warm for the vitest stage does not reproduce in either direction. The one place a
cache still shows is the `vitest` stage measured alone, interleaved the same way: **1.69 / 1.70 /
1.73 / 1.72 cold against 1.56 / 1.60 / 1.60 / 1.66 warm — about 0.11s**, which is 3% of the gate and
the smallest thing on this page. `npm run build` runs 1.27–1.29s cold against 1.33–1.38s warm, warm
marginally slower, which is the shape of noise rather than of a cache.

**So the useful sentence has inverted.** It was *cold and warm is a real distinction for `verify`
and very nearly a meaningless one for the sweeps*. It is now: **cold and warm is meaningless for
both, and nobody planning work needs to distinguish them any more.**

### 13.5 The units, counted

Each established by running the counting command, not by copying the line the ticket carried.

| unit | count | the command, and what it printed |
| --- | --: | --- |
| recipe files | **695** | `find recipes -name '*.cook' \| wc -l` → `695`; `src/generated/recipes.json` is a JSON array of 695; `check-recipes.mjs` says `all 695 file(s) draw a table.` |
| built pages | **720** | `find dist -name '*.html' -not -path '*/_astro/*' \| wc -l` → `720`; `astro build` says `720 page(s) built` |
| routes the sweeps walk | **778** | `routes('dist').length` — `scripts/browser.mjs:108-119` — → `778`, of which **58** carry a `#fragment` and **1** is `/list/` |
| tests | **1,293** in **24** files | `vitest` says `Test Files 24 passed (24)` / `Tests 1293 passed (1293)` |
| menu slugs | **940** across 22 counters | `check-menus` says `22 counter(s): 940 slug(s) listed, 940 printed.` |
| page loads, `check-overflow` | **2,334** | its own line, `2334 page views at 375px, 390px, 768px`, and an instrumented `go()` tally that agrees |
| page loads, `check-touch` | **2,337** | `2334 page views` printed, plus one extra `/list/` load per width — counted just below |
| page loads across both sweeps | **4,671** | 2,334 + 2,337 |

**Routes and pages are different numbers on purpose, and the gap is 58.** `routes()` emits one entry
per built page plus one `#fragment` entry for every extra vessel pane a page draws, because
`src/components/Vessels.astro` reads `location.hash` to choose the pane and the server never sees
it. So 720 pages become 778 routes, and a sweep at three widths performs 2,334 loads rather than the
2,130 §5 counted against 710 pages.

**The extra `/list/` loads are counted, not assumed.** §5's method re-run: a scratch copy of both
checkers whose only difference is a counter around `go()`, given the two routes `/` and `/list/`.

```
$ node <instrumented>/check-overflow.mjs --width 375,390,768 --root <isolated> / /list/
6 page views at 375px, 390px, 768px — nothing scrolls sideways.
gos: 6

$ node <instrumented>/check-touch.mjs --root <isolated> / /list/
6 page views at 375px, 390px, 768px — everything a thumb has to hit is 44px, …
gos: 9
```

Six probes and nine navigations, so **exactly one extra load per width for `/list/`**, and there is
exactly one `/list` route in the build. `check-touch.mjs:310-318` is why: the page reads its plan out
of `localStorage`, so the seed has to be written and the page loaded again before it can be probed.
`checked` counts probes in both scripts, so the printed `N page views` line is still a **floor** for
the load count.

**One thing §5 records that has since stopped being true**, noted here rather than edited there:
`check-touch.mjs:100` now defaults `--width` to `375,390,768`, so the reader counting widths off the
command line no longer sees a two-item default and misses the third. Both scripts reach the same
three widths; they still reach them by two mechanisms, which is T-017-02's to resolve.

### 13.6 What it costs per unit

Warm stage times divided through by the counts above.

| stage | per unit | §3 said |
| --- | --- | --- |
| `check-recipes` | **0.45 ms** per `.cook` file | 0.85 ms |
| `parse-recipes` | **0.43 ms** per recipe | 0.82 ms |
| `vitest run` | **1.18 ms** per test — 63 ms per test file | 3.19 ms — 187 ms |
| `astro build` | **1.36 ms** per built page | 2.69 ms |
| `check-menus` | **0.02 ms** per slug | 0.04 ms |
| a sweep page load | **31.52 ms** (`check-overflow`), **31.05 ms** (`check-touch`) | 184.92 and 185.90 ms |

**The comparison that explained the whole gate has not gone away; it has shrunk.** `astro build`
renders a page in 1.36 ms and a sweep loads it in 31.5 ms — **23× more expensive per page than
building it was**, where §3 measured 69×. The sweep is still the gate, and it is still the only part
of the checking priced in tens of milliseconds per page view rather than in single milliseconds per
thing.

**Where the 6× per-load saving came from, and the part of it this ticket cannot account for.** §6
measured the settle sleep at 121.76 ms inside a 184.37 ms load. T-015-03 moved the `clientWidth`
read in front of the sleep — `browser.mjs:313-314`, inside a `go` that is otherwise the same five
rungs — so a page that settles on its first read never sleeps at all. Take the whole sleep away and
the arithmetic predicts about **62.6 ms** a load.
**The measured figure is 31.3 ms across the pair, so the sleep accounts for a little over half of
the drop and something else accounts for the rest.**

Two candidates, and **no number is offered for either, because neither was measured here**:
T-015-03 also stopped a `Page.loadEventFired` watcher leaking per navigation — it is removed in a
`finally` at `browser.mjs:302-305` — and 58 of the 778 routes are same-document
`#fragment` entries that fire no load event. **The second one can be bounded rather than guessed**:
if every fragment route were entirely free, the remaining 2,160 loads would still be 34.06 ms each,
so route composition does not close a 31-millisecond gap. Naming a cause that has not been timed is
what §2 refused to do, and this section refuses it in the same place.

### 13.7 §7 restated: 18 sweeps out of 18 finished, and §7 still stands

**Eighteen full-collection sweep attempts, eighteen completions, exit 0 every time, no hang.**

| what was attempted | attempts | completions |
| --- | --: | --: |
| `check-overflow`, three cold and three warm | 6 | **6** |
| `check-touch`, three cold and three warm | 6 | **6** |
| the two sweeps inside three `npm run verify:mobile` pipelines | 6 | **6** |
| **total** | **18** | **18** |

Nothing was restarted, nothing was killed, and no run was dropped. Every sweep carried a 300-second
harness limit — four times the 73 seconds a completing run takes — and not one reached it. Two
further two-route instrumented runs are at §13.5 and are not full sweeps, so they are not in the
tally.

**This is a smaller window, not a repair, and the code is untouched.** `Cdp.send`
(`scripts/browser.mjs:229-235`) still stores `{ok, fail}` in `this.waiting` and settles only when a
reply carrying the same id arrives. There is still **no timeout**, and `Cdp.connect` (`:200-206`)
still attaches its `error` listener `{once: true}` for the connect alone, so nothing watches the
socket for `close` or `error` afterwards. A CDP socket that goes away mid-run still leaves every
pending and every future `send()` permanently unsettled. T-017-03 owns that; this ticket only owes
the exposure figure.

**And the exposure figure says something §7 could not.** Read against §7's own tallies, 18 for 18 is
not the same claim under the two obvious models of the fault:

| if the hang is | §7's rate | this ticket's exposure | expected hangs here | observed |
| --- | --- | --- | ---: | ---: |
| **per page load** | 6 hangs in ~15,315 loads — 1 per 2,552 | **42,039 loads** | **16.5** | **0** |
| **per second of run** | 6 hangs in ~4,624s — 1 per 771s | **1,313s** | **1.7** | **0** |

**A load-proportional fault is not consistent with this afternoon and a time-proportional one is.**
Eighteen clean runs against an expectation of 16.5 is not a quiet afternoon; against an expectation
of 1.7 it is unremarkable — a Poisson process at that rate produces no hang about one time in six.
So the sweep doing the same number of page loads five times faster is exactly the shape that would
make hangs rarer, and it is evidence about *what* the fault is proportional to rather than evidence
that it is gone.

**Nothing here retires §7.** The largest finding on this page is that a gate which does not
terminate is worse than a gate that is slow, and that is still true of a gate that terminates
eighteen times in a row on one afternoon with no timeout anywhere in it. `.github/workflows/ci.yml`
still routes around it with `timeout-minutes: 30`; a laptop still has `session_timeout=3600s`.

### 13.8 The raw runs

Every timed run, in the order it was taken, with the one-minute load before and after. Nothing is
averaged away and nothing is dropped — including `verify-whole-warm-1` at 4.75s, which is 1.5s above
every other reading of that command and is here for the same reason `vitest.config.ts` keeps its
3.63s outlier: a table that quietly deletes its worst number is not a measurement.

#### `npm run verify`, whole — three cold, then three warm

| run | wall | exit | load before → after |
| --- | ---: | ---: | --- |
| cold 1 | 3.18s | 0 | 1.65 → 3.12 |
| cold 2 | 3.18s | 0 | 3.12 → 5.19 |
| cold 3 | 3.15s | 0 | 5.19 → 5.19 |
| warm 1 | **4.75s** | 0 | 5.19 → 6.54 |
| warm 2 | 3.09s | 0 | 6.54 → 7.54 |
| warm 3 | 3.14s | 0 | 7.54 → 7.54 |

#### `npm run verify`, whole — interleaved cold/warm, four rounds

| round | cold | exit | load | warm | exit | load |
| --: | ---: | --: | --- | ---: | --: | --- |
| 1 | 3.24s | 0 | 3.57 → 3.36 | 3.30s | 0 | 3.36 → 5.09 |
| 2 | 3.26s | 0 | 5.09 → 5.09 | 3.24s | 0 | 5.09 → 6.29 |
| 3 | 3.26s | 0 | 6.29 → 6.99 | 3.25s | 0 | 6.99 → 6.99 |
| 4 | 3.26s | 0 | 6.99 → 7.71 | 3.28s | 0 | 7.71 → 8.37 |

#### The five stages, `npx` harness — the same harness §2 used

| pass | `npm run check` | `npm run recipes` | `npx vitest run` | `npx astro build` | `check-menus` | sum | load |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| cold 1 | 0.30s | 0.29s | 3.43s | 0.99s | 0.02s | 5.03s | 7.54 → 7.17 |
| cold 2 | 0.31s | 0.30s | 3.68s | 1.00s | 0.02s | 5.31s | 7.17 → 9.01 |
| cold 3 | 0.30s | 0.30s | 1.75s | 1.01s | 0.02s | 3.38s | 9.01 → 9.01 |
| warm 1 | 0.30s | 0.30s | 1.65s | 1.12s | 0.02s | 3.39s | 9.01 → 9.81 |
| warm 2 | 0.31s | 0.30s | 1.63s | 1.08s | 0.02s | 3.34s | 9.81 → 10.71 |
| warm 3 | 0.31s | 0.30s | 1.64s | 1.08s | 0.02s | 3.35s | 10.71 → 10.71 |

Every one exited 0. **The three cold `vitest` readings are 3.43, 3.68 and 1.75 and the third is not
a typo.** Its own `Duration` line says 3.14s, 3.42s and 1.49s of in-process time, with `transform`
identical across all three — so what separates them is what else the machine was doing, not what was
on disk. That is the reading that sent the cold/warm question to the interleaved method in §13.4.

#### The five stages, binaries called directly — what `package.json:19` actually runs

| pass | `npm run check` | `npm run recipes` | `vitest run` | `astro build` | `check-menus` | sum | load |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| warm 1 | 0.31s | 0.30s | 1.49s | 1.00s | 0.02s | 3.12s | 10.71 → 12.01 |
| warm 2 | 0.31s | 0.30s | 1.54s | 0.97s | 0.02s | 3.14s | 12.01 → 11.85 |
| warm 3 | 0.31s | 0.30s | 1.52s | 0.97s | 0.02s | 3.12s | 11.85 → 11.85 |

#### The `vitest` stage alone — interleaved cold/warm, four rounds

| round | cold | warm | load |
| --: | ---: | ---: | --- |
| 1 | 1.69s | 1.56s | 8.37 → 8.18 |
| 2 | 1.70s | 1.60s | 8.18 → 8.18 |
| 3 | 1.73s | 1.60s | 8.18 → 8.89 |
| 4 | 1.72s | 1.66s | 8.89 → 9.86 |

Each round preceded by `npm run recipes` at 0.30–0.31s, because cold removes `src/generated/`.

#### `check-overflow --width 375,390,768 --root <isolated>`

| run | wall | exit | page views | load before → after |
| --- | ---: | ---: | ---: | --- |
| cold 1 | 73.55s | 0 | 2334 | 11.85 → 5.96 |
| cold 2 | 73.57s | 0 | 2334 | 5.96 → 4.77 |
| cold 3 | 73.57s | 0 | 2334 | 4.77 → 4.73 |
| warm 1 | 74.57s | 0 | 2334 | 4.73 → 4.14 |
| warm 2 | 72.56s | 0 | 2334 | 4.14 → 3.98 |
| warm 3 | 73.56s | 0 | 2334 | 3.98 → 4.31 |

Each cold run preceded by `npm run recipes` at 0.30–0.31s and `npm run build:isolated` at
0.97–0.98s, both timed and both exit 0.

#### `check-touch --root <isolated>`

| run | wall | exit | page views | load before → after |
| --- | ---: | ---: | ---: | --- |
| cold 1 | 72.52s | 0 | 2334 | 4.31 → 3.49 |
| cold 2 | 72.59s | 0 | 2334 | 3.49 → 3.58 |
| cold 3 | 72.60s | 0 | 2334 | 3.58 → 3.05 |
| warm 1 | 72.54s | 0 | 2334 | 3.05 → 3.63 |
| warm 2 | 72.58s | 0 | 2334 | 3.63 → 3.32 |
| warm 3 | 72.59s | 0 | 2334 | 3.32 → 4.39 |

#### `npm run verify:mobile`, whole, against the shared `dist/`

| run | wall | exit | what it printed | load before → after |
| --- | ---: | ---: | --- | --- |
| 1 | 147.18s | **0** | `720 page(s) built`, then `2334 page views` twice | 9.86 → 3.93 |
| 2 | 147.18s | **0** | same | 3.93 → 4.06 |
| 3 | 146.15s | **0** | same | 4.06 → 3.81 |

#### The two builds

| command | three runs | exit | load |
| --- | --- | ---: | --- |
| `npm run build`, warm | 1.33 / 1.38 / 1.34s | 0 | 2.58 |
| `npm run build`, cold | 1.29 / 1.27 / 1.27s | 0 | 2.58 → 2.69 |
| `npm run build:isolated`, warm | 1.05 / 1.02 / 1.02s | 0 | 4.39 → 4.12 |
| `npm run build:isolated`, cold | 0.98 / 0.97 / 0.97 / 0.96 / 0.98 / 0.96s | 0 | 11.85 → 3.58 |

### 13.9 Reading these numbers somewhere else

§10's four stable things, re-read against this survey. **Two hold, one has to be restated, and one
is now the only large lever left.**

1. **The shape of the pair still holds, and it has softened by a factor of nearly three.** `verify`
   is 3.2s against 146.84s — **2.2%** of the pair, where §10 had it at 0.8%. It is still a rounding
   error and it is still the wrong gate to optimise.
2. **The sleep's share no longer travels, because the sleep is not on the path.** §10 said *about
   two thirds of a page load*, and that sentence should not be carried anywhere now. A page load is
   about 31 ms and this ticket cannot say what fraction of it is what — see §13.6.
3. **Load counts are still properties of the collection, not the machine** — and the count moved,
   because the collection did: 778 routes × 3 widths plus `/list/` again at each width is **4,671**
   page loads anywhere, not 4,263.
4. **The hang is still not a property of this laptop, and §13.7 is the only new evidence about it.**
   It is still a missing timeout on a WebSocket round trip, and what eighteen clean runs suggest is
   that a shorter run is a smaller chance rather than a fix.

**What still does not travel:** every wall-clock figure in §13.3, and the per-load cost, which is
now dominated by Chrome's navigation rather than by anything this repository controls.
