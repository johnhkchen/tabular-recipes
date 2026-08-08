# T-015-02 — Plan

Eleven steps. Two of them are thirteen minutes long and one of those needs a quiet `dist/`, so the
ordering below is scheduling as much as it is sequence.

---

## How every measurement is taken

The two conventions S-015 binds hardest on, applied to this ticket:

- **Exit code from the command, never from a pipeline.** Every timed run is
  `cmd > file 2>&1` on one line and `rc=$?` on the next. No `| tail`, no `| tee`. This is how
  T-010-03 certified an aborted sweep as green.
- **A saving not measured is not a saving.** No figure is written into `package.json` or into
  `docs/knowledge/what-the-checks-cost.md` before its command has been run and its output kept.
- **Load average recorded either side of every timed stage**, following
  `what-the-checks-cost.md` §1: this machine is shared with other agents and load is the largest
  source of variance. Two peer sweeps were running when this plan was written.

Raw outputs go to this attempt's work directory as `measurements.md`, quoted rather than summarised.

---

## Step 1 — Write the three commands into `package.json`

Add, in this order, after `verify:mobile`: `//build:isolated`, `build:isolated`, `//verify:quick`,
`//verify:quick — what it does not check`, `verify:quick`, `//verify:mobile:isolated`,
`verify:mobile:isolated`. Bodies exactly as in `structure.md`. The wall-clock figure inside
`//verify:quick` is left as a placeholder until Step 4.

**Verify:** `node -e "JSON.parse(require('fs').readFileSync('package.json'))"` parses; bare
`npm run` lists eleven names and prints the four comments; `git diff package.json` shows only
additions.

## Step 2 — Prove the two old gates are untouched

`git diff package.json` and read the `verify` and `verify:mobile` lines: they must appear in the
diff **only as context**, never as `-`/`+` pairs. Record the two lines character for character in
`measurements.md`, before and after.

This is the criterion "`npm run verify` and `npm run verify:mobile` are unchanged in behaviour" —
answered by the diff, and then again by actually running both (Steps 8 and 10).

## Step 3 — Prove nothing else moved

```
git status --porcelain scripts/ docs/active/tickets/ .github/ wrangler.jsonc CLAUDE.md justfile
```

Empty output. `scripts/` belongs to T-015-03 and is being worked on right now; the tickets belong to
T-015-05.

## Step 4 — Measure `verify:quick` three times on a quiet tree

Three consecutive runs, each timed as its own command, exit code read from the command. Two
invocations get measured, because both will be used:

- **scoped** — `npm run verify:quick -- src/lib/layout src/styles/breakpoints`, the shape a ticket
  with an ownership line uses;
- **unscoped** — `npm run verify:quick`, all 1,229 tests, which is what an agent gets if it passes
  nothing.

Also time the four stages individually once, so that if the total is over five seconds the artifact
can name **which stage** and **by how much**, as the ticket demands. Expected from Research: git
scoping ~0.0s when no recipe changed, `parse-recipes` 0.56s, `astro build` ~2.0s, scoped `vitest`
0.8–1.1s, plus 0.12s per npm spawn — about 4.0s.

**Gate:** under 5s scoped, or the over-budget stage is named with its overage. Do not quietly ship.

## Step 5 — Show it fails on a deliberately broken recipe

Done in a **scratch clone**, not in the working tree: `git clone --local` into the scratchpad with
`node_modules` symlinked in, the edited `package.json` copied over. This is the method
`what-the-checks-cost.md` §8 used for the same reason — a broken `.cook` file in the real
`recipes/` would break every peer's `npm run recipes` for as long as it existed, and two peers are
mid-sweep.

Two sub-cases, because the scoping has two halves:

1. **A tracked recipe edited** — `recipes/soups/avgolemono.cook` given something
   `check-recipes.mjs` refuses. Proves the `git diff` half.
2. **A new untracked recipe added** — proves the `git ls-files --others` half, which is the case
   `git diff` alone cannot see and which S-016 will hit constantly.

Record for each: the file list the gate selected, the checker's message, and `rc`. Expect **1**.

## Step 6 — Show it fails on a deliberately broken test

Same clone. Add one failing assertion to `src/lib/layout.test.ts`, run
`npm run verify:quick -- src/lib/layout`, record `rc` — expect **1** — and the failing test name.

Then the honest companion: with the same break in place, run
`npm run verify:quick -- src/styles/breakpoints` and record that it **passes**. That is not a defect
to hide; it is what "the ticket's declared files" means, and it is the reason the scope comes from
the ownership line rather than from a guess. It goes in `review.md` as a stated limitation.

Delete the clone afterwards. Confirm `git status --porcelain` in the real tree is unchanged.

## Step 7 — Show `verify:quick` scoped what it ran

From the Step 4 output: `Test Files 2 passed (2)` against the unscoped `Test Files 21 passed (21)`,
and the recipe stage skipped entirely when no `.cook` file changed. Both come out of runs already
made; no extra command.

## Step 8 — `npm run verify`

One run, exit code from the command. Expect 0, ≈7s. This rebuilds the shared `dist/`, so it waits
until no peer is sweeping it — checked with `ps` immediately before.

## Step 9 — `verify:mobile:isolated` while a second build writes the shared `dist/`

The criterion that needs choreography:

1. `ps` to confirm no peer is mid-sweep on `dist/`.
2. Record `dist/index.html` mtime.
3. Start `npm run verify:mobile:isolated` in the background, exit code to a file.
4. While it runs, `npm run build` **twice**, several minutes apart, rewriting the shared `dist/`.
   Record `dist/index.html` mtime after each, to prove `dist/` genuinely moved underneath.
5. The run must finish and report **exit 0** — not `dist/ changed while this was reading it`, which
   is what the same choreography does to `verify:mobile` and what cost T-010-03 four attempts and
   T-014-03 eighteen minutes of idling.

**Expected duration ≈ 13 minutes**, and `what-the-checks-cost.md` §7 records that a sweep completes
about one attempt in three. A hang is recorded as a hang with its kill time and probe count, and
retried — never silently retried away. If repeated attempts hang, the fallback evidence is the same
choreography against a handful of named routes
(`check-overflow.mjs --root <iso> / /list/ /miso-ramen/`), which exercises the identical guard in
seconds; the artifact then says plainly that the full sweep did not terminate and why that is
T-015-03's defect, not this ticket's.

## Step 10 — `npm run verify:mobile` on a quiet tree

The pre-merge gate, against the real `dist/`, with nothing else building. Exit code from the
command. Same duration and the same one-in-three risk. It runs **after** Step 9 so the two do not
contend for CPU, and it is guarded by a `ps` check for peer sweeps immediately before.

## Step 11 — Write the numbers down and commit

1. Fill the measured figures into `//verify:quick`.
2. Append the new section to `docs/knowledge/what-the-checks-cost.md`: the three names, the measured
   cost, the three blind spots with the source lines that cause each, and the shared writes that
   remain.
3. `lisa commit-ticket --ticket-id T-015-02 --message "…" --include package.json`
4. `lisa commit-ticket --ticket-id T-015-02 --message "…" --include docs/knowledge/what-the-checks-cost.md`
5. `git status --porcelain` — no ticket-owned file left staged, modified or untracked.

---

## Testing strategy

There is no unit test here, and that is a decision rather than an omission: **the deliverable is
four strings in a JSON file.** A test that asserted the text of a `package.json` script would only
restate the diff. What can go wrong is behavioural, and each failure mode has a demonstration
above:

| what could be wrong | how it is caught |
| --- | --- |
| the gate does not fail when a recipe is broken | Step 5, both halves of the scoping |
| the gate does not fail when a test is broken | Step 6 |
| the gate is too slow to be used mid-edit | Step 4, three runs, five-second gate |
| the isolated build is not isolated | Step 9 — a peer build during the sweep |
| the old gates changed | Steps 2, 8, 10 — diff, then run both |
| something outside the ticket's ownership moved | Step 3 |
| the script is malformed for `sh` or for npm's argument append | Steps 4–6 exercise both paths; the arg-append and word-splitting mechanics were already verified in Research |

## Risks

1. **The sweeps hang about two attempts in three.** Steps 9 and 10 are the schedule. Both are
   started as early as the commands exist, and a hang is recorded rather than hidden.
2. **A peer may rebuild `dist/` during Step 10.** Detected by `ps` before and by
   `check-overflow`'s own build-moved guard during; if it fires, the run is redone, not reinterpreted.
3. **`astro build --outDir` inside `node_modules/` is unusual.** If Astro objects, the fallback is
   `${TMPDIR}`-based, at the cost of an absolute path in three flags. Checked at Step 1.
4. **`src/generated/recipes.json` stays a shared write.** Nothing in the `scripts` block can fix it;
   it is documented, not solved.
