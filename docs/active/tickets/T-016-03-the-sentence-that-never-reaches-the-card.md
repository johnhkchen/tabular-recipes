---
id: T-016-03
story: S-016
title: the-sentence-that-never-reaches-the-card
type: task
status: done
priority: high
phase: done
depends_on: [T-014-03]
---

## Context

**The two richest fields in the collection stop at the recipe page, and nobody reaches a recipe
page without having already chosen.**

| field | files | where it reaches today |
| --- | --: | --- |
| `slack` | 416 | `Timeline.astro:327-331`, on the recipe page only |
| `cookware` | 588 | nowhere a reader can see |

Re-measure both counts. `search.json.ts` carries seventeen keys and neither of these is one of
them, so the front page — the one place a reader is choosing between recipes — cannot say *the
custard breaks past 82°C* or *this needs an ice-cream machine*.

`docs/gaps/filter.md` reached this conclusion from the other direction and it is quoted here
because it is the ticket's whole argument:

> That is the sentence a tired person most needs and there is no way to ask for it. […] So this
> is not a missing dial. It is a missing sentence on the card.

And on equipment: **eight of the twelve recipes T-010-03 called borderline were borderline for
exactly this reason, and a reader cannot see any of it.** `beef-rendang` is not a
fifteen-minute recipe in a kitchen without a wok.

**You own the index and the card. You do not own a single recipe file** — T-016-01 is re-reading
every `slack` line and T-016-02 every sink line while this runs. Touch `recipes/` and you will
collide with both.

### 1. Neither of these becomes a dial

S-016 and `filter.md:422` both say it and T-010-02 argued it before either: a control could only
gate on the level, which strips the reason, and *"'forgiving' alone is a vibe."* Add no stop to
`dials.ts`. Add no fourth control to `situation.ts`.

### 2. The payload is the hard part, and it is why this is not a one-line change

`search.json` is fetched on the first keystroke, and its own header records that the endpoint was
made *smaller* than the `data-` attributes it replaced. **Slack reasons run to a median of about
112 characters across 416 recipes** — re-measure it — which is roughly 47 KB of new prose on a
file everybody downloads to type one letter. That is the same order as the 47 KB the header says
was removed.

Three shapes exist and this ticket picks one on measured grounds, not taste:

- **Ship the whole reason.** Simplest, truest, most expensive. Measure the endpoint before and
  after, gzipped and raw.
- **Ship the level, fetch the reason.** Cheap payload, and it reintroduces a fetch on a page whose
  design note is that nothing is fetched. Probably wrong; say why.
- **Ship the reason only where it changes a decision.** Defensible and it needs a stated rule, not
  a vibe — and a rule that hides a sentence has to justify hiding it.

**Whichever is chosen, the before-and-after byte count goes in the work artifact and in the
`search.json.ts` header comment.** If shipping the whole thing costs less than the header's own
precedent, say that plainly and ship it.

### 3. Cookware is a list of words and most of them are rare

Per `filter.md:102-106`, re-measure: `Instant Pot` 24, `mortar` 22, `slow cooker` 20, `blender` 13,
`food processor` 11, `spice grinder` 10, `smoker` 9, `baking steel` 6, and one each of `mandoline`,
`pasta roller`, `ice cream maker` and `maamoul mould`.

**The long tail is the whole value.** Nobody needs telling a recipe uses a pan. The reader who is
stopped is the one without a maamoul mould. So a card that prints every `#cookware{}` reference
prints noise; the useful line names only what a normal kitchen might not have. **State the rule
you used and where the boundary sits** — that judgement is the deliverable, and it belongs in the
`search.json.ts` header where the next person will find it.

### 4. It has to survive a phone

Both lines land on a card in a results list, at the width S-004 fixed. A 112-character sentence at
375px is three or four lines of text per card, times sixty cards. `dials.ts:128` caps the list at
`SHOW_PASSES = 60`.

**Whatever this ships, it owes `verify:mobile`** — sideways scroll and tap targets on a card that
just grew. That is the expensive gate and there is no way around it for this ticket.

## Acceptance Criteria

- `slack` reaches the front-page card: the level and the reason are available to the code that
  draws results, and a reader filtering on the front page can see why a recipe is tight without
  opening it.
- `cookware` reaches the card under a stated rule about which items are worth naming, and the rule
  is written into `src/pages/search.json.ts`'s header comment with its boundary case.
- **The `search.json` payload is measured before and after, raw and gzipped, and both figures are
  in the work artifact and in the header comment.** The chosen shape from §2 is named with its
  reasoning, including why the two rejected shapes were rejected.
- No stop is added to `src/components/dials.ts` and no control to `src/components/situation.ts`.
  Diff and show it.
- **No file under `recipes/` is modified.** Show it — T-016-01 and T-016-02 own that directory.
- Nothing is derived: the card prints what the author wrote. No level is computed from a timer,
  a step count or an ingredient count.
- A recipe with no `slack` line and a recipe with no `cookware` line both still draw a correct card
  — named examples from the 269 and the 97.
- `npm run verify` passes and `npm run verify:mobile` passes, both with the exit code taken from
  the command rather than a pipeline, and the sweep is run **after** the card change rather than
  before it.
- Only `src/pages/search.json.ts`, `src/pages/index.astro`, `src/components/**`, `src/styles/**`
  and `docs/active/work/T-016-03/**` are modified.
