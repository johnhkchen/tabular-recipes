import { defineConfig } from 'vitest/config';

/*
 * How the test suite is run, and the one thing it is trading away to run faster.
 *
 * BEFORE THIS FILE EXISTED there was no vitest or vite config at all, so the defaults applied:
 * pool `forks`, `isolate: true`. Every test file got its own child process and its own module
 * registry, and eighteen of the twenty-two test files reach src/generated/recipes.json — a 2.4MB
 * corpus that each fresh registry compiles from scratch. Seventeen import it outright;
 * src/components/dials.test.ts gets there through src/pages/search.json.ts.
 *
 * Measured on this repository, interleaved A/B — one round of all four, then the next — rather
 * than as four blocks an hour apart, because the suite has been seen to move by more than a
 * second between runs purely on how many other things were compiling. Four rounds, wall clock,
 * exit code read from the command; corpus as it actually ships, which is the compact one:
 *
 *                                             r1     r2     r3     r4
 *     forks + isolate: true   (the default)   1.86s  1.93s  1.87s  1.89s
 *     threads + isolate: true                 1.77s  1.81s  1.81s  1.90s
 *     threads + isolate: false (this file)    3.63s* 1.68s  1.67s  1.68s
 *     forks + isolate: false                  1.70s  1.67s  1.69s  1.68s
 *
 *     * an outlier, left in rather than dropped. Three consecutive runs of exactly this
 *       configuration on its own came in at 1.65 / 1.65 / 1.66s, and rounds 2-4 agree with
 *       those; something else on the machine owned that 1.9s. It is recorded because a table
 *       that quietly deletes its worst number is not a measurement.
 *
 * All four report 22 files and 1,250 tests passing and exit 0. The configuration changes what
 * the suite costs and nothing whatever about what it says.
 *
 * READ THE TABLE HONESTLY: `isolate: false` is worth about 0.20s and the pool is worth about
 * 0.05s, and forks-without-isolation is indistinguishable from threads-without-isolation. The
 * saving here is small in absolute terms and it is the smaller half of what T-015-06 did — the
 * corpus going compact (scripts/parse-recipes.mjs) was worth about 0.30s on its own.
 *
 * WHAT `isolate: false` COSTS. Test files no longer get a fresh module registry. A module
 * evaluated for one file is reused by the next, so anything a module holds at module scope
 * survives across file boundaries — in the order vitest happened to run them.
 *
 * In this repository that is exactly two bindings, and both are in one file:
 *
 *     src/lib/plan.ts:91    let cache: PlanItem[] | null = null
 *     src/lib/plan.ts:243   let wired = false
 *
 * They are the only module-level mutable state in the whole of src/ outside the tests.
 *
 * TODAY NOTHING BITES, because the only test file that imports plan.ts at all is
 * src/components/scaling-words.test.ts:14, and it takes MULTIPLIERS, which is a const.
 *
 * THE DAY IT STOPS BEING DORMANT, here is what it will look like: a new test exercises the plan
 * cache, passes on its own, and fails when the whole suite runs — or passes and fails depending
 * on run order. It will look like a bug in src/lib/plan.ts:91. It will be this line. That is
 * the entire reason this comment names the file and the line number: so the next person finds
 * the explanation where they are already standing.
 *
 * THE WAY OUT, if that trade stops being worth it, is to delete `isolate: false` and keep
 * `pool: 'threads'`, which needs no other change and carries none of the risk. Be clear about
 * what that costs and what it buys: the table above puts it at 1.77-1.90s against the stock
 * 1.86-1.93s, so it gives back nearly the whole of this file's saving and keeps roughly 0.05s.
 * Take it anyway the moment a test wants the plan cache. 0.20s is not worth an afternoon spent
 * reading src/lib/plan.ts looking for a bug that is not there.
 *
 * WHAT WAS CHECKED BEFORE DROPPING ISOLATION, and what to re-check rather than inherit — every
 * one of these was re-run against the tree as it stands, not carried over from the ticket:
 *
 *     process.chdir                                     nowhere in src/
 *     vi.mock / doMock / spyOn / useFakeTimers /
 *       setSystemTime / stubEnv / stubGlobal / hoisted   nowhere in src/
 *     fs.mkdtempSync                                    4 sites, every one of them paired with
 *                                                       afterAll(() => fs.rmSync(dir, ...)):
 *                                                       scaling.test.ts:264, step-labels.test.ts:263,
 *                                                       washing-up.test.ts:250, step-refs.test.ts:127
 *
 * Any of those appearing later is a reason to re-open this file, not a reason to debug the test.
 *
 * WHAT IS DELIBERATELY NOT SET: fileParallelism, maxWorkers, sequence.*, deps.*, cache. None of
 * them was measured here, and a saving nobody measured is not a saving.
 */
export default defineConfig({
  test: {
    pool: 'threads',
    isolate: false,
  },
});
