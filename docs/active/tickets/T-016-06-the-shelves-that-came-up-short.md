---
id: T-016-06
story: S-016
title: the-shelves-that-came-up-short
type: task
status: done
priority: low
phase: done
depends_on: [T-016-04]
---

## Context

**This is the only ticket in S-016 that adds rather than repairs, and it is the one to cut if the
story needs to be smaller.** Nothing else depends on it.

Six shelves are thin enough that a visitor reaches the bottom of them:

| shelf | recipes |
| --- | --: |
| Phở & Bánh Mì | 18 |
| Takeout Counter · The Slow Cooker | 20 |
| Thai Kitchen · Smokehouse · The Air Fryer & the Pot | 21 |

against Bakery at 107, The Bowl Shop at 103 and Diner at 77. **Re-measure this after T-016-04**,
which changes what a shelf's count means: if the 58 kit variants become modes rather than pages,
Instant Pot, The Slow Cooker and part of the Air Fryer shelf are counted differently and this
table moves.

### 1. The wish lists already exist and this ticket does not write new ones

`docs/gaps/` carries a page per counter, each ending in *what it could not stock*, and several
carry ranked lists with the reasoning already done. `docs/gaps/instant-pot.md` is the model: every
line names a dish, its slug, and **why** it ranks where it does — *"ranked by how much the pot
actually helps — which is the length of the wet cook it collapses, not the length of the
recipe."*

**Start there, not from a blank page.** Read the gap doc for each thin shelf, and read the work
artifacts it points at — instant-pot.md names `T-002-02/progress.md` and `T-002-03/progress.md` as
*"the file to read before writing one of them, not this page."* The reasoning for why a dish was
skipped is usually already written, and sometimes the reason still holds.

### 2. Depth is not the goal. A shelf that answers is.

A counter is not better for having thirty recipes instead of twenty. It is better when a visitor
who came for that food finds the thing they came for. **Say what each shelf is missing in those
terms before writing anything** — a Smokehouse without brisket is a gap; a Smokehouse without a
thirtieth side is not.

If a shelf turns out to be complete at 18 and simply small, **write that down and add nothing to
it.** That is a finding, and padding a shelf to make a number look even is the opposite of what
this collection is for.

### 3. Every new recipe is a full citizen

A new file meets the standard the collection already holds, not a reduced one. That means at
minimum:

- **`slack` against T-016-01's standard** in `docs/knowledge/slack.md`, with a real reason — not a
  reflexive `narrow` because the dish is quick. That reflex is the defect T-016-01 exists to fix
  and this ticket must not reintroduce it.
- **`washing-up`** to T-016-02's standard, or deliberately absent with the reason recorded.
- **Timers that are figures, not floors.** `docs/gaps/filter.md` documents what an untimed shaping
  step costs: `crab-rangoon` reads three minutes for filling twenty-four wontons by hand. Time the
  prep, including the parts nobody enjoys timing.
- `servings`, `keeps`, `capacity` where one binds, and counter membership.

**A new recipe that lands unannotated adds a row to every *we can't say* count in the collection**,
which makes the exact problem S-016 opened with slightly worse.

### 4. Ownership and order

You own `recipes/` and `src/data/counters.json`. Add each new recipe to its counter's authored
sections — a slug on a counter that prints on no page fails `check-menus`.

Work one shelf at a time to completion. **Three shelves finished beats six started**, for the same
reason T-016-02 gives.

## Acceptance Criteria

- The thin-shelf table is re-measured **after T-016-04's changes** and restated before any recipe
  is written.
- For each shelf taken on, the work artifact states what the shelf was missing in terms of what a
  visitor came for — not a count — and cites the `docs/gaps/` page and prior work artifacts it
  drew on.
- **Any shelf judged complete as it stands gets that written down and nothing added.** This is a
  passing outcome.
- Every new recipe carries `slack` meeting `docs/knowledge/slack.md`, `washing-up` meeting
  T-016-02's standard or a recorded reason for its absence, `servings`, and timers on its prep
  steps. The work artifact lists each new slug against those four.
- **No new recipe reports `evidence: unknown` on the standing dial**, or the artifact names each
  one that does and why it could not be timed honestly.
- Each new recipe appears in its counter's authored sections in `src/data/counters.json`, and
  `check-menus` passes.
- Every shelf this ticket touches is finished before another is started. The artifact says which
  shelves were completed and which were not begun.
- No existing recipe's annotation is changed by this ticket. Diff and show it.
- `npm run verify` passes and `npm run verify:mobile` passes, both with the exit code taken from
  the command rather than a pipeline.
- Only `recipes/**`, `src/data/counters.json`, `docs/gaps/**` and
  `docs/active/work/T-016-06/**` are modified.
