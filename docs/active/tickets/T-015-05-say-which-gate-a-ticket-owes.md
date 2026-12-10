---
id: T-015-05
story: S-015
title: say-which-gate-a-ticket-owes
type: task
status: done
priority: high
phase: done
depends_on: [T-015-02, T-017-01]
---

## Context

Say once, in a place every agent already reads, which gate a ticket owes — so nobody reaches for
the fifteen-minute one because it is the only one with a name.

**You own `CLAUDE.md` and `docs/knowledge/which-gate-a-ticket-owes.md`, both new.** Do not edit any
ticket under `docs/active/tickets/` and do not edit `docs/knowledge/lisa-workflow.md` — that file
is injected by Lisa and a local edit to it will be lost.

**Fifty tickets name `npm run verify`; nineteen name `verify:mobile`.** Re-count both. Rewriting
seventy files is the wrong shape and would go stale on the next story. One page that all of them
inherit is the right shape.

### 0. Two things this ticket was written against have changed since

**Added on 9 August 2026, when S-017 found this ticket blocked on a dependency it no longer needs.**

**`CLAUDE.md` does not exist.** Lisa 0.5.0 retired RDSPI and deleted `CLAUDE.md`,
`AGENTS.md` and `docs/knowledge/rdspi-workflow.md`; both markdown files were Lisa's own boilerplate
and neither held a line of project knowledge. `docs/knowledge/lisa-workflow.md` replaced them and
belongs to Lisa.

So the pointer this ticket owes has no home, and **creating one is part of the work**. A
project-authored `CLAUDE.md` holding project context is a different file from the generated one
Lisa removed — but establish that rather than assume it. Run `lisa clean` (which lists and changes
nothing without `--remove`) and `lisa doctor` after writing it, and record that neither proposes to
remove it. If either does, say so and put the page's pointer somewhere that survives instead.

**The sweep is already in CI, and not because of T-015-04.** `.github/workflows/ci.yml` runs
`npm run verify:mobile` as its own `sweep` job on every pull request, with `timeout-minutes: 30`.
T-015-04 owes *promotion* — a Cloudflare token and a deploy gate — and no guidance page depends on
it. That is why this ticket now depends on T-017-01 instead: what it needed was never Cloudflare,
it was a measurement that is true.

### 1. The three gates, and what each one is for

Write them down as a table with the measured cost of each from
`docs/knowledge/what-the-checks-cost.md`. Do not restate S-015's figures from memory, and do not
take the 7 August survey either — **read T-017-01's dated section**, which supersedes it. Where the
two disagree, the newer one wins and the page says so.

- **The inner loop**, T-015-02's cheap gate. Run it as often as you like, during Implement.
- **`npm run verify`**, measured in seconds. Run it before Review. It stays what almost every
  ticket already asks for and nothing about it changes.
- **`verify:mobile`**. S-015 called this fifteen minutes and one run on 9 August 2026 put the sweep
  pair at **142s** — a fifth of what the page still records. **Quote T-017-01's figure, not either
  of those.** Agents do not run it by default: `ci.yml` runs it on every pull request, on a quiet
  tree where nothing else writes `dist/` and the build-moved guard cannot trip.

### 2. Name the exceptions, because a blanket rule will be wrong

Some tickets genuinely owe more than the cheap gate, and the page has to say which rather than
leaving each agent to guess:

- A ticket that owns `src/data/counters.json` keeps `node scripts/check-menus.mjs`. It is 0.07s and
  it exists for a regression that hid for two stories — nine slugs listed on two counters and
  printed on no page.
- A ticket that edits `src/styles/**`, `src/layouts/**` or any `.astro` template is changing what
  the sweep measures. It should run `verify:mobile:isolated` once, at the end, against its own
  build directory — not the shared one.
- A ticket that adds or edits `.cook` files runs the full `npm run verify` before Review, because
  the cross-recipe invariants live in `parse-recipes.mjs` and the cheap gate cannot see them.

### 3. Say what the cheap gate does not catch

The same three blind spots T-015-02 wrote into its script comment, in the operator's words rather
than the script's: cross-recipe invariants, `check-menus`, and anything only a rendered page can
show. **A gate whose limits are undocumented gets trusted for things it cannot do**, which is worse
than a slow gate.

State plainly where each of those is caught instead — pre-merge, in CI — so the reader can see the
check was moved and not deleted.

### 4. Do not narrow this to performance

The reason agents ran the expensive gate mid-Implement is that nobody told them there was a
cheaper one. **Write the page as guidance for a person doing the work**, in the same voice as the
rest of `docs/knowledge/`, not as a performance note. Somebody reading it cold should be able to
pick their gate in one pass without knowing anything about the measurements behind it.

Create `CLAUDE.md` with a short pointer — a few lines, naming the page and the default. `CLAUDE.md`
is loaded into every agent's context, which is the whole reason it is the right file, and also the
reason to keep it small. **It holds project context and nothing about Lisa**: Lisa's own workflow
lives in `docs/knowledge/lisa-workflow.md` and restating it here would go stale on the next
release, which is exactly what happened to the file 0.5.0 removed.

## Acceptance Criteria

- `docs/knowledge/which-gate-a-ticket-owes.md` exists and gives the three gates with their measured
  costs **read from T-017-01's dated section of `docs/knowledge/what-the-checks-cost.md`**, not
  restated from S-015 and not taken from the 7 August survey above it.
- Any disagreement between that section, the survey above it and S-015 is called out, with which
  one is authoritative.
- The three exception classes are named with the exact command each owes, and each carries the
  one-line reason it is an exception.
- The cheap gate's blind spots are stated **along with where each is caught instead**, so the page
  shows checks moved rather than dropped.
- `CLAUDE.md` is created carrying a pointer of **no more than about ten lines** naming the page and
  the default gate. It does not restate the table and it says nothing about Lisa's own workflow.
- **`lisa clean` and `lisa doctor` are both run after `CLAUDE.md` exists**, their output pasted, and
  neither proposes to remove it. If either does, the pointer moves somewhere that survives and the
  work artifact says where and why.
- **No file under `docs/active/tickets/` is modified.** Show it: `git status --porcelain` limited
  to that directory comes back empty.
- **`docs/knowledge/lisa-workflow.md` is not modified**, and the work artifact says why — a local
  edit to a Lisa-injected file does not survive.
- The page reads as guidance for a person, not as a performance note. No measurement appears in it
  without the reason a reader would care.
- `npm run verify` passes.
- Only `CLAUDE.md`, `docs/knowledge/which-gate-a-ticket-owes.md` and
  `docs/active/work/T-015-05/**` are modified.
