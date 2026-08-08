# T-015-01 — Progress

Plan step numbering follows `plan.md`.

| step | what | state |
| --- | --- | --- |
| 1 | Counts and the false green | **done** |
| 2 | Eight stage timings, cold + warm + both pipelines whole | **running** |
| 3 | Settle loop instrumented | pending step 2 |
| 4 | `measurements.md` in the work artifact | pending |
| 5 | `docs/knowledge/what-the-checks-cost.md` | pending |
| 6 | `docs/gaps/README.md` | pending |
| 7 | No-fix proof and `npm run verify` | pending |

## Deviation from the plan, recorded before it was acted on

`plan.md` orders the steps 1 → 7, and step 2 takes the better part of an hour. It was started
while the Research and Design artifacts were still being written, because writing markdown builds
nothing and reads nothing under `dist/`, so it cannot perturb a sweep. Nothing else about the
ordering moved: no number reached an artifact before it had been measured.

## Step 1 — done

Counts, on this machine:

| count | command | result |
| --- | --- | --- |
| `.cook` files | `find recipes -name '*.cook' \| wc -l` | **685** |
| recipes in the generated JSON | `node -e` over `src/generated/recipes.json` | **685** (a JSON array) |
| built pages | `find dist -name '*.html' -not -path '*/_astro/*' \| wc -l` | **710** |
| test files | `find src -name '*.test.ts' \| wc -l` | **21** |

Confirmed independently by the tools' own output during the cold run: `check-recipes` says
`all 685 file(s) draw a table`, `vitest` says `Test Files 21 passed (21) / Tests 1229 passed
(1229)`, `astro build` says `710 page(s) built`, `check-menus` says `22 counter(s): 930 slug(s)
listed, 930 printed.`

The false green, in `scratchpad/falsegreen/` — a `git clone --local` of this repository with
`node_modules` symlinked in, `recipes/soups/avgolemono.cook:15` moved from `~{3%min}` to
`~{300%min}`, and `node scripts/parse-recipes.mjs` rerun:

| command | exit | what it said |
| --- | --: | --- |
| `npx vitest run src/lib/collection.test.ts` | **1** | `1 failed \| 10 passed (11)`, at `collection.test.ts:87` — `+ "avgolemono: 300 min"` |
| `npx vitest run --changed` | **0** | `No test files found, exiting with code 0` |
| `npx vitest related recipes/soups/avgolemono.cook --run` | **0** | `No test files found, exiting with code 0` |
| `npx vitest related src/generated/recipes.json --run` | **1** | `1 failed \| 16 passed (17)` — the same assertion |

`git check-ignore -v src/generated/recipes.json` →
`.gitignore:5:src/generated/	src/generated/recipes.json`, exit 0.

**S-015's central argument is reproduced, not refuted.** The tree is genuinely broken, the
targeted run proves it, and `--changed` reports success. The one selector that works —
`related src/generated/recipes.json`, 17 files — is the one git can never see move.

## Step 2 — running

`scratchpad/stages.zsh`. Cold `verify`, all five stages, exit 0 throughout:

| stage | seconds | exit |
| --- | --: | --: |
| `npm run check` | 0.58 | 0 |
| `npm run recipes` | 0.56 | 0 |
| `npx vitest run` | 3.92 | 0 |
| `npx astro build` | 1.91 | 0 |
| `node scripts/check-menus.mjs` | 0.04 | 0 |
| **sum** | **7.01** | |

Load average was 1.49–1.53 across all five. **S-015 records 14.80s for the same gate**, taken at a
load average around 4.5. That disagreement is real and is the first entry for the disagreements
section; it does not change any downstream ticket, because `verify` was never the problem.

Remaining in this step: cold sweeps, warm pass, both pipelines whole.
