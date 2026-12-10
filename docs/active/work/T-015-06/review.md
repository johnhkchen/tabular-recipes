# T-015-06 — the two seconds in the test suite

## Read this first: the scale

**This ticket is worth 0.84 seconds. The gate it sits inside is about 799 seconds.** That is
**0.105%**, and the whole test suite after every change in this ticket is **1.66s, or 0.21% of the
gate**. The ticket's own acceptance criteria say "about 1% of the combined gate"; measured on this
machine today it is a tenth of that, and the honest figure is the smaller one.

| | measured today |
| --- | --- |
| `vitest run`, before this ticket | **2.73 / 2.51 / 2.50s** wall |
| `vitest run`, after this ticket | **1.65 / 1.65 / 1.66s** wall |
| saved | **~0.84s** |
| `npm run verify` (whole thing, includes the suite) | **3.7s**, exit 0 |
| `npm run verify:mobile`, the other half of the gate | **792.77s** — `docs/knowledge/what-the-checks-cost.md` |
| combined gate | **~799s** |
| **this ticket's share of it** | **0.105%** |

The ticket said the reason to do this is that it is cheap, not that it matters, and asked that the
work artifact not imply otherwise. It does not. **Nothing here moves the thirteen-minute problem.**
Two thirds of that thirteen minutes is one line of code sleeping (§7 of the cost doc), and that is
where the next second-of-value is, not here.

One figure in the ticket is stale and worth correcting for whoever plans against it: the ticket
cites a **933s** combined gate and a suite at **9.83s cold / 5.05s warm**. The measured gate in
`docs/knowledge/what-the-checks-cost.md` is **799.32s**, and the suite on this machine never came
near 9.83s in any of the thirty-odd runs below — the pre-ticket suite is **2.5s**. The direction of
the ticket is unaffected. Its arithmetic is roughly 4× too generous to itself.

---

## What changed

Seven commits, each one path, all seven paths owned by this ticket.

| commit | path | what |
| --- | --- | --- |
| `5fa0a85` | `vitest.config.ts` *(new)* | `pool: 'threads'`, `isolate: false`, and the risk written into the file |
| `4413333` | `scripts/parse-recipes.mjs` | corpus written compact; `--pretty` restores the readable form |
| `bddcabb` | `src/lib/scaling.test.ts` | four `costOf` calls hand over their schedule; one duplicated subprocess spawn removed |
| `e53b60c` | `src/components/situation.test.ts` | schedule built once per recipe instead of once per recipe × size |
| `3995c00` | `docs/gaps/README.md` | the `_search.json.test.ts` cross-product recorded, and why saving it saves nothing |
| `76c2cf7` | `vitest.config.ts` | **this attempt** — the A/B table re-measured against the corpus that actually ships |
| `80d05d1` | `scripts/parse-recipes.mjs` | **this attempt** — the corpus figures corrected, and the operator's decision recorded |

The first five landed in an earlier attempt of this ticket and are unchanged in substance. This
attempt verified every claim they make, found two of them measured against a corpus that no longer
exists, and re-measured both. Details under "Two comments that were quietly wrong".

**Nothing outside that list is touched.** `src/components/dials.test.ts` shows as modified in the
working tree and is **not this ticket** — it belongs to T-016-02, which committed `8ff61a4` and
`fdb809a` on top of this work while these measurements were running.

---

## Before and after, three consecutive runs each

`vitest run`, exit code read from the command itself, never from a pipeline. `wall` is measured
around the command; `Duration` is what vitest reports about itself.

**Before** — the tree at `0eb0d11`, this ticket's four source paths restored to their pre-ticket
contents and the corpus regenerated pretty:

```
--- BEFORE run 1: exit=0 wall=2.73s   Test Files 22 passed (22)   Tests 1250 passed (1250)   Duration 2.44s
--- BEFORE run 2: exit=0 wall=2.51s   Test Files 22 passed (22)   Tests 1250 passed (1250)   Duration 2.23s
--- BEFORE run 3: exit=0 wall=2.50s   Test Files 22 passed (22)   Tests 1250 passed (1250)   Duration 2.22s
```

**After** — HEAD:

```
--- AFTER run 1: exit=0 wall=1.65s   Test Files 22 passed (22)   Tests 1250 passed (1250)   Duration 1.37s
--- AFTER run 2: exit=0 wall=1.65s   Test Files 22 passed (22)   Tests 1250 passed (1250)   Duration 1.38s
--- AFTER run 3: exit=0 wall=1.66s   Test Files 22 passed (22)   Tests 1250 passed (1250)   Duration 1.39s
```

Re-run once more after this attempt's two comment commits, at final HEAD:

```
--- FINAL run 1: exit=0 wall=3.31s   Test Files 22 passed (22)   Tests 1250 passed (1250)   Duration 3.03s
--- FINAL run 2: exit=0 wall=1.68s   Test Files 22 passed (22)   Tests 1250 passed (1250)   Duration 1.41s
--- FINAL run 3: exit=0 wall=1.75s   Test Files 22 passed (22)   Tests 1250 passed (1250)   Duration 1.45s
```

**Final run 1 is 3.31s and it is left in.** The machine is not idle — three other agents were
committing to this branch throughout, load average ran 2.3 to 4.9, and a run that lands during
someone else's `astro build` pays for it. Two triples of the same tree an hour apart came in at
1.65/1.65/1.66 and 1.68/1.75, so 3.31s is the machine and not the change. **A table that deletes
its worst number is not a measurement**, so it stays, disclosed.

### The count criterion, disclosed

The acceptance criteria say **21 files and 1,229 tests**. Today the suite is **22 files and 1,250
tests**, and all 22 and all 1,250 pass at every step below. The suite grew after this ticket was
written — other tickets on this branch added a file and 21 tests. **Nothing in this ticket adds,
removes, skips or weakens a test**; before and after are the same 22 and the same 1,250. The
criterion is met in substance and its literal numbers are stale, which is disclosed here rather
than quietly satisfied.

---

## Passing shown at each step, not only at the end

The criterion asks for this per change, so the five units were applied one at a time from the
pre-ticket tree, running the whole suite after each:

| step | wall | vitest | files | tests | exit |
| --- | --- | --- | --- | --- | --- |
| 0 — pre-ticket (corpus pretty, no config) | 2.48s | 2.18s | 22 passed | 1250 passed | **0** |
| 1 — `+ vitest.config.ts` | 2.08s | 1.80s | 22 passed | 1250 passed | **0** |
| 2 — `+ compact corpus` | 1.78s | 1.50s | 22 passed | 1250 passed | **0** |
| 3 — `+ scaling.test.ts` | 1.65s | 1.37s | 22 passed | 1250 passed | **0** |
| 4 — `+ situation.test.ts` (= HEAD) | 1.66s | 1.37s | 22 passed | 1250 passed | **0** |

Which also settles where the saving comes from: **the corpus is worth about 0.30s, the config about
0.40s at this load, and the two `costOf` rewrites about 0.13s.** The tree was restored afterwards
and `src/generated/recipes.json` hashes identical to where it started
(`a28cb5d0…`) — the regeneration is byte-for-byte a no-op.

---

## Two comments that were quietly wrong

Both were true when written and stopped being true one commit later. Both are in files this ticket
owns, so both are fixed rather than noted.

**1. `vitest.config.ts` carried an A/B table measured on the pretty corpus.** It printed
`forks + isolate: true 2.44s` against `threads + isolate: false 2.05s` — figures nobody could
reproduce today, because the corpus those were measured against was replaced by the very next
commit in the same ticket. Re-measured, interleaved, four rounds, on the corpus that actually
ships (`76c2cf7`):

```
                                        r1     r2     r3     r4
forks + isolate: true   (the default)   1.86s  1.93s  1.87s  1.89s
threads + isolate: true                 1.77s  1.81s  1.81s  1.90s
threads + isolate: false (this file)    3.63s* 1.68s  1.67s  1.68s
forks + isolate: false                  1.70s  1.67s  1.69s  1.68s
```

All sixteen runs: exit 0, 22 files, 1,250 tests. The outlier is disclosed in the file, not dropped.

This **changed a recommendation, not just a number.** The old comment told the next person that
deleting `isolate: false` and keeping `pool: 'threads'` would keep "a little under half the
saving." On the shipped corpus that is false: threads-with-isolation is 1.77–1.90s against a stock
1.86–1.93s, so backing out the risky line gives back nearly all of it and keeps about 0.05s. The
file now says so, and says to take that trade anyway the moment a test wants the plan cache.

**2. `scripts/parse-recipes.mjs` claimed the indentation cost "about 0.44s of a 2.4s suite" and
"1.8MB on disk".** Measured either side of that one line with everything else held still, it is
**0.30s** (2.08s → 1.78s) and **4,220,467 → 2,450,744 bytes**. Corrected in `80d05d1`.

---

## The isolation survey, re-run rather than inherited

The ticket lists what was checked and says to re-check it. Re-run against the tree as it stands:

| checked | result |
| --- | --- |
| `process.chdir` | **nowhere in `src/`** |
| `vi.mock` / `doMock` / `spyOn` / `useFakeTimers` / `setSystemTime` / `stubEnv` / `stubGlobal` / `hoisted` | **nowhere in `src/`** |
| `fs.mkdtempSync` | **4 sites, every one paired with `afterAll(() => fs.rmSync(dir, …))`** — `scaling.test.ts:264`, `step-labels.test.ts:263`, `washing-up.test.ts:250`, `step-refs.test.ts:127` |
| module-level mutable state in `src/` outside tests | **exactly two bindings** — `src/lib/plan.ts:91` (`let cache`) and `:243` (`let wired`) |
| test files importing `plan.ts` | **one** — `src/components/scaling-words.test.ts:14`, and it takes `MULTIPLIERS`, a `const` |

The last two are the ones that matter: the risk `isolate: false` takes is still dormant for exactly
the reason the config says it is. `plan.ts` is also imported by five `.astro` files and
`plan.json.ts`, none of which is a test file and none of which shares the vitest module registry.

**`vitest.config.ts` names `src/lib/plan.ts:91` and `:243` by line number**, says what a failure
will look like when it stops being dormant ("it will look like a bug in `src/lib/plan.ts:91`; it
will be this line"), and now also carries the survey table above, so the next person finds the
whole explanation where they will already be standing. The survey is written into the config file
as well as into this artifact, because this artifact is not where anyone will be looking.

---

## The `costOf` values are identical — shown, not assumed

The criterion refuses "the API says the argument is optional" as an answer. So: every recipe in the
corpus, at every size the four rewritten call sites actually ask for, `costOf(recipe, n)` compared
field-by-field against `costOf(recipe, n, buildSchedule(recipe))`.

```
[T-015-06] 685 recipes, 6130 costOf pairs compared (0 both-null, 6130 both-answered), 0 mismatches
 Test Files  1 passed (1)
      Tests  2 passed (2)
```

Sizes covered per recipe: all of `TARGETS` at `Math.max(target, writtenServings ?? 1)`
(situation.test.ts:110, :139), `[1, 2, 3, 12, 48]` (scaling.test.ts:605), `servings × 3` (:618),
`servings × [0.5, 1, 2, 3]` (:718), and `servings` (:732). **6,130 pairs, every field, zero
disagreement.**

The proof runs from the scratchpad against the live repository through its own vitest config, so it
adds no file to a repository three other agents are committing in:
`.lisa/attempts/T-015-06/6/work/` has no copy, but the run is reproducible with
`npx vitest run --config <scratch>/vitest.evidence.config.ts --reporter=verbose --disableConsoleIntercept`.
**This is a limitation of the evidence: the proof is not committed and cannot be re-run from a
fresh clone.** It is a one-off check of a one-off refactor, not a test worth keeping, and adding it
to `src/` would have meant touching a path this ticket does not own.

### The one `costOf` call deliberately left alone

`scaling.test.ts:387` still calls `costOf(recipe, wanted)` with no schedule. That is correct and
not an oversight: it is the `cost()` helper for the hand-written oracle cases, which run against
**synthetic** recipes built by `withCapacity()` spreading a real recipe with a different capacity
line. Those variants do not share a schedule with each other, and hoisting one would be a bug
rather than a saving. It is also not in the ticket's list. `:627`–`:630` are the null cases, one
call each.

### The duplicated spawn

`scaling.test.ts:352`/`:358` were byte-identical `run(write('probe-bare', …))` calls. Now one spawn
captured as `bare`, with `.out` asserted at the first site and `.code` at the second. Same two
assertions, one subprocess.

---

## What was recorded and not touched

`docs/gaps/README.md` gains **"The search cross-product costs 299ms and saving it would save
nothing"**, which measures the case rather than asserting it: the test is 299/303/298ms, its file
is 588ms and **fourth** in the suite behind `step-labels.test.ts` (1,003ms) and `step-refs.test.ts`
(982ms), so deleting the cross-product outright recovers **zero** wall clock — a suite cannot
finish before its slowest file. It also records that the ticket's own line reference (`:244`) is
stale; the test is at `:329`.

`src/pages/_search.json.test.ts` **is not touched.** Confirmed against the commit list.

---

## The operator's call, put to the operator

The ticket says the corpus's readability is a habit to ask about rather than argue away. Put to
John on 9 August 2026 with the measured cost (0.30s) and both byte counts, as three options: keep
compact with `--pretty`, flip the default back to indented with `--compact` to opt in, or go
compact and drop the flag.

**Answer: keep compact, `--pretty` on demand.** That is what is committed, so no code changed —
but the decision and the fact that it was asked are now written into
`scripts/parse-recipes.mjs` itself, where the next person will wonder about it.

Both paths verified to round-trip: compact 2,450,744 bytes → `--pretty` 4,220,467 bytes → compact
again, hashing identical to where it started.

---

## The gate

```
npm run verify   exit=0   3.7s
  ok  685 recipes checked
  parsed 685 recipe(s) in 27 categories -> src/generated/recipes.json
  Test Files  22 passed (22)
  Tests  1250 passed (1250)
  [build] Complete!
  check-menus: clean
```

Also confirmed by inspection of all seven commits:

- **no `.cook` file edited** — no path under `recipes/` appears in any of them
- **no `--changed` and no `vitest related`** anywhere in `package.json`, `vitest.config.ts`,
  `.github/` or `scripts/`
- **no sweep sampled or weakened** — `step-refs.test.ts:261` ("a ratchet, not a repair") and
  `shopping.test.ts:146` are both untouched and still walk all 685
- **file list clean** — the seven commits touch `vitest.config.ts`, `scripts/parse-recipes.mjs`,
  `src/lib/scaling.test.ts`, `src/components/situation.test.ts` and `docs/gaps/README.md`, and
  nothing else. No ticket-owned file is left staged, modified or untracked.

---

## What still concerns me

**1. The `isolate: false` trade is real and this ticket bought it for 0.20s.** That is the honest
size of it now that it has been measured against the shipped corpus. It is dormant, the config
names the exact line it will look like a bug in, and the way out is one deleted line — but a future
test touching the plan cache will cost someone an afternoon before they read that comment. **If a
reviewer wants that risk off the table, deleting `isolate: false` costs 0.20s of a 799s gate and I
would not argue.** Given the choice fresh I would probably still take it, because the comment is
good; it is close.

**2. The measurements were taken on a busy machine and they wobble.** Two runs of an unchanged tree
came in at 1.65s and 3.31s. Every figure here is a wall clock on a shared laptop with three other
agents committing to the same branch, and the before/after gap (2.5s → 1.66s) is much larger than
the noise, but individual figures should be read as ±0.1s and the outliers are all disclosed rather
than dropped.

**3. The `costOf` identity proof is not committed** (see above). If someone changes `costOf` or
`buildSchedule` later, nothing will re-check that the optional argument stays a pure optimisation.
`scaling.test.ts:683-707` already asserts `buildSchedule` is size-independent, which is the
load-bearing half, so this is a small gap and not a hole.

**4. `src/components/dials.test.ts` failed once, at 08:29, and it is not this ticket.** It is
recorded because someone reading these logs will find it: T-016-02 was mid-flight on the same
branch and landed `8ff61a4` while these runs were going. Verified independent of this ticket before
concluding that — it failed under stock `--pool=forks --isolate` and on the pretty corpus too, and
passes at HEAD. No action here; the ticket that owns it fixed it.

**5. The ticket's own scale figures are ~4× too generous** (933s gate, 9.83s suite, against a
measured 799s and 2.5s). Corrected at the top of this artifact. Anyone planning the rest of S-015
from the ticket text rather than from `docs/knowledge/what-the-checks-cost.md` will over-estimate
what test-suite work can return.
