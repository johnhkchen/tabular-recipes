import { defineConfig } from 'vitest/config';

/*
 * How the test suite is run, and the one thing it is trading away to run faster.
 *
 * BEFORE THIS FILE EXISTED there was no vitest or vite config at all, so the defaults applied:
 * pool `forks`, `isolate: true`. Every test file got its own child process and its own module
 * registry, and eighteen of the twenty-two files import src/generated/recipes.json — a 2.4MB
 * corpus that each fresh registry compiles from scratch.
 *
 * Measured on this repository, interleaved A/B at the same machine load rather than as two
 * blocks an hour apart, because the suite has been seen to move by more than a second between
 * runs purely on how many other things were compiling:
 *
 *     forks + isolate: true   (the default)   2.44s  2.38s
 *     threads + isolate: true                 2.23s  2.29s
 *     threads + isolate: false (this file)    2.05s  2.05s
 *     forks + isolate: false                  2.13s  2.12s
 *
 * All four report the same tests passing and the same tests failing. The configuration changes
 * what the suite costs and nothing about what it says.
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
 * `pool: 'threads'`. That was measured at 2.23s / 2.29s above — a little under half the saving,
 * with none of the risk, and it needs no other change.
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
