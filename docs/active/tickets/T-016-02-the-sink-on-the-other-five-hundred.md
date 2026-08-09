---
id: T-016-02
story: S-016
title: the-sink-on-the-other-five-hundred
type: task
status: done
priority: high
phase: done
depends_on: [T-016-01]
---

## Context

**The sink dial is a shelf filter wearing a sink's clothes.** `washing-up` is on 177 of 685
recipes, and those 177 are not spread across the collection — they are four shelves and a thin
tail. Re-measure this table before you use it:

| shelf | recipes | annotated |
| --- | --: | --: |
| One Pot · Instant Pot · The Slow Cooker · The Air Fryer & the Pot | 139 | **139 — 100%** |
| Bakery · Panadería · Cha Chaan Teng | 164 | **0 — 0%** |
| Japanese Home Cooking | 38 | 3 |
| Deli · Dim Sum · Phở & Bánh Mì · Ramen · Pizzeria · Diner · Smokehouse | 287 | 32 |

S-008 annotated its own candidate pool. That was right for S-008 and it means the dial today
answers *which shelf did S-008 reach*, not *how much washing up is there*. A reader who asks for
one thing to wash is handed the appliance shelves and has no way to know why.

**508 recipes to read.** This is the largest annotation job in the story and it is deliberately
one ticket, because splitting it across threads puts four agents in `recipes/` at once — and
`docs/active/work/T-001-07/progress.md:93` records what that costs.

### 1. Read the standard that already exists before writing a line

`src/lib/washing-up.ts` holds the model and T-008-01 (`what-is-in-the-sink`) argued it. Read both,
plus `docs/gaps/two-that-invert.md` if it bears on this, and open the work artifacts of the four
shelves that are already at 100% — those 139 lines are the precedent this ticket must match, not
depart from. `air-fryer-saba-shioyaki:11` reads `washing-up: the basket, the plate the fish salted
on`: named items, not a bare count.

**If the existing 139 turn out to be inconsistent with each other, say so and stop**, rather than
inventing a third standard on top of two. That finding is worth more than a partial sweep.

### 2. Annotate, honestly, and leave blanks where blanks are honest

**Absent is a legitimate answer and S-016 says so.** A sheet tray that goes in the oven and comes
out is countable. A bakery day where the same bowl is used four times is a judgement, and a wrong
number here is worse than no number, because the dial thresholds on it.

**Order the work by what the dial can act on.** Bakery, Panadería and Cha Chaan Teng are 164
recipes at zero and they are the largest silent block. If the ticket runs out of room, having
finished three shelves completely beats having half-finished nine — a shelf at 100% is a shelf a
reader can trust, and a shelf at 50% is the exact failure this ticket exists to fix.

### 3. Nothing is derived

`washing-up` is authored. Do not count `#cookware{}` references, do not count vessels named in
steps, do not write a script that proposes a number for a human to accept. A recipe that names
four pans and washes one bowl is common and the model has to survive it.

### 4. Do not touch the dial

`src/components/dials.ts:107-113` sets the stops at 1, 3 and 5, chosen for the pool S-008
annotated. **Those stops are probably wrong once the pool is the whole collection** — and
re-picking them is not this ticket, because the right stops cannot be chosen until the data
exists. Measure the new distribution, write what the stops should become into the work artifact
and into `docs/gaps/filter.md`, and change nothing in `dials.ts`.

### 5. The reversal this ticket caused, which it also owns

**Added after review, on 8 August 2026.** The annotation worked and it inverted an assertion:

```
dials.test.ts:376  expect(cannot('wash')).toBeGreaterThan(cannot('standing'))
AssertionError: expected 354 to be greater than 416
```

Coverage went 177 → 331, so the sink can now be answered for more recipes than the standing dial
can. **The sink is no longer the field the site can say least about. The clock's hands-on figure
is.** That test's own comment named this outcome in advance:

> If this ever reverses, the filter is answering a different collection and the design deserves
> re-reading rather than a green run.

**So do the re-reading, then move the assertion.** `src/components/dials.test.ts` is added to this
ticket's path list for that one test and its comment — nothing else in the file, and nothing in
`dials.ts`.

The re-reading is a paragraph in `docs/gaps/filter.md`, beside the distribution §4 already sends
there, and it answers: **the standing dial is now the collection's weakest field at 416 unanswered
of 685.** filter.md's own ranked list of fixes already has two standing-dial items at #1 and #2 —
timing the 21 air-fryer prep steps, and the `reduce`/`thicken` vocabulary — and both were ranked
when the sink looked worse. Say whether the reversal changes that ranking. **You are not doing
either of those; you are recording that they moved to the front.**

Do not touch the second assertion, `cannot('standing') > cannot('by')` — the clock still speaks
for nearly everything and that half is unchanged.

## Acceptance Criteria

- The four-shelf / long-tail table above is re-measured from `src/generated/recipes.json` and
  restated in the work artifact before any annotation begins.
- The existing 139 annotations are read first, and the work artifact states in one paragraph what
  standard they follow — or names the inconsistency and stops.
- **Bakery, Panadería and Cha Chaan Teng reach 100% or the artifact says exactly which recipes
  were left blank and why.** No shelf this ticket touches is left partly done without that list.
- Every recipe left deliberately blank is listed with its reason. A count alone is not enough.
- The new coverage figure is stated per shelf as a before-and-after table, re-measured.
- **Nothing is derived.** No script proposes a count; the work artifact shows the reading was
  file-by-file.
- `src/components/dials.ts` is unchanged. The new `washingUpCount` distribution and a
  recommendation for the stops are written into `docs/gaps/filter.md` instead.
- No `slack`, `keeps`, `capacity` or timer annotation is changed by this ticket. Diff and show it —
  `slack` belongs to T-016-01 and this ticket runs after it.
- **`docs/gaps/filter.md` records the reversal**: the sink is no longer the least-answerable field,
  the standing dial is, with both figures re-measured — and it says whether that moves filter.md's
  own ranked list of fixes. Neither of those fixes is performed here.
- **`dials.test.ts:373`'s assertion is corrected and its comment rewritten** to describe the order
  as it now stands and what would count as the next reversal. The second assertion,
  `cannot('standing') > cannot('by')`, is unchanged.
- The gate passes with its exit code taken from the command rather than a pipeline.
- Only `recipes/**`, `docs/gaps/filter.md`, `src/components/dials.test.ts` (the one test and its
  comment) and `docs/active/work/T-016-02/**` are modified. **`src/components/dials.ts` is not
  touched.**
