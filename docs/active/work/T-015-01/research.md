# T-015-01 — Research

What exists, where, and how it connects. No proposals here.

## 1. The two gates, exactly as `package.json` writes them

`package.json:19-20`:

```
verify        = npm run check && npm run recipes && vitest run && astro build && node scripts/check-menus.mjs
verify:mobile = npm run build && node scripts/check-overflow.mjs --width 375,390,768 && node scripts/check-touch.mjs
```

Expanded, the eight commands this ticket has to time separately:

| # | Gate | Stage as its own command | What it reads | What it writes |
| --- | --- | --- | --- | --- |
| 1 | verify | `npm run check` → `node scripts/check-recipes.mjs` | `recipes/**/*.cook`, `src/lib/*.ts` | nothing |
| 2 | verify | `npm run recipes` → `node scripts/parse-recipes.mjs` | `recipes/**/*.cook` | `src/generated/` |
| 3 | verify | `npx vitest run` | `src/**/*.test.ts`, `src/generated/` | nothing |
| 4 | verify | `npx astro build` | `src/`, `src/generated/` | `dist/`, `.astro/` |
| 5 | verify | `node scripts/check-menus.mjs` | `dist/menu/**` | nothing |
| 6 | mobile | `npm run build` = stage 2 + stage 4 | as above | `dist/`, `.astro/` |
| 7 | mobile | `node scripts/check-overflow.mjs --width 375,390,768` | `dist/` | nothing |
| 8 | mobile | `node scripts/check-touch.mjs` | `dist/` | nothing |

`verify:mobile` does **not** contain `verify`. It rebuilds (stage 6) and then sweeps. So the pair
run back to back builds twice, and stage 6 is warm whenever stage 4 has just run — a fact any
"cold" measurement has to deal with explicitly rather than silently.

`check-menus.mjs:25` reads `dist/menu`, so stage 5 depends on stage 4 having run. The other four
verify stages are independent of each other except that stage 3 reads what stage 2 writes.

## 2. Where the sweeps spend their time

`scripts/browser.mjs` is the shared plumbing: a static file server (`serve`), a headless Chrome
launcher (`launch`), a small CDP client (`Cdp`), a page handle (`open`), and a build-moved guard
(`watchBuild`). Neither checker is imported by the site; `astro build` never sees them.

### 2.1 The settle loop — `browser.mjs:222-231`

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

The sleep is at `:227` and the check at `:228`. **The loop cannot reach its check before the
first sleep has elapsed.** Every successful `go()` therefore pays at least one 120ms sleep,
whether or not the override had already taken. Whether that is the whole story — whether some
pages need two or three passes — is a question about the *distribution* of `tries`, which only
instrumentation can answer. This is why the ticket forbids multiplying 120 by a load count.

Two other defects sit alongside it, named by S-015 and not owned by this ticket:

- `browser.mjs:215` registers a `Page.loadEventFired` watcher per navigation with no `off()`.
  `Cdp.on` pushes onto an array that is never pruned, so the watcher list grows once per load and
  every past watcher is invoked on every subsequent load.
- `watchBuild` (`:102-113`) takes the newest mtime before the run and compares after it. The
  comparison happens only at the very end of each checker (`check-touch.mjs:307`,
  `check-overflow.mjs` equivalent), so a run poisoned in its first minute still costs its full
  duration before saying so.

### 2.2 What each sweep actually loads

`check-overflow.mjs:41` defaults `--width` to `375`, and `:121` iterates `for (const width of
widths)` — no extra width is appended. `package.json:20` passes `--width 375,390,768`, so
**overflow sweeps exactly the three widths it is given.**

`check-touch.mjs:72` defaults `--width` to `375,390`. `:79` declares `const DESKTOP = 768`. `:228`
iterates `for (const width of [...widths, DESKTOP])`. `package.json:20` passes it **no** `--width`.
So **touch sweeps three widths — 375, 390, 768 — from a default that names two.** A reader
counting widths from the command line sees one width list of length two and misses a third.

`check-touch.mjs:237-245` loads `/list/` a second time per width, because the page reads its plan
out of `localStorage` and the seed has to be in place before the read. The seed itself is written
once (`seeded`), but the reload is unconditional inside the `/list` branch.

`checked` in both scripts counts *probes*, not navigations: `check-touch.mjs:247-248` increments
once per page per width even where two `go()` calls happened. So the printed "N page views" line
is a floor for the navigation count, not the navigation count.

## 3. The unit counts, before measurement

Counted on this machine, not read off source:

- `find recipes -name '*.cook' | wc -l` → **685**
- `src/generated/recipes.json` is a JSON array of length **685**
- `find dist -name '*.html' -not -path '*/_astro/*' | wc -l` → **710** (matches `pages()`, which
  skips `_astro` and takes every `.html`)
- `find src -name '*.test.ts' | wc -l` → **21** test files

The 227 figure S-015 warns about is traceable: `docs/gaps/README.md` records the collection
splitting **227 pass · 42 fail · 416 we can't say** at one setting of the standing dial. 227 is a
filter result, not a corpus size. Anything that divides a saving by 227 overstates it 3.0×.

Expected navigation count, from the source above and to be confirmed by counting:
`3 × 710 = 2130` for overflow, `3 × 710 = 2130` probes plus 3 extra `/list/` loads for touch.

## 4. Where the checking is wired, and where it is not

- `.github/workflows/ci.yml` runs `npm run verify` on `pull_request` and `workflow_dispatch`
  only. Its own header comment says push-to-main is deliberately excluded because Cloudflare runs
  the same `verify` there.
- No workflow, and nothing else under `.github/`, mentions `verify:mobile`, `check-overflow` or
  `check-touch`.
- `check-overflow.mjs`'s header states the reason it is out of `verify`: it needs a browser CI
  may not have.

So the fifteen-minute gate has no automated caller anywhere. That is context for S-015's argument,
not something this ticket changes.

## 5. Test selection: what the module graph can and cannot see

`vitest related` and `vitest --changed` both select from static import specifiers.

- `.cook` files are read at runtime by `scripts/parse-recipes.mjs` (a build step), never imported.
- `src/generated/recipes.json` **is** imported by the tests, so it is a real graph edge.
- `.gitignore:5` is `src/generated/`, confirmed with `git check-ignore -v
  src/generated/recipes.json` → `.gitignore:5:src/generated/	src/generated/recipes.json`.

The two facts together are the trap: the one file that would select correctly is the one file git
can never report as changed.

`src/lib/collection.test.ts:77-88` is the assertion S-015 breaks — *never claims four unbroken
hours of your attention*, which fails when a hands-on timer reaches 240 minutes.
`recipes/soups/avgolemono.cook:15` carries `~{3%min}`, an unnamed hands-on timer, which is the one
S-015 moved to 300.

## 6. Constraints this ticket runs under

- **Ownership.** `docs/knowledge/what-the-checks-cost.md` (new) and `docs/gaps/README.md`. No
  script, test or config may move. The acceptance criterion is a `git status --porcelain` over
  `scripts/`, `src/`, `package.json` and `.github/` coming back empty.
- **Exit codes from the command.** No pipelines around any measured command. Redirect, then read
  `$?` on the next line.
- **A quiet tree.** `dist/` is served straight off disk during a sweep, so a build running
  underneath swaps pages out mid-run. `watchBuild` can only say the result is not to be believed.
- **The machine is not idle.** Load average at the start of this ticket was **4.57 / 3.42 / 3.75**
  on a 10-core Apple M5, with five other `claude` processes and two `astro dev` servers from a
  different repository alive. This is the same condition S-015's numbers were taken under, and it
  is a fact the page has to state rather than pretend away.
- **T-014-03 may be publishing S-014 on this branch while this runs.** It commits and opens a pull
  request; if it runs a gate it will move `dist/` underneath a sweep. That is exactly the failure
  `watchBuild` reports and the ticket asks for the retry count as a finding.

## 7. What the existing knowledge pages look like

`docs/knowledge/` holds `cooks.md`, `counters.md`, `occasions.md`, `scaling.md`, `voice.md` and
`rdspi-workflow.md`. The house shape, from `counters.md`: an H1, a bolded one-sentence claim, then
numbered or prose sections each of which states its evidence. Tables are used where a number per
row is the point, and every dated measurement says when and against what it was taken —
`docs/gaps/README.md` does this explicitly ("Measured on 7 August 2026, against 685 recipes") and
carries a whole entry about whether a superseded dated block should be refreshed in place.

`docs/gaps/README.md` is a counter-index whose `## What it has` blocks are machine-read by
`scripts/menu-sections.mjs` — but only in the per-counter files, not in `README.md` itself, which
carries no such block. Adding a prose section to it is safe for that parser.

## 8. Open questions measurement has to answer

1. Do the eight stage times sum to the two pipeline totals, or is there overhead the stages hide?
2. How many `go()` calls and how many sleeps actually occur across the pair?
3. What share of sweep wall clock is the 120ms sleep — measured, not multiplied?
4. Does `vitest run --changed` really pass on a broken tree here, and what does `vitest related`
   return for a `.cook` file?
5. How many attempts does a clean sweep take on a machine with other agents on it?
