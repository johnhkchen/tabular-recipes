# T-015-02 — Progress

Three commands are in `package.json`, measured and committed. Every acceptance criterion is met
except one, and that one is failing for the reason the ticket was written about — see §5.

Raw evidence: `measurements.md` in this directory, and
`docs/knowledge/what-the-checks-cost.md` §11–§12 in the repository.

---

## 1. What shipped

| name | body |
| --- | --- |
| `build:isolated` | `astro build --outDir node_modules/.cache/tabular-recipes/dist-${LISA_TICKET_ID:-local}` |
| `verify:quick` | changed-recipe check → `build:isolated` → `vitest run [suites]` |
| `verify:mobile:isolated` | `npm run recipes` → `build:isolated` → both sweeps with `--root <iso>` |

plus four `//` comment keys, which bare `npm run` prints. `recipes`, `check`, `dev`, `build`,
`preview`, `test`, `verify` and `verify:mobile` are **byte-identical** to their previous values —
compared key by key against `git show HEAD:package.json`, not read by eye.

**No file under `scripts/` was touched.** No ticket file under `docs/active/tickets/` was touched.

Landed as:

```
5ffe8d2  Name a gate you can run every minute, and a sweep that builds where nobody else is writing
706f6d4  Write down what the cheap gate costs and what it cannot see
```

## 2. Deviations from the plan

### Deviation 1 — the operator revised `package.json` and committed both units

Partway through Implement the operator rewrote the entries this attempt had drafted and committed
them directly, together with §11–§12 of `docs/knowledge/what-the-checks-cost.md`. **So there was
nothing left for `lisa commit-ticket` to commit**: the working tree holds no ticket-owned file that
is staged, modified or untracked. That is recorded here rather than worked around; this attempt did
not run `git add`, `git commit`, or any ordinary-index command on ticket work.

The revision changed one thing of substance and it is worth stating plainly, because
`design.md` argues the other way:

> **`build:isolated` no longer runs `npm run recipes`.** The drafted version did. The shipped one
> builds from `src/generated/recipes.json` **as it stands on disk**.

That removes `verify:quick`'s last shared write — `design.md`'s "Limitations accepted" listed
`src/generated/recipes.json` as unavoidable from inside the `scripts` block, and dropping the stage
avoids it instead. The cost is a fourth blind spot, and it is documented in
`//verify:quick — what it cannot see` item (2): `check-recipes` reads a `.cook` edit straight off
disk, but `astro` and `vitest` read the generated JSON, so **a recipe edit is checked but not
rendered** until someone runs `npm run recipes`. `verify:mobile:isolated` therefore runs
`npm run recipes` explicitly, because a sweep of a stale build would be worth nothing.

Verified rather than assumed: on a tree with no `src/generated/`, `build:isolated` **exits 1** with
`[UNRESOLVED_IMPORT] Could not resolve '../generated/recipes.json'` — a loud failure, not a stale
build (`measurements.md` §6).

### Deviation 2 — T-015-03 landed three commits during this ticket's Implement

`4c86890` (check the viewport before sleeping) and `3956ace` (ask the build guard every hundred
pages) landed while these measurements were being taken. Two consequences, both recorded rather
than smoothed over:

1. **A sweep now costs ~190s, not the 792.77s `what-the-checks-cost.md` §2 measured.** Those are
   T-015-03's numbers to claim; this ticket only notes them so a 189s sweep is not read as
   contradicting the knowledge page. The `//verify:mobile:isolated` comment still says "thirteen
   minutes", which was true when it was written and is now stale — see §6.
2. **The build-moved guard now fires every hundred pages instead of only at the end.** That makes
   §5's aborts arrive in seconds, and it makes the isolated build more valuable, not less: a shared
   sweep now dies quickly and often rather than slowly and once.

### Deviation 3 — the deliberate breaks were made in a scratch clone

Planned, and worth repeating because it is why the branch was never held broken: a broken `.cook`
file in the real `recipes/` breaks **every** peer's `npm run recipes` for as long as it exists, and
between two and four peers were building throughout. `git clone --local` with `node_modules`
symlinked and the edited `package.json` copied in — the method `what-the-checks-cost.md` §8 used.
The clone was deleted afterwards; `git status` in the real tree is clean.

## 3. The criteria, one by one

| criterion | where | verdict |
| --- | --- | --- |
| cheap gate is a named `package.json` script; three consecutive runs, exit code from the command | `measurements.md` §1 — 3.27s / 2.99s / 2.92s, all exit 0, load 7.2–7.6; and §11 of the knowledge page — 2.85s / 2.90s / 2.94s at load 11.4 | **met** |
| under five seconds, or name the stage that is over | 2.92–3.27s scoped, **1.7–2.1s of margin**. Bare it is 7.17–9.68s and is meant to be — the default is more checking, not faster | **met** |
| scopes recipes to changed files, tests to declared files; fails on a broken recipe **and** a broken test, both exit codes shown | `measurements.md` §4–§5 — six cases, exit 1/1/1/0/1 and the control | **met** |
| `verify:mobile:isolated` completes while a second build writes the shared `dist/` | `measurements.md` §7–§8 — two runs, **exit 0** at 189.01s and 204.03s, with `dist/index.html` rewritten at 14:50:56, 14:51:32, 15:00:20 and 15:01:04, all mid-sweep | **met** |
| `verify` and `verify:mobile` unchanged in behaviour | key-by-key byte comparison against `git show HEAD:package.json`: all eight pre-existing entries **IDENTICAL** | **met** |
| blind spots in the comment | `//verify:quick — what it cannot see`, four items, printed by bare `npm run` | **met** |
| no file under `scripts/` modified | `git log --oneline -- scripts/` shows only T-015-03's commits | **met** |
| no ticket file modified | `git status --porcelain docs/active/tickets/` empty | **met** |
| `npm run verify` passes | **exit 0, 14.23s** at load 9.1 (`measurements.md` §9) | **met** |
| `npm run verify:mobile` passes on a quiet tree | **not yet** — §5 | **outstanding** |
| only `package.json`, the knowledge page and this work directory modified | both commits touch exactly those two files | **met** |

## 4. What the measurements say

**The scoped gate is 2.9–3.3 seconds and the build is most of it.** Naming the suites is the whole
saving: two suites are 1.18–1.76s where all of them are 5.58–7.16s. The recipe stage costs 0.06s
when nothing changed and 0.39s in the worst case of a full 685-file check.

Two rows in `measurements.md` §5 are warnings rather than reassurances, and they are in the record
on purpose:

- **Name the wrong suite and the gate is green on a broken tree** (case E, exit 0). That is what a
  declared scope means. It is also why `npm run verify` still gates the merge, and why the default
  with no argument is all 21 files rather than none.
- **`git diff` alone prints nothing for a brand-new recipe** (case C). A gate scoped off it would
  exit 0 on the file most likely to be wrong. That is why the scoping is two git commands.

## 5. The one criterion that is not met, and why

**`npm run verify:mobile` has not completed once today.** Every attempt ends `exit 2`:

```
dist/ changed while this was reading it — a build running alongside, most likely.
Nothing above is evidence either way. Re-run against a build standing still.
```

| | attempts | completions |
| --- | --: | --: |
| `npm run verify:mobile:isolated` | 2 (this attempt) + 1 (operator) | **3** |
| `npm run verify:mobile` | 1 (this attempt) + 4 (operator, §12) | **0** |

This attempt's single run aborted after **11.96s**, roughly 100 pages in. The operator's four
aborted at 126.10s, 31.21s, 10.96s and 8.90s. A retry loop is running that waits for no peer sweep
before each attempt; peers rebuild `dist/` on their own schedule, which no amount of waiting
detects in advance.

**The guard is right and the sweep is not broken.** A build that moves under a sweep makes the
result meaningless in either direction, and since `3956ace` the guard says so in seconds. What the
run needs is a `dist/` that nobody else writes for three minutes, on a branch where four agents are
building — **which is the exact condition this ticket exists to stop anyone needing.** The isolated
gate completed three times under deliberately worse conditions.

One thing this attempt owns rather than blames: at 15:02:25 a peer check reported two processes
sweeping the shared `dist/`, and `npm run verify` was run anyway in the same command, rebuilding
`dist/` at 15:02:40. It is possible that aborted a peer's sweep. The check should have gated the
run rather than merely printed alongside it.

## 6. Two stale numbers now in shipped prose

Neither changes what any command does; both are flagged rather than edited, because the file was
committed by the operator minutes ago and T-015-03 has not finished claiming its own measurements.

1. `//verify:mobile:isolated` says **"same thirteen minutes"**. Measured here at **189.01s and
   204.03s** after `4c86890`. Thirteen minutes was true when the ticket was written.
2. `//verify:quick` and §11 say **"all 21 files"**. `vitest` reported `Test Files 22 passed (22)`
   on every unscoped run in `measurements.md` §2 — a peer added a test file during the session.

## 7. Left behind

Nothing. `git status --porcelain` shows no ticket-owned file staged, modified or untracked; the
scratch clone is deleted; the isolated build directory lives under `node_modules/`, which
`.gitignore:1` already covers and `npm ci` clears.
