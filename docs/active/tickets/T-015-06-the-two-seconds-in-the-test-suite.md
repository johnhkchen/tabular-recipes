---
id: T-015-06
story: S-015
title: the-two-seconds-in-the-test-suite
type: task
status: done
priority: medium
phase: done
depends_on: [T-015-01, T-014-03]
---

## Context

The test suite is about two seconds of a fifteen-minute problem. **This ticket is small on purpose
and it is the one to cut if S-015 needs to be shorter.**

**You own `scripts/parse-recipes.mjs`, `vitest.config.ts` (new),
`src/components/situation.test.ts` and `src/lib/scaling.test.ts`.** Do not touch
`src/pages/_search.json.test.ts`, `src/lib/step-labels.test.ts` or anything under `scripts/` other
than `parse-recipes.mjs`.

**Be honest about the scale in the work artifact.** `vitest run` is 9.83s cold, 5.05s warm, against
a combined gate of 933s. Everything below is at most about 1% of the total. It is worth doing
because it is cheap, not because it is significant, and a work artifact that implies otherwise is
worse than one that admits it.

### 1. Stop pretty-printing the corpus

`src/generated/recipes.json` is 4,199,816 bytes for 685 recipes. Seventeen of twenty-one test files
reach it, and Vite turns it into a 4,702,116-byte JavaScript module body that each forked worker
compiles from scratch. **The expense is not parsing** — `JSON.parse` of the file is 11–12ms.

`JSON.stringify(recipes, null, 2)` at `scripts/parse-recipes.mjs:229` becomes
`JSON.stringify(recipes)`. Measured effect: the suite goes from 4.51/5.20/6.26s to 3.44/3.69/4.18s
across three runs each, all 21 files and 1,229 tests passing.

The file is gitignored (`.gitignore:5`) and every consumer either imports it or `JSON.parse`s it,
so nothing breaks. **The cost is that a person can no longer open it and read a recipe.** If that
is a habit worth keeping, add `--pretty` rather than arguing the habit away — ask, do not decide
unilaterally.

### 2. A vitest config, with its risk written into it

There is no `vitest.config.*` or `vite.config.*` and no `test` block in `astro.config.mjs`, so the
defaults apply: pool `forks`, `isolate: true`. A config with `pool: 'threads'` and `isolate: false`
measured 3.44/3.69/4.18s down to 3.23/3.50/3.25s on top of §1.

**The risk is real and currently dormant, and the config file must say so.** Dropping isolation
means test files share a module registry. `src/lib/plan.ts:91` holds `let cache` and `:243` holds
`let wired`. Today only `src/components/scaling-words.test.ts:14` imports from `plan.ts` and it
takes a const, so nothing bites — **but a future test exercising that cache would fail in a way
that looks like a bug in the code and is actually a line in this config.** Write that in the file,
naming `plan.ts:91`, so the next person finds the explanation where they will be looking.

Verified as not blocking: no `process.chdir`, no `vi.mock` / `vi.spyOn` / `vi.useFakeTimers` /
`vi.stubEnv` anywhere in `src/`, and every fs-writing test uses `mkdtempSync` with `afterAll`
cleanup. **Re-check all of that** rather than trusting this list — it was true when measured.

### 3. Two real defects while you are in there

- **`costOf` called without the schedule that exists to prevent this.** `scaling.ts:450` falls
  through to `buildSchedule(recipe)`, whose tree parameter defaults to `buildTree(recipe)`.
  `situation.test.ts:104` does 685 recipes × 8 sizes — about 5,480 full tree-and-schedule rebuilds
  in one `it`. `scaling.test.ts:601, :614, :713, :727` repeat it for roughly 7,500 more.
  `scaling.ts:444` documents the argument against exactly this misuse; `schedule.test.ts:502`
  shows the right shape. **The computed values are identical** — `scaling.test.ts:683-707` already
  asserts `buildSchedule` is size-independent.
- **A duplicated subprocess spawn.** `scaling.test.ts:352` and `:358` are byte-identical
  `run(write('probe-bare', ...))` calls. Capture the result once and read `.out` at `:352` and
  `.code` at `:358`. Measured at 120–134ms, on the suite's critical path.

### 4. What not to do

**Do not adopt `--changed` or `vitest related`.** S-015 records the proof: a broken `.cook` file
makes `vitest run` exit 1 while `vitest run --changed` prints *"No test files found"* and exits 0.

**Do not weaken a sweep to make it faster.** `step-refs.test.ts:261` walks all 685 files through
the real checker in 552ms — the sweep *is* the test, and its own comment calls it "a ratchet, not a
repair." `shopping.test.ts:146` is the same shape. Leave both.

Record in `docs/gaps/README.md`, do not attempt: the 646ms cross-product in
`_search.json.test.ts:244`, which guards a real deduplication regression and is **not** on the
critical path, so sampling it may save nothing at all while trading a proof for evidence.

## Acceptance Criteria

- The work artifact states up front that this ticket is **about 1% of the combined gate**, with the
  measured figures, and does not imply otherwise anywhere.
- The suite's wall clock is pasted **before and after, three consecutive runs each**, with the exit
  code taken from the command rather than a pipeline.
- All 21 files and **1,229 tests still pass** after every change, shown at each step and not only
  at the end.
- `vitest.config.ts` carries a comment naming `src/lib/plan.ts:91` and what `isolate: false` costs.
- The `process.chdir` / `vi.*` / `mkdtempSync` survey is **re-run**, not inherited, and its result
  recorded.
- Every `costOf` call listed in §3 passes its schedule, and the computed values are shown identical
  before and after — not assumed identical because the API says so.
- Whether the generated corpus should stay human-readable is **put to the operator** rather than
  decided here; if it stays, a `--pretty` flag exists.
- The `_search.json.test.ts` cross-product is recorded in `docs/gaps/README.md` and **not touched**.
- No `.cook` file is edited, no `--changed` selection is introduced, and no whole-collection sweep
  is sampled or weakened.
- `npm run verify` passes.
- Only `scripts/parse-recipes.mjs`, `vitest.config.ts`, `src/components/situation.test.ts`,
  `src/lib/scaling.test.ts`, `docs/gaps/README.md` and `docs/active/work/T-015-06/**` are modified.
