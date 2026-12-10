---
id: S-016
title: say-it-for-the-whole-shelf
type: story
status: open
priority: high
---

## Why

**Every field this site filters on was annotated for the shelf that needed it and then stopped.**
The dials work. The data underneath them is a survey of four counters wearing the clothes of a
survey of 685 recipes.

Measured on 8 August 2026 against `src/generated/recipes.json` and `src/pages/search.json.ts`,
685 recipes:

| field | written in the files | reaches the front page, where a reader chooses |
| --- | --: | --- |
| `washing-up` | 177 (25.8%) | yes — it is a dial |
| `servings` | 685 (100%) | yes — `writtenServings`, and S-011's people/days control |
| `slack` | 416 (60.7%) | **no. Recipe page only** |
| `cookware` | 588 (85.8%) | **no** |

**The two fields the reader most needs before committing an evening are the two that never leave
the recipe page**, and you only reach a recipe page by having already chosen. The sentence that
would change the choice arrives after the choice.

And the field that does reach the front page is the thinnest one in the collection.

### The sink dial is a shelf filter wearing a sink's clothes

`washing-up` is not thinly spread. It is **four shelves at 100% and a long tail near zero**:

| shelf | recipes | annotated |
| --- | --: | --: |
| One Pot · Instant Pot · The Slow Cooker · The Air Fryer & the Pot | 139 | **139 — 100%** |
| Bakery · Panadería · Cha Chaan Teng | 164 | **0 — 0%** |
| Japanese Home Cooking | 38 | 3 — 8% |
| Deli · Dim Sum · Phở & Bánh Mì · Ramen · Pizzeria · Diner · Smokehouse | 287 | 32 — 11% |
| the rest | — | 8–36% |

S-008 annotated its own candidate pool, which was the right scope for S-008 and is the wrong
scope for a dial. **Turn the sink dial today and you are handed the appliance shelves**, because
those are the shelves that answered. The page says *we can't say* about the other 508 honestly and
in small type, and the result still reads as a recommendation.

`docs/gaps/filter.md` already put a version of this on the record: *"a reader who turns the sink
dial is filtering three-quarters of the shelf into we can't say."* What that page did not say is
that the remaining quarter is not a random quarter.

### `narrow` is half of everything that speaks

| level | recipes | share of the 416 that answer |
| --- | --: | --: |
| `narrow` | **208** | **50.0%** |
| `forgiving` | 115 | 27.6% |
| `unforgiving` | 93 | 22.4% |

A three-word vocabulary whose middle word takes half the population is a vocabulary with two words
and a shrug. **And the drift has a direction.** `src/lib/slack.ts:26-28` is explicit about what the
word was for:

> `narrow` rather than `fussy` because a fussy recipe is a fiddly one — that is the clock's
> "needs you" figure, two lines further up the same panel — and this is about the size of the
> window, not the size of the job.

`air-fryer-saba-shioyaki` reads:

> `slack: narrow — mackerel is fat enough to forgive a minute, and two minutes past that the
> flesh has gone from silky to cottony`

**That reason is true and the level it is attached to is doing a different job than the file
thinks.** The window is one to two minutes wide — which sounds like vigilance, and is not, because
the appliance holding the fish has a timer on the front of it. The cook sets eleven minutes and
walks away. What is narrow here is the *doneness*, and what the reader hears is *stand there*.

Eleven of the 21 air-fryer recipes are `narrow`. So is 14 of 17 on Cha Chaan Teng and 10 of 11 on
the Takeout Counter. Wherever the food is fast, the word appears — which is the confusion the file
header was written to prevent.

**This is not an argument for a fourth word.** It is an argument that the standard was never
written down anywhere an annotator could read it, so 208 people-hours of judgement were made
against a comment in a TypeScript file that most of them never opened.

### Fifty-eight pages are a second copy of a page already on the shelf

`dish:` groups **103 files into 45 dishes** — 32 dishes with two files, 13 with three. **58 of
those 103 carry a `kit:`**: 25 Instant Pot, 20 Slow Cooker, 13 Air Fryer.

Every one of the 58 is a real, separate, fully-annotated recipe page that competes with its own
base in every count and every filter result. Ask for *under fifteen minutes standing there* and
`carnitas` and `carnitas-instant-pot` are two answers to a question that had one dish in it.

**The counter-argument is already written down and it deserves quoting**, because this story is
overruling it. `docs/gaps/instant-pot.md` opens:

> This is not a cuisine and not a storefront: it is a lid. Everything it sells was already written
> here as a pot on a stove, and the job was the second table — the same dish with the afternoon
> taken out of it.

That is right about the *shelf* and it does not follow that the variant needs its own page. The
lid is a genuine way to shop and *The Slow Cooker* is a genuine Sunday. What is not genuine is
`pot-roast` and `pot-roast-instant-pot` appearing as two dinners. **The shelf stays. The second
page goes.** `src/pages/[slug].astro:97` already draws a variants line, and `CookModes.astro`
already proves that one page can hold three readings of one recipe without fetching anything.

Eight air-fryer recipes carry no `kit` and are not part of this — `air-fryer-chicken-wings`,
`air-fryer-corn-ribs`, `air-fryer-padron-peppers`, `air-fryer-reheated-pizza`,
`air-fryer-frozen-chips`, `air-fryer-frozen-prawns`, `air-fryer-frozen-spring-rolls`,
`air-fryer-chicken-thighs`. Those are dishes, not lids, and they stay exactly as they are.

### The shelves are hand-ordered. The results list is alphabetical.

**All 22 counters carry authored sections in `src/data/counters.json`, covering every one of their
items** — 8 sections on Bakery, 11 on the Deli and the Takeout Counter, 4 on the Air Fryer. That is
real curation and this story is not going to redo it.

The alphabet is somewhere else, and it is somewhere that matters more:
`src/pages/search.json.ts:139` sorts the index `title.localeCompare`, and that is the order every
filtered result arrives in. **A reader who turns a dial is choosing between the recipes whose
titles start early in the alphabet**, capped at `SHOW_PASSES = 60` (`dials.ts:128`). The curation
that took a season is on the shelf pages; the list the filters produce has none of it.

The shelves are also unevenly stocked:

| thinnest | | thickest | |
| --- | --: | --- | --: |
| Phở & Bánh Mì | 18 | Bakery | 107 |
| Takeout Counter · The Slow Cooker | 20 | The Bowl Shop | 103 |
| Thai Kitchen · Smokehouse · Air Fryer | 21 | Diner | 77 |

### What this story is not

**Not a fourth dial.** `docs/gaps/filter.md:422` argued against a control panel and the argument
holds — and filter.md said the rest of it too: *"So this is not a missing dial. It is a missing
sentence on the card."* Slack and cookware go on the card. Neither becomes a knob, because a knob
could only gate on the level, which throws away the reason, which was the whole value.

**Not a scoring formula.** `slack.ts:10` — *it is authored, never derived* — binds every ticket
here. Nothing in this story may compute a level from a timer or a step count.

**Not a rewrite of the annotation to make the dials look better.** If a re-read moves 208 `narrow`
recipes to 60, the dials get *quieter*, and that is the correct outcome.

## Shape of the work

Six tickets. Four of them write in `recipes/`, so they run in a line rather than beside each
other — 685 files and four threads is how a merge conflict becomes a lost afternoon.

- **T-016-01** writes the slack standard down where an annotator can read it, then re-reads all
  416. It is first because three later tickets annotate against it.
- **T-016-02** takes `washing-up` off the four appliance shelves and onto the rest of the
  collection. It is the largest annotation job in the story.
- **T-016-03** gets the slack sentence and the cookware line onto the card, where the choosing
  actually happens. **Code only, no recipe files** — the one ticket that can run beside T-016-01.
- **T-016-04** folds the 58 kit variants into their base dishes. Biggest and riskiest; it is a
  Research ticket before it is an edit, and it is allowed to come back saying the model does not
  support it.
- **T-016-05** takes the alphabet out of the results list, which is the one list on the site that
  a filter produces and nobody curated.
- **T-016-06** writes recipes for the thin shelves. **T-016-06 is the one to cut if this story
  needs to be smaller** — it is the only ticket here that adds rather than repairs.

Everything depends on **T-014-03**, for the same reason S-015's tickets do: nothing should land in
the middle of a season's pull request.

## Conventions

Everything in `README.md` holds. Four bind hardest here.

**Never fabricate a number.** Every figure above came out of `src/generated/recipes.json` on
8 August 2026. A ticket that quotes one of them re-measures it first and says so.

**Authored, never derived.** `slack`, `washing-up` and `capacity` enter the system in one place: a
line a cook wrote. No ticket here may infer one from a timer, a step count or an ingredient count.

**A level without a reason is not a reading.** That rule already exists in `slack.ts:42` and it
extends to this story's judgement calls: a `narrow` that becomes `forgiving` gets a sentence
saying what changed, in the recipe file, not in a work artifact.

**Absent is a legitimate answer.** T-016-02 will meet recipes whose sink genuinely cannot be
counted honestly. Leaving those blank and saying how many is success, not a shortfall.
