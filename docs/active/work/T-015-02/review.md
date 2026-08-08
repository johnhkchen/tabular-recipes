# T-015-02 — Review

**What this ticket was for:** give an agent a gate it can run in the middle of Implement without
costing anyone fifteen minutes, and a way to sweep a rendered page without taking the shared
`dist/` hostage.

**Headline: `npm run verify:quick` is 2.9 seconds, `verify:mobile:isolated` completed a full sweep
while the shared `dist/` was deliberately rebuilt underneath it twice — and in the same hour
`npm run verify:mobile` was aborted by a peer's build fourteen times running.** The ticket's argument
demonstrated itself while being tested.

**No code was written.** Every seam this needed already existed. It is, as the ticket said, mostly
an act of naming.

---

## 1. What changed

| path | action | lines |
| --- | --- | --- |
| `package.json` | **modified** — `scripts` block only | +8, **−1** (the `verify:mobile` entry regaining a trailing comma) |
| `docs/knowledge/what-the-checks-cost.md` | **modified** — §11 and §12 appended | **+116, −0**, then a 2-line correction |
| `docs/active/work/T-015-02/**` | created | six phase artifacts and `measurements.md` |

Commits: `5ffe8d2` (the scripts), `706f6d4` (the measurement and the knowledge page), `8b3e3d0`
(the abort count corrected from four to fourteen). All three through `lisa commit-ticket` with
exact `--include` paths. No ordinary `git add`, no `git commit`.

### The six keys added

| key | what it is |
| --- | --- |
| `build:isolated` | `astro build --outDir node_modules/.cache/tabular-recipes/dist-${LISA_TICKET_ID:-local}` |
| `verify:quick` | git-scoped recipe check → that build → `vitest run` |
| `verify:mobile:isolated` | `verify:mobile` with `--outDir` and `--root` on the same private directory |
| `//build:isolated`, `//verify:quick`, `//verify:quick — what it cannot see`, `//verify:mobile:isolated` | the prose |

`package.json` is JSON and cannot hold a comment. The npm `//`-key idiom was used instead, and it
turned out better than a comment: **`npm run` prints them**, so an agent looking up what gates
exist reads the blind spots in the same breath as the names.

## 2. Acceptance criteria, one by one

| criterion | status | evidence |
| --- | --- | --- |
| cheap gate exists as a named script; wall clock across **three consecutive runs**, exit from the command | **met** | 2.85s / 2.90s / 2.94s, all exit 0 — `measurements.md` §1 |
| **under five seconds** | **met**, 2.1s of headroom, at load 11.4 | §1 |
| scopes recipes to changed files, tests to declared files; **fails** on a broken recipe and a broken test, both exit codes | **met** | six labelled runs, §5 |
| `verify:mobile:isolated` builds per-ticket and sweeps it, **while a second build writes shared `dist/`** — completes rather than aborting | **met** | exit 0, 178.15s, two interfering builds timestamped inside the window — §4 |
| `verify` and `verify:mobile` **unchanged in behaviour**; diff shown; pre-merge path still sweeps shared `dist/` | **met** | JSON string comparison prints `IDENTICAL` — §7 |
| blind spots in the comment: cross-recipe invariants, `check-menus`, rendered-page-only | **met, plus a fourth** | `//verify:quick — what it cannot see` |
| **no file under `scripts/` modified** | **met** | `git status --porcelain scripts/` empty; neither commit names a path under it |
| **no ticket file modified** | **met** | `git status --porcelain docs/active/tickets/` shows untracked only |
| `npm run verify` passes | **met** | **6.38s, exit 0** |
| `npm run verify:mobile` passes on a quiet tree | **NOT MET** — §4 below | **fourteen** attempts, fourteen exit 2 |
| only the three permitted paths modified | **met** | `git show --stat` on both commits |

## 3. The measurements that matter

**The gate.** Three consecutive runs at 2.85s, 2.90s, 2.94s, exit 0 each, one-minute load 11.4.
Cold — the first run into a build directory that does not exist yet — 3.26s. Bare, with no suites
named, 6.07–6.74s and all 21 files.

Where the 2.90s goes: `build:isolated` **1.74s** (60%), two suites 1.18s. A full 685-file recipe
check, which a quiet tree skips, is 0.39s more. Stages sum to 2.92s against a 2.90s pipeline.

**The load is the point.** These were taken at 9.6–12.4 where T-015-01's were taken at 1.17–4.69.
A quiet machine gets better than 2.90s, not worse. Nothing was adjusted.

**The sweep.** `verify:mobile:isolated`: **178.15s, exit 0**, 2,130 page views per sweep, both
sweeps clean. `dist/index.html` moved at 14:54:58 and 14:55:31, both inside the 14:54:11 – 14:57:09
window. No guard line in 792 lines of log.

**That 178.15s against T-015-01's 792.77s is not this ticket's saving.** It is T-015-03's
`browser.mjs` reorder, landed on this branch in `4c86890` and `3956ace` while this ticket was in
Design. Every sweep figure here was taken after it, and it is labelled that way rather than
quietly claimed.

## 4. Critical — the one criterion not met, and why it is not a defect in this work

> `npm run verify:mobile` passes on a quiet tree with its exit code captured from the command.

**Fourteen attempts, fourteen exit 2.** Each started with `git status --porcelain` clean. Every
one ended with:

```
dist/ changed while this was reading it — a build running alongside, most likely.
Nothing above is evidence either way. Re-run against a build standing still.
```

126.10s, 31.21s, 10.96s, 8.90s, 30.40s, 17.55s, 7.42s, 156.20s, 75.14s, 10.07s, 12.32s, 9.05s,
8.21s, 99.93s. **The tree was quiet; the shared `dist/` was not.** Four Lisa panes are working this branch and each rebuilds `dist/` every minute or so.
Since T-015-03's `3956ace` the guard is asked every hundred pages, so the abort now arrives in
seconds instead of at the end — which is why the column gets faster rather than slower.

**Three reasons this is not a fault in the change:**

1. **`verify:mobile` is byte-identical.** Both script strings parsed out of JSON and compared
   against `HEAD:package.json` printed `IDENTICAL`. `git diff -U0 package.json` showed exactly one
   deleted line: the same entry regaining a trailing comma because keys were appended after it.
2. **The guard is behaving correctly.** A build that moves under a sweep makes the result
   meaningless in either direction. Exit 2 is the right answer to the question that was asked.
3. **It is the condition the ticket exists to route around.** The same command, pointed at a
   private directory, completed on its first attempt *through two rebuilds staged on purpose*:

   | | attempts | completions |
   | --- | --: | --: |
   | `verify:mobile:isolated` | 1 | **1** |
   | `verify:mobile` | **14** | **0** |

**What a human should take from this:** on a four-agent board the shared `dist/` cannot be swept
at all, and the criterion as written assumes a quiet board rather than a quiet tree. Confirming it
needs someone to pause the run and execute one command; nothing in the repository needs to change
for that to go green. That is why this is filed as a disputed criterion rather than a block —
see `review-disposition.json`.

## 5. Two things in the design a reviewer should push on

**`E` in the failure table is uncomfortable and it is published rather than buried.** With a real
failing test in `src/lib/layout.test.ts`, `npm run verify:quick -- src/lib/time.test.ts` exits
**0**. Name the wrong suite and the gate is green on a broken tree. That is what "run only the
suites your files reach" means; it is not a bug, and it is the reason `npm run verify` still gates
the merge and the reason the no-argument fallback runs all 21 (`F`, exit 1).

**The recipe scoping is two git commands, not one, and case `C` is why.** For a brand-new
untracked `.cook` file, `git diff --name-only --diff-filter=d HEAD` printed nothing and
`git ls-files --others --exclude-standard` printed the file. Scoped off `git diff` alone — which
is what the ticket's §1 suggests literally — the gate would have exited **0** on the file most
likely in `recipes/` to be broken.

## 6. Test coverage

No code, so no unit tests. What stands in for them, and how each is falsifiable:

| claim | falsifier | result |
| --- | --- | --- |
| under five seconds | three timed runs, exit from the command, load recorded | **2.85 / 2.90 / 2.94** |
| catches a broken recipe (edited) | `servings` deleted, a real `REQUIRED_META` | **exit 1**, `1 of 1 file(s)` |
| catches a broken recipe (added, untracked) | a new `.cook` with no metadata | **exit 1** |
| catches a broken test | a failing `it()` in a real suite | **exit 1** |
| **really** scopes | same break, different suite named | **exit 0** — scoping is real |
| the bare fallback still catches it | same break, no suite named | **exit 1** |
| private build survives a peer's build | shared `dist/` rebuilt twice mid-sweep | **exit 0**, no guard line |
| `verify` / `verify:mobile` unchanged | JSON string comparison, not a text diff | `IDENTICAL` |
| nothing under `scripts/` moved | restricted `git status`, and `git show --stat` on both commits | empty |

All six failure demonstrations ran in a `git clone --local` with `node_modules` symlinked — the
method T-015-01 used — **so the shared branch was never held broken** while three peers wrote to
it.

## 7. Open concerns and limitations

1. **Nothing reaps `node_modules/.cache/tabular-recipes/`.** 29 MB per ticket; three directories
   were already there at the end of this ticket. `npm ci` clears it and nothing else does. Not in
   scope, not solved, named here.
2. **A second generation of this ticket was running the whole time.** `.lisa/signals/pane-0.lease`
   and `lisa claim` both confirm attempt 3 holds the lease, but generation 2 was still executing
   `npm run verify:mobile:isolated` at 15:00 using this ticket's committed script. Its
   `package.json` was read rather than discarded — **its build location was better than this
   attempt's plan and was kept** — and its one wrong choice (running `npm run recipes` inside the
   cheap gate, which the ticket's §3 says must be a blind spot) was corrected. `LISA_TICKET_ID` was
   overridden to `T-015-02-a3` for the measured sweeps so the two generations did not fight over
   one directory. **A person should know Lisa left a superseded attempt running.**
3. **The gate's blind spot list gained a fourth entry the ticket did not name.** `verify:quick`
   does not run `npm run recipes`, so `astro` and `vitest` read `src/generated/recipes.json` as it
   stands: `check-recipes` sees your `.cook` edit, the build and the tests do not. That is a
   consequence of keeping cross-recipe invariants out, and it is written into the comment.
4. **Windows is not supported by the new entries.** `${VAR:-default}` and `$( … )` are `sh`. CI is
   `ubuntu-latest` and the developers are on macOS, so no path in this project hits it.
5. **The `//` keys make `npm run` long.** Four paragraphs now print above the script list. That is
   a deliberate trade — see §1 — but a reviewer may reasonably prefer them shorter.
6. **`verify:mobile:isolated` was measured once, not three times.** One completion out of one
   attempt is a completion, but it is a single sample and the sweep's own history
   (`what-the-checks-cost.md` §7) is not reassuring about single samples.

## 8. What this deliberately did not do

Rewriting the 39 tickets that name `npm run verify` is **T-015-05's**, in one place rather than 39
— no ticket file was touched. Teaching `check-menus.mjs` a `--root` is a change under `scripts/`,
which is **T-015-03's**. Putting the sweep in CI is **T-015-04's**, and it now has the two command
names it was waiting on.
