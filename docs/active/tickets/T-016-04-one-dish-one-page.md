---
id: T-016-04
story: S-016
title: one-dish-one-page
type: task
status: done
priority: high
phase: done
depends_on: [T-016-02]
---

## Context

**Fifty-eight pages are a second copy of a dish already on the shelf.** `dish:` groups 103 files
into 45 dishes — 32 dishes with two files, 13 with three — and 58 of those 103 carry a `kit:`:
25 `Instant Pot`, 20 `Slow Cooker`, 13 `Air Fryer`. Re-measure every one of those figures first.

Each variant is a whole recipe page. It has its own slug, its own row in `search.json`, its own
timers, its own sink count, its own card. **So `carnitas` and `carnitas-instant-pot` are two
answers to a question that contained one dish**, and the collection's own count of 685 includes 58
recipes that are a lid on a recipe already counted.

### This ticket overrules a written argument, and you should read it before you start

`docs/gaps/instant-pot.md` opens:

> This is not a cuisine and not a storefront: it is a lid. Everything it sells was already written
> here as a pot on a stove, and the job was the second table — the same dish with the afternoon
> taken out of it.

**That is right about the shelf and this ticket does not touch the shelf.** *The Slow Cooker* is a
real Sunday and *Instant Pot* is a real way to shop; both stay, and a reader browsing them sees the
same dishes they see today. What goes is the **second page**. The dish keeps one page; the lid
becomes a way of reading it.

The site has already proved this shape twice. `src/components/CookModes.astro` holds three
readings of one recipe, all rendered server-side, switching without a fetch — *"and with no
JavaScript at all the panes are simply all visible, one after another, which is honest rather than
empty."* And `src/pages/[slug].astro:97` already draws a variants line.

### Research first. This ticket is allowed to come back and say no

**Do not start editing recipe files until the model question is answered.** A kit variant is not a
cosmetic difference: `pot-roast` and `pot-roast-instant-pot` have different steps, different
timers, a different `capacity`, a different `washing-up` and a different `keeps`. The schedule, the
tree, the table, the timeline and the shopping list are all built per recipe.

The Research phase answers, on real files and not in the abstract:

- **Can one page carry two schedules?** `buildTree()` and `buildSchedule()` are per-recipe. Find
  out whether two trees on one page is a component change or a data-model change.
- **What happens to the 58 slugs?** They are URLs. Some are published — the site went live on
  8 August 2026. Say what serves `…/carnitas-instant-pot/` afterwards, and note that a redirect is
  a Cloudflare concern that S-014's publishing work touches.
- **What does the counter page list?** `menu/[counter].astro` builds from `counters` membership. A
  shelf whose items point into another page's mode is a real change to `menuFor()`.
- **Which of the 45 dishes actually merge cleanly**, and which do not. A three-file dish (13 of
  them) is the hard case.

**If the answer is that the model does not support it at acceptable cost, write that into
`docs/gaps/` with the measurement behind it and stop.** S-016 says recorded is a legitimate
outcome, and a half-merged collection is worse than either end state.

### The eight that are not part of this

Eight air-fryer recipes carry no `kit` and are dishes in their own right:
`air-fryer-chicken-wings`, `air-fryer-corn-ribs`, `air-fryer-padron-peppers`,
`air-fryer-reheated-pizza`, `air-fryer-frozen-chips`, `air-fryer-frozen-prawns`,
`air-fryer-frozen-spring-rolls`, `air-fryer-chicken-thighs`. **They stay exactly as they are.**
Verify that list against the data rather than trusting it.

### What must not change

- **No annotation is rewritten to make a merge easier.** If two variants disagree about `keeps` or
  `slack`, both readings are true about their own vessel and the page has to carry both. Flattening
  them is data loss dressed as tidying.
- **No shelf is deleted.** Instant Pot, The Slow Cooker and The Air Fryer & the Pot all still have
  a menu page with the same dishes on it.
- **The recipe count changes and the site must say so honestly.** Wherever 685 is printed, it
  becomes the new number, and the work artifact says what the number now counts.

## Acceptance Criteria

- The 45 / 103 / 58 breakdown and the 25 / 20 / 13 split are re-measured from
  `src/generated/recipes.json` and restated before any edit.
- **The Research phase answers all four questions in §3 against real files**, with the code paths
  named, and its conclusion is a clear go or no-go written before any recipe file moves.
- If go: each of the 58 kit variants is reachable from its base dish's page as a mode, and the
  variant's own timers, `slack`, `washing-up`, `capacity` and `keeps` are all still readable — none
  is dropped or merged away. Show one two-file dish and one three-file dish end to end.
- If no-go: `docs/gaps/` carries the finding with the measurement behind it, no recipe file is
  moved, and the ticket is complete. **This is a passing outcome.**
- The three appliance counters still have menu pages listing the same dishes. `check-menus` passes
  — no slug on a counter that prints on no page.
- **Every retired URL is accounted for.** The work artifact lists all 58 and says what serves each
  one now.
- The eight `kit`-less air-fryer recipes are verified against the data and are unchanged.
- No `slack`, `washing-up`, `keeps` or `capacity` value is edited to resolve a disagreement between
  a dish and its variant. Diff and show it.
- Every printed recipe count on the site matches the new total, and the work artifact says what it
  counts.
- `npm run verify` passes and `npm run verify:mobile` passes, both with the exit code taken from
  the command rather than a pipeline.
