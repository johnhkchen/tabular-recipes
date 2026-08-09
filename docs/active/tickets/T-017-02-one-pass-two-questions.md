---
id: T-017-02
story: S-017
title: one-pass-two-questions
type: task
status: done
priority: high
phase: done
depends_on: [T-017-01]
---

## Context

**Every page in this collection is loaded twice, by two programs, so that two questions can be
asked of the same pixels.**

`check-overflow` launches Chrome, serves `dist/` off disk and walks 778 routes at 375, 390 and
768px — **2,334 page loads** — asking whether anything escapes sideways. It exits. Then
`check-touch` launches a second Chrome, serves the same directory and walks **the same 2,334
loads**, asking whether every tap target is 44px. Neither knows the other exists.

Re-measure both against T-017-01's section before you rely on this: one run on 9 August 2026 put
them at **70.70s and 71.35s**, 2,334 page views each, within 0.9% of one another. That symmetry is
the point — the load is the cost and the probe is not. `what-the-checks-cost.md` §6 priced one
`check-touch` load at 184.37 ms of which the checker's own probe was **0.97 ms, 0.5%**. The sleep
that made up two thirds of it is gone; the navigation is what remains.

**So the second sweep buys one extra `evaluate` per page and pays for a whole second navigation to
get it.**

### 1. What the two checkers actually share, and what they do not

They share `scripts/browser.mjs` — `launch`, `open`, `serve`, `routes`, `viewport`, `watchBuild`,
`BY_HAND` — and nothing else. Read both before designing anything; the differences are real and a
merge that flattens them is a worse gate, not a faster one.

At least these, and **verify each against the files rather than trusting this list**:

- **Widths, and a finding that has already moved once.** `check-overflow.mjs:42` defaults `--width`
  to `375` and takes its three off the command line in `package.json`. `check-touch.mjs:100` now
  defaults to `375,390,768` and is passed none. **`what-the-checks-cost.md` §5 describes neither of
  those**: it records a `375,390` default and a separate `const DESKTOP = 768`, which
  `3956ace` — *"Ask the build guard every hundred pages, and name the third width"* — replaced.
  Read the files. Two scripts reaching the same three widths by two mechanisms is the thing to
  resolve, and §5's account of how is out of date.
- **`/list/` is loaded twice per width by `check-touch`** (`:313-316`), because the page reads its
  plan out of `localStorage` and `SEED_PLAN` (`:127`) has to be written before the read. §5 counted
  2,133 `go()` calls against `2130 page views` printed for exactly this reason.
- **`check-overflow` has `--shots`**, which writes a PNG per page and a hash manifest. That is a
  debugging mode, it is not on the gate's path, and it must still work afterwards.
- **The failure vocabulary is different.** One prints `SCROLLS  375px  /route/  (…px of content in
  a …px window)` and the offending elements; the other reports targets under 44px. Both are read by
  people fixing pages, and neither may become less specific.

### 2. Shape it so a person can still run one question alone

**A merged sweep must not cost anyone the ability to ask one question.** An agent chasing a single
overflow at 375px should not have to run the touch probe to get there, and `--shots` on one route
has to stay a one-line command.

Whether that is one script with a `--only overflow|touch` selector, or a shared driver both
checkers call, or something else, is this ticket's design decision — **argue it, do not just pick
it.** The constraint is the outcome: the pair costs one traversal, and each question is still
reachable alone.

`package.json`'s `verify:mobile` and `verify:mobile:isolated` both name the two scripts explicitly,
and both carry `//` comment keys explaining themselves. Whatever the shape, **those comments
describe what the command now does** — a comment that describes the old two-pass arrangement is
worse than none.

### 3. What must not change

- **Not one page, width or probe is dropped.** The load count after the merge is the load count of
  one sweep, not less. If it comes out lower, find out why before celebrating: S-015's whole
  argument is that layout is a property of a rendered page and `cornbread-dressing` sits 1px past
  the edge at 375px.
- **Both exit codes keep their meanings.** `0` passed. `1` found faults. `2` could not look —
  `existsSync(CHROME)` failing, a build that moved, a CDP error. `ci.yml` and every ticket criterion
  in the repository read those.
- **The build-moved guard keeps its cadence.** `check-overflow.mjs:176-178` asks `build.moved()`
  every hundred pages and `:202` asks again at the end, and `notEvidence()` prints the same sentence
  either way. A merged pass that asks once at the end reintroduces exactly the wasted full run
  T-015-03 removed.
- **The `#fragment` handling in `navigate` stays** (`browser.mjs:281-296`). A same-document move
  fires no load event; the about:blank round trip is what stops 58 fragments costing the full
  8-second fallback each. Its comment says the alternative was a sweep three times as long.
- **`--root` keeps working on both questions**, or `verify:mobile:isolated` breaks and every agent
  loses the gate that does not collide with peers.

### 4. Do not touch `Cdp.send`

The missing timeout is T-017-03 and it runs after this. If a hang happens while you are measuring,
record where it stopped and say so — that is evidence for the next ticket, not work for this one.

## Acceptance Criteria

- The two-sweep cost is **re-measured before the change**, three consecutive runs each, exit codes
  read from the command, against T-017-01's section — and again after, the same way. Both sets
  pasted.
- **The merged pass performs one traversal.** The page-load count is counted, not derived, and
  shown equal to a single sweep's — with the `/list/` extras and the `#fragment` about:blank loads
  accounted for individually.
- The saving is stated as a figure and as a share of what an agent waits for, using T-017-01's
  numbers rather than S-017's single runs.
- **Each question is still runnable alone**, with the exact command for each written into the work
  artifact and shown working on a single route.
- `--shots` still writes a PNG per page and a `hashes.txt` manifest, shown on at least one route.
- The three widths are reached the same way for both questions, and the work artifact says which
  of the two old defaults was adopted and why.
- Exit codes `0`, `1` and `2` keep their meanings. **Show `1` on a real fault and `2` on a missing
  browser**, each with the exit code read from the command.
- The build-moved guard still fires **every hundred pages**, shown by a run against a directory
  touched mid-sweep, and still prints the `notEvidence()` sentence and exits 2.
- `--root` works, and `npm run verify:mobile:isolated` completes at exit 0 against
  `node_modules/.cache/tabular-recipes/dist-$LISA_TICKET_ID`.
- `package.json`'s `//verify:mobile` and `//verify:mobile:isolated` comment strings describe the
  arrangement as it now is.
- `.github/workflows/ci.yml` still runs the gate whole and unpiped, and its `sweep` job passes.
  If the job's commands change, the comment above them changes with it.
- `npm run verify` passes and `npm run verify:mobile` passes, both with the exit code taken from
  the command rather than a pipeline.
- Only `scripts/browser.mjs`, `scripts/check-overflow.mjs`, `scripts/check-touch.mjs`,
  `package.json`, `.github/workflows/ci.yml` and `docs/active/work/T-017-02/**` are modified.
  **No file under `recipes/` or `src/` is touched.**
