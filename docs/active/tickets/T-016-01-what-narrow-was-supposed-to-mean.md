---
id: T-016-01
story: S-016
title: what-narrow-was-supposed-to-mean
type: task
status: done
priority: critical
phase: done
depends_on: [T-014-03]
---

## Context

**Half of everything that speaks says the same word.** `narrow` is 208 of the 416 recipes carrying
a `slack` line — 50.0%, against `forgiving` 115 and `unforgiving` 93. Re-measure all four figures
before you use them.

`src/lib/slack.ts:26-28` already says what the word was for:

> `narrow` rather than `fussy` because a fussy recipe is a fiddly one — that is the clock's
> "needs you" figure, two lines further up the same panel — and this is about the size of the
> window, not the size of the job.

**That standard lives in a code comment and 208 judgements were made without it.** The drift has a
direction: wherever the food is fast, `narrow` appears. The air fryer is 11 of 21, Cha Chaan Teng
14 of 17, the Takeout Counter 10 of 11. Slow, safe braises are `forgiving`; anything quick reads as
tight — which is the clock's job, and the exact confusion the header was written to prevent.

The reference case, `recipes/smoked-and-grilled/air-fryer-saba-shioyaki.cook:10`:

> `slack: narrow — mackerel is fat enough to forgive a minute, and two minutes past that the
> flesh has gone from silky to cottony`

The reason is true. The level is answering *how tight is the doneness window* when the field asks
*how much room does this leave you* — and the appliance holding the fish has a timer on the front
of it, which is the whole point. **An unattended vessel with a timer is not the same risk as a pan
you have to watch, and the file cannot currently tell the two apart.**

### 1. Write the standard down where an annotator will read it

New file: `docs/knowledge/slack.md`, alongside `scaling.md`, `counters.md` and `occasions.md`,
which is where this collection's authored models live. It is injected into agent context; a code
comment is not.

It has to answer at least these, and it answers them with worked examples from real files rather
than in the abstract:

- **What the window is measured on.** Doneness, temperature, texture, safety — name them.
- **Who is holding the timer.** A closed vessel that beeps is not the same as a roux. If the
  standard decides these are different, say which field carries the difference — this one, or the
  clock's hands-on figure, which already exists.
- **What makes a `narrow` an `unforgiving`.** `slack.ts:33-36` draws the line at *still dinner*
  versus *gone*; test that line against ten real files and say whether it held.
- **Why absent is right.** 269 recipes have no line at all and that is legitimate
  (`slack.ts:18-20`). Say what a recipe must be able to name before it earns a level.

### 2. Re-read all 416

Every recipe carrying a `slack` line, read against the standard, one file at a time. Not sampled.

**You are expected to move recipes in both directions and to move fewer than you might think.**
This is not a quota. If the standard says 180 of the 208 were right, that is the finding and the
work artifact says so with the reasoning.

**When a level changes, the reason changes with it.** `slack.ts:42` — a level with nothing after
it is not a reading — and a level whose reason no longer matches the level is the same failure one
step later. Edit both halves of the line, in the recipe file.

**Do not add a line to any of the 269 that are silent.** That is a different job and it is not
this ticket's; adding coverage while re-reading the standard mixes two changes in one diff.

### 3. Do not touch the vocabulary or the parser

Three words, unchanged. If the re-read produces a strong case for a fourth level or for splitting
the field, **write it into `docs/gaps/` and stop** — S-016 says recorded is a legitimate outcome,
and changing `SLACK_LEVELS` invalidates 416 existing annotations in one commit.

`readSlack()` and `slackWord()` are unchanged. The only code that may move is the header comment
at `slack.ts:23-37`, and only to point at the new knowledge doc.

## Acceptance Criteria

- `docs/knowledge/slack.md` exists and answers all four questions in §1, each with at least two
  named recipe slugs as worked examples.
- **All 416 recipes carrying a `slack` line have been read against the standard**, and the work
  artifact lists every one with a verdict of `held` or `changed`. 416 lines, not a sample — the
  count in the artifact matches the count `src/generated/recipes.json` reports.
- Every changed level has a rewritten reason in the same line, and the work artifact shows the
  before and after for each.
- The distribution before and after is stated as a table, re-measured from
  `src/generated/recipes.json` rather than quoted from S-016.
- `air-fryer-saba-shioyaki` is decided explicitly and the reasoning is in the work artifact,
  whichever way it goes.
- **No recipe that had no `slack` line has one now.** Show the before and after count of 269.
- `SLACK_LEVELS` is unchanged, and `readSlack()` and `slackWord()` are unchanged in behaviour.
- Any case for a fourth level or a split field is written into `docs/gaps/` and not implemented.
- The gate passes with its exit code taken from the command rather than a pipeline —
  `npm run verify` at minimum, or whichever cheaper gate S-015 has named by the time this runs.
- Only `recipes/**`, `docs/knowledge/slack.md`, `src/lib/slack.ts` (header comment only),
  `docs/gaps/**` and `docs/active/work/T-016-01/**` are modified.
