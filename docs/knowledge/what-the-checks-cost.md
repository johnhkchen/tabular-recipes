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
