# T-015-02 — Research

What exists today, where, and what each piece can already do. No proposals here.

---

## 1. The two gates, as they are written

`package.json:19-20`, quoted exactly:

```json
"verify":        "npm run check && npm run recipes && vitest run && astro build && node scripts/check-menus.mjs",
"verify:mobile": "npm run build && node scripts/check-overflow.mjs --width 375,390,768 && node scripts/check-touch.mjs"
```

The whole `scripts` block is nine entries: `recipes`, `check`, `dev`, `build`, `preview`, `test`,
`verify`, `verify:mobile`. Nothing else has a name. **That is the fact S-015 is built on** — an
agent halfway through an edit has two gates to choose between, and both build into the shared
`dist/`.

`justfile` mirrors three of them (`dev`, `verify`, `recipes`, plus `check *files`), so the just
recipes are a second surface that names the same two gates.

## 2. What they cost, measured (T-015-01, `docs/knowledge/what-the-checks-cost.md`)

| gate | measured | note |
| --- | ---: | --- |
| `npm run verify` whole | **6.55s** | warm, exit 0 |
| `npm run verify:mobile` | **792.77s** as a sum of stages | **never measured whole — it has never been observed to finish** |

Stage detail for `verify` (cold / warm), from §2 of that page:

| stage | cold | warm |
| --- | ---: | ---: |
| `check-recipes.mjs` (all 685) | 0.58s | 0.58s |
| `parse-recipes.mjs` | 0.56s | 0.56s |
| `vitest run` (1,229 tests, 21 files) | 3.92s | 4.52s |
| `astro build` (710 pages) | 1.91s | 2.21s |
| `check-menus.mjs` | 0.04s | 0.04s |

Two numbers matter for a five-second budget:

- **`vitest run` is the largest single stage** — 3.92–4.52s of a 6.55s gate. A cheap gate that runs
  all 21 test files has already spent its budget before it builds.
- **The stage harness paid ~0.7s per `npx` invocation** (§2's note on why five stages summing to
  7.91s sit inside a 6.55s pipeline). Binaries called straight off `node_modules/.bin` from a
  package.json script do not pay that. `npm run <script>` nested inside another script is a
  separate cost, unmeasured here.

§8 of the same page reproduces the module-graph result: `vitest --changed` and `vitest related`
both return **exit 0, "No test files found"** on a genuinely broken tree. `.cook` files, `.astro`
templates and the `.css` that `breakpoints.test.ts` reads are all outside the import graph, and the
one edge that works — `src/generated/recipes.json` — is gitignored at `.gitignore:5`. **Test
selection cannot be derived here.** It has to be declared.

## 3. The four ingredients that already exist

Every part of a cheap, isolated gate is present today. None of it needs code.

**a. `check-recipes.mjs` takes file arguments and writes nothing.**
Its header, `scripts/check-recipes.mjs:4-5`, documents `node scripts/check-recipes.mjs
recipes/braises/*.cook` alongside the no-argument whole-collection form; `:12` says *"Writes
nothing, so any number of these can run at once."* With no arguments it checks all 685 (0.58s), so
an empty argument list is not a no-op — it is a full run.

**b. `astro build` takes `--outDir`.** Astro 7.1.6; `astro.config.mjs` sets no `outDir`, so the
default `dist/` is what every current script writes.

**c. Both sweeps take `--root`.** `check-overflow.mjs:41` and `check-touch.mjs:71` are the same
line: `const root = resolve(ROOT, flag('root', 'dist'))`. `resolve` against the repo root, so both
relative and absolute paths work. Critically, **the build-moved guard follows `--root`**:
`check-overflow.mjs:108` and `check-touch.mjs:207` call `watchBuild(root)`, and `browser.mjs:102-113`
takes the newest mtime under whatever directory it was handed. Point `--root` somewhere private and
the guard watches that private directory instead of the contended one.

**d. `LISA_TICKET_ID` is in every ticket agent's environment.** So a per-ticket directory name needs
no argument and no lookup.

## 4. The contention this is meant to end — including right now

The ticket cites two agents who built this by hand:

- `T-011-06/review.md:244-252` — the sweep re-run against `--outDir <scratch>/dist-t01106` with
  `--root` pointed at it, written out as four lines, exit 0.
- `T-010-02/progress.md:81-84` — *"The first run aborted with `dist/ changed while this was reading
  it`… Re-run against an isolated build (`astro build --outDir <scratch>/dist`) standing still."*

To those two, this research adds a third and a fourth:

- `T-014-03/progress.md:170-185` — **eighteen minutes of deliberate idling**, then a deviation:
  a whole `git worktree add --detach` at the same commit, purely to get a `dist/` nobody else was
  writing.
- **A live one.** At 14:39 on 8 August 2026, while this research was being written, `ps` showed two
  peer sweeps on this machine:

  ```
  52597  07:49  sh -c npm run build && node scripts/check-overflow.mjs --width 375,390,768 && node scripts/check-touch.mjs
  60733  01:55  node scripts/check-touch.mjs
  61530  00:57  node scripts/check-overflow.mjs --root <scratchpad>/dist-frozen --width 375,390,768
  ```

  `52597` is `verify:mobile` verbatim, seven minutes in and reading the shared `dist/`.
  `61530` is a **fourth agent that had already invented the isolated root by hand** — a frozen
  build in its own scratchpad. Four independent hand-rollings of the same idea, and no name for it.

The consequence for this ticket's own verification is immediate and worth stating plainly:
**`npm run verify` cannot be run right now without breaking a peer.** It ends in `astro build`,
which rewrites the shared `dist/` that pid 60733 is mid-sweep on, and `check-menus.mjs` reads
`dist/menu` from that same tree. The cheap gate under design here is the only one of the three that
would be safe to run at 14:39.

`git status --porcelain` is otherwise clean apart from thirteen untracked S-015/S-016 story and
ticket files. `dist/index.html` was written at 14:32:11 — by pid 52597, not by anything of mine.

## 5. Where the blind spots live, in source

The three the ticket names, each located:

**Cross-recipe invariants live in `parse-recipes.mjs`, deliberately.** The comment at
`parse-recipes.mjs:106-113` is explicit: *"Checked here rather than in check-recipes.mjs for the
same reason the counters are checked in both: this is the only place that sees the whole collection
at once. check-recipes.mjs runs on whichever files you name, so on a partial run it cannot answer
the question that matters."* So slug uniqueness, `pairs-with` resolution and mutualisation, dish and
kit variants and counter inheritance are all outside a file-scoped check **by design, not by
oversight**.

And they cannot pass mid-story anyway: `T-001-07/progress.md:93-98` records an agent unable to run
`npm run recipes` to completion at all, because three peers were writing `recipes/` and the build
died on the first `pairs-with` pointing at a recipe not yet written.

**`check-menus.mjs` cannot read an isolated build.** `check-menus.mjs:25` is
`const DIST = path.join(ROOT, 'dist/menu')` — a constant. The file parses no `argv` at all; its
header (`:4`) documents exactly one invocation, `npm run build && node scripts/check-menus.mjs`. It
costs 0.04s and it answers a question nothing else asks: whether a slug listed on a counter prints
on the page. **A ticket that owns `src/data/counters.json` keeps running it**, against the shared
`dist/`.

**Anything only a rendered page shows** — sideways scroll (`check-overflow`), tap-target size and
the sticky column (`check-touch`). 4,263 page loads, ~13 minutes, and per `what-the-checks-cost.md`
§7 it finishes about one attempt in three.

## 6. Constraints this ticket works inside

**File ownership.** The ticket's own line: *"You own `package.json`'s `scripts` block."* T-015-03
holds `scripts/browser.mjs`, `check-overflow.mjs` and `check-touch.mjs` — and is actively running
against them right now (pid 61530). T-015-05 holds the 72 lines across ticket files that name
`npm run verify`, and `CLAUDE.md`. T-015-04 holds `.github/workflows/**` and `wrangler.jsonc`.
T-015-06 holds `parse-recipes.mjs` and a new `vitest.config.ts`.

The last acceptance criterion narrows it further: only `package.json`,
`docs/knowledge/what-the-checks-cost.md` and `docs/active/work/T-015-02/**` may be modified.
**So the gate has to fit inside package.json.** No new file under `scripts/`, no `.gitignore` entry,
no config file.

**npm script mechanics, tested rather than assumed** (throwaway package.json in the scratchpad,
npm 11.16.0, node v24.18.1):

| mechanic | result |
| --- | --- |
| `npm run a -- x.test.ts` where `a` is `echo START && echo MIDDLE` | args land at the **very end** of the whole string: `echo MIDDLE x.test.ts` |
| `sh -c '… "$@" …' --` as the script body | `"$@"` receives the appended args correctly, **including one containing a space** |
| `"//a"` and `"//a 2"` keys in `scripts` | accepted, never run, and **printed by bare `npm run`** with their text |

Two things follow. First, a plain `&&` chain can only accept arguments on its **last** command.
Second, **package.json is JSON and has no comments**, so the ticket's requirement to write the
budget and the blind spots "into the script's comment" has exactly one mechanism: sibling `//` keys,
which have the useful property of being displayed by the command an agent runs to discover gates.

**What is gitignored** (`.gitignore`): `node_modules/`, `dist/`, `.astro/`, `src/generated/`,
`.lisa/`, plus three machine-local entries. `dist/` matches a directory named exactly `dist` — a
sibling `dist-T-015-02/` at the repo root would be **untracked and visible in every peer's
`git status`**, and the assignment forbids leaving ticket-owned files untracked. Any scratch build
directory has to land inside a path already ignored, or outside the repository.

**Shared writes that remain shared.** `parse-recipes.mjs` writes `src/generated/recipes.json`;
`astro build` writes `.astro/` and `node_modules/.vite` whatever `--outDir` says. A cheap gate can
stop contending for `dist/`; it cannot stop contending for those without touching files this ticket
does not own. That is a limitation to document, not to fix here.

## 7. How a ticket declares what its tests can reach

Every ticket in S-015 and S-016 opens with the same sentence shape — **"You own `<paths>`"**
(`T-015-01:18`, `T-015-02:16`, `T-015-03:16`, `T-015-04:16`, `T-015-05:17`, `T-015-06:17`). That
line, not a module graph, is the declaration S-015 says to take test scope from. It is prose written
for a human, so nothing can parse it: **the agent reads its own ownership line and passes the
suites as arguments.** Vitest treats positional arguments as substring filters on test file paths,
so `src/lib/layout` selects `src/lib/layout.test.ts`.

The 21 test files are `src/lib/*.test.ts` (16), `src/components/*.test.ts` (3),
`src/pages/_search.json.test.ts` and `src/styles/breakpoints.test.ts`.

## 8. Assumptions carried into Design

1. **A five-second budget with all 21 test files in it is not reachable** — vitest alone is
   3.92–4.52s. The budget only closes if the suites are scoped. Unscoped has to be measured and
   reported too, not hidden.
2. **Recipe filenames contain no spaces**, so an unquoted `$(git diff …)` expansion is safe. 685
   files, all kebab-case.
3. `git diff --diff-filter=d` excludes deletions, which is why the ticket names it: a deleted
   `.cook` path handed to `check-recipes.mjs` would be a read of a file that is gone.
4. `git diff … HEAD` sees staged and unstaged changes but **not untracked new files**. A ticket that
   adds a recipe is the ordinary case in S-016, so untracked has to be considered in Design.
5. The sweeps finish about one attempt in three (`what-the-checks-cost.md` §7). Any acceptance
   criterion requiring a completed sweep should be expected to need retries, and a hang must be
   recorded as a hang rather than retried silently.
