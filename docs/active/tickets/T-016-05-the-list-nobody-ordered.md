---
id: T-016-05
story: S-016
title: the-list-nobody-ordered
type: task
status: done
priority: medium
phase: done
depends_on: [T-016-04, T-016-03]
---

## Context

**Every shelf on this site was ordered by hand. The list the filters produce was not.**

All 22 counters carry authored sections in `src/data/counters.json` covering every item — 8 on
Bakery, 11 on the Deli and the Takeout Counter, 4 on the Air Fryer — and `menuFor()` prints them
in the order given (`src/lib/counters.ts:68`, `:83-123`). A season of judgement is sitting in that
file.

`src/pages/search.json.ts:139` ends `.sort((a, b) => a.title.localeCompare(b.title))`. **A reader
who turns a dial gets whichever matching recipes start early in the alphabet**, capped at
`SHOW_PASSES = 60` (`src/components/dials.ts:128`). Verify both lines before you rely on them.

So the front page has a curated collection behind it and hands out an index. That is the gap.

### 1. Establish what "first" should mean, before writing a comparator

**This is the ticket's real deliverable and it is a stated standard, not a formula.** S-016 binds
you: nothing here may compute a desirability score. A composite ranking is exactly what
`docs/gaps/filter.md:422` and T-010-02 argued against, for the reason that a number hides the
judgement inside it.

Candidates, and the ticket picks and defends one:

- **The shelf order the counters already carry.** 685 recipes are already ranked by a human inside
  22 files. A results list that inherits that order inherits a season of argument for free, and the
  question is what happens when results span twelve counters at once.
- **Answer quality first.** T-010-03 read all 227 results of one query and found **143 wrong,
  63%** — a stock, a component, a loaf, a side or a drink where a dinner was meant. Sorting those
  down is not a taste judgement, it is putting true-but-useless answers below useful ones. The
  standard for *is it dinner* would have to be written, and T-010-03's own reasoning is the
  starting draft.
- **Confidence first.** A recipe whose figures are `stated` outranks one that is `inferred`, which
  outranks one that is a floor. This one has the strongest claim to being honest rather than
  opinionated, and the smallest effect.

**A tie-break on title is fine. A whole order on title is what this ticket exists to remove.**

### 2. Whatever it is, the reader can see it

An order the reader cannot account for is worse than the alphabet, because the alphabet at least
explains itself. If the list is no longer A-to-Z, **the page says in plain words what put these
first** — one sentence, in the site's voice, near the results.

### 3. It has to survive being wrong

Sixty cards is a cap, and a cap plus an opinionated order means a recipe can be pushed off the end
by a judgement rather than by a filter. **Say what the reader loses and how they get it back.**
If the honest answer is that the cap has to rise or the tail has to be reachable, that is part of
this ticket.

### 4. Ownership

You own the index's sort, the front-page list and the counters data. **You do not own any recipe
file.** T-016-06 may be writing new ones; do not touch `recipes/`.

`menuFor()`'s existing behaviour on counter pages is unchanged — the shelves already work.

## Acceptance Criteria

- The alphabetical sort at `src/pages/search.json.ts:139` no longer decides the results order, and
  the work artifact states the standard that replaced it and why the other candidates in §1 were
  rejected.
- **No desirability score is computed.** The order derives from authored data or from the site's
  own confidence fields, and the work artifact shows there is no formula weighting them together.
- The results page says, in one plain sentence, what put these recipes first.
- **The order is demonstrated on three real queries** — including one dial setting that spans many
  counters — with the before and after top ten pasted into the work artifact and a note on which
  changed and why.
- What falls off the end of `SHOW_PASSES = 60` is stated, and the ticket says how a reader reaches
  it or why they do not need to.
- Counter menu pages are unchanged in order and content. Diff `menuFor()`'s output before and
  after and show it.
- **No file under `recipes/` is modified.**
- `npm run verify` passes and `npm run verify:mobile` passes, both with the exit code taken from
  the command rather than a pipeline.
- Only `src/pages/search.json.ts`, `src/pages/index.astro`, `src/components/**`,
  `src/data/counters.json`, `src/lib/counters.ts` and `docs/active/work/T-016-05/**` are modified.
