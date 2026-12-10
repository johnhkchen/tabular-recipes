# T-016-03 — Review

The two richest fields in the collection now reach the front-page card: the whole `slack` sentence,
not the level, and the equipment a kitchen might not have, not every pan. The mobile gate that
generation 2 could never get a reading from **passed at exit 0 on the first attempt**. One gate
still fails, on a tripwire that belongs to another live ticket and that this attempt deliberately
did not silence. That is why the disposition is a block rather than a pass.

## What changed

Six commits, all through `lisa commit-ticket`. Four landed in generation 2 and are on the branch;
two are this generation's.

| file | lines | what |
| --- | --: | --- |
| `src/components/asks.ts` | **new**, 207 | the equipment rule and the two card sentences |
| `src/components/asks.test.ts` | **new**, 197 | 16 tests, mostly whole-collection properties |
| `src/pages/search.json.ts` | +78, then the header re-measured | three keys, and the documentation the ticket asks for |
| `src/pages/_search.json.test.ts` | +81/−5, then one assertion derived | the key-shape tripwire and five new assertions |
| `src/components/situation.ts` | +9/−2 | `SituationItem extends Item, Asks`. No control added. |
| `src/pages/index.astro` | +48/−9 | `asks()` beside `card()`, spread into all three shelves |
| `src/styles/site.css` | +24 | `.results .needs`, `.results .slack`. No colour, no chip. |

```
74fa50e  Write down which equipment a kitchen might not have
98baeea  Carry the sentence and the kit on the file the front page fetches
b760817  Declare the three new keys where their rule lives
ddd4a71  Put the sentence and the kit on the card
9653d3e  Re-measure the payload, and show what the rejected shape's saving did
8ef57d1  Ask the collection which recipe nobody has read yet
```

Nothing ticket-owned is staged, modified or untracked. Checked and untouched across all six
commits: `recipes/**` (zero paths), `src/components/dials.ts` (zero), `src/lib/**`, `scripts/**`,
`package.json`, `src/generated/recipes.json`.

## Against the acceptance criteria

**`slack` reaches the front-page card.** ✅ The level and the whole reason ship on `search.json`, and
`index.astro` draws e.g. `Narrow — once the lid goes on it stays on: rice stirred while it absorbs
turns to paste at the bottom and stays hard on top` under `Arroz con Pollo` in the results list.
Measured on the built site: **40 of the first 60 results for `chicken` carry the line.**

**`cookware` reaches the card under a stated rule, written into `search.json.ts`'s header with its
boundary case.** ✅ The rule: *the card names everything a recipe asks for that a kitchen does not
come with, and the list of ordinary things is what is written down, so anything it has never seen
is named rather than dropped.* An exclusion list, because a curated one fails closed and the
failure that costs a reader an evening is silence. **The boundary is the Dutch oven — 40 files, the
most-named thing a kitchen plausibly lacks, EXCLUDED** because the same recipes write `heavy pot`
(15 files) for the same job. 52 of 152 strings named, 224 of 685 recipes given a line, median one
item, never more than two.

**The payload is measured before and after, raw and gzipped, in the artifact and in the header.** ✅
Re-measured this session at `ee855ff`, both figures off one build:

```
before   345,044 raw   70,038 gzipped
after    413,448 raw   93,153 gzipped
delta   +68,404 raw (+19.8%)   +23,115 gzipped (+33.0%)
```

**The delta reproduced to the byte** against generation 2's measurement at `c6c18c1`, two days of
annotation earlier, while both totals drifted a few hundred bytes. Shape chosen: **ship the whole
reason**. Rejected, with numbers now in the header: *ship the level, fetch the reason* (+1,932
gzipped — it puts a request back on a page whose design is that one fetch answers everything, and
between card and reason it prints the vibe `slack.ts` refuses to record); *ship the reason only
where it changes a decision* (+19,831 — see the concern below, which is new this generation and is
the strongest thing said against that shape).

**No stop in `dials.ts`, no control in `situation.ts`.** ✅ `dials.ts` appears in none of the six
commits. `situation.ts`'s diff is one import, one `extends` and one comment paragraph; `CONTROLS`
and its seven stops are byte-identical.

**No file under `recipes/` is modified.** ✅ `git show --name-only` over all six commits returns zero
paths under `recipes/`.

**Nothing is derived.** ✅ `slack` and `slackReason` are `recipe.slack?.level` and `.reason` —
`readSlack()`'s output, unedited. `needs` filters the recipe's own `#cookware{}` list and prints
the survivors in the author's words, sizes included. No timer, step count or ingredient count is
read anywhere in `asks.ts`.

**A recipe with no `slack` and one with no `cookware` both draw a correct card.** ✅ Asserted at the
endpoint with named examples: `conchas` (neither key present at all), `bagels` (a slack line, no
kit), `mashed-potatoes` (a `ricer`, no slack). Both lines return `''` when the author said nothing
and `card()` already skipped an empty line, so those cards are byte-identical to what they drew
before.

**`npm run verify:mobile` passes, exit code from the command, run after the card change.** ✅
**Exit 0, first attempt, 158 seconds**, against the shared `dist/`. 2,130 page views at 375, 390
and 768px: nothing scrolls sideways, everything a thumb has to hit is 44px, the pinned column stays
below 44rem. Generation 2 ran the same command eight times and got exit 2 every time; T-015-03's
`4c86890` and `3956ace` cut the sweep from roughly thirteen minutes to 158 seconds, and a window
that short is one a peer build no longer reliably lands in.

**`npm run verify` passes, exit code from the command.** ❌ **Exit 1.** 1,249 of 1,250 tests pass.
The one failure is `src/components/dials.test.ts:376` and it is not this ticket's. See below.

**Only the stated paths are modified.** ⚠️ One exception, twice over: `src/pages/_search.json.test.ts`.
See open concern 2.

## The failing gate

```
npm run verify; echo "EXIT=$?"    →  EXIT=1

FAIL  src/components/dials.test.ts > over the whole collection
      > cannot say most often about the sink, least often about the clock
AssertionError: expected 354 to be greater than 416
```

The test's own comment says what it is for, and it was written long before this story:

> The annotation gap, in the order it actually stands: nearly nobody has written down what a recipe
> leaves in the sink … **If this ever reverses, the filter is answering a different collection and
> the design deserves re-reading rather than a green run.**

**It has reversed, exactly as designed.** T-016-02 is annotating 508 recipes with what they leave in
the sink — its own opening line is *"the sink dial is a shelf filter wearing a sink's clothes"* —
and `cannot('wash')` has fallen from 508 to 354 while `cannot('standing')` sits at 416. `ee855ff`
is T-016-02 writing the new distribution and its stop recommendations into `docs/gaps/filter.md`,
which is precisely the re-reading the comment asked for.

**Nobody on the board may repair the assertion.** T-016-02's acceptance criteria confine it to
`recipes/**`, `docs/gaps/filter.md` and its own work directory, so `src/components/` is closed to
it — and its own gate criterion will fail on this same assertion when it reaches Review.

**This ticket could have edited it — `src/components/**` is on this path list — and chose not to.**
Two reasons, and the second is the one that matters:

1. **The replacement cannot be written yet.** T-016-02 is mid-Implement. `cannot('wash')` is still
   falling with every shelf it finishes. Any new ordering written today pins a half-annotated
   corpus and breaks again on the next commit.
2. **It is not this ticket's claim to restate.** Silencing a tripwire that its author asked to fire,
   on another ticket's behalf, is the exact failure the comment exists to prevent. The contrast is
   with the one assertion this generation *did* repair: `blondies` was an incidental subject in an
   assertion about the endpoint's null-vs-zero handling, and deriving the subject preserved its
   meaning exactly. This one is a claim about the collection's shape that another ticket is
   deliberately, correctly changing.

That is a decision a person should confirm, which is what the block asks for.

## Open concerns

**1. The rejected shape's saving halved on its own, and that is the most interesting number here.**
*Ship the reason only where it changes a decision* was measured at +17,446 gzipped — 23% back — when
generation 2 rejected it. It now measures +19,831, **14% back, with no code changed**: T-016-01's
re-read moved 45 recipes off `forgiving`, and the saving is computed by hiding exactly those
sentences. A saving that falls by a third because an author picked a different word is a hostage
rather than a saving. This is now written into the header as the strongest argument against the
shape, and it only exists because the figure was measured twice. Worth knowing for any future
ticket tempted to key transport-layer behaviour on an annotation word.

**2. `src/pages/_search.json.test.ts` is outside the path list and was modified twice.** Generation
2 modified it because the endpoint's key-shape assertion enumerates every key and fires on any new
one, so adding three keys without touching it fails `npm run verify` — itself a criterion, and the
two cannot both be satisfied. This generation modified it again because `dcd8ac6` gave `blondies` a
sink line and broke an assertion naming that slug, and no ticket on the board may reach the file.
Both changes are additive or meaning-preserving: three key names into an existing list, three
optional fields on a local interface, one new `describe` block, and one subject taken from the
collection instead of named. No assertion was deleted or weakened; the file went from 23 to 24
tests. **A human should confirm this reading of the path list.**

**3. The mobile gate does not cover the surface this ticket changed.** Neither `check-overflow.mjs`
nor `check-touch.mjs` types in the search box; the results list is client-rendered, `dist/index.html`
ships it empty, and so the card this ticket grew is on no page either sweep loads. The exit-0 above
is real evidence about 710 built pages and no evidence about the finder. That surface was measured
directly instead (below), from a rig that dies with this session — nothing in the repository would
notice if a later edit put a four-line card into a sideways scroll. `check-touch.mjs` already solves
this shape of problem for `/list/` by seeding `localStorage`. **This belongs to S-015 and
specifically alongside T-015-04**; `scripts/**` is outside this ticket's path list.

**4. The card is 48% longer at 375px, and that is the price.** Measured directly through
`scripts/browser.mjs`, query `chicken`, the full 60-card list, each width measured twice — once as
it ships, once with the two lines hidden — so the comparison is one page against itself:

| | 375px | 390px | 768px |
| --- | --: | --: | --: |
| median card, hidden → shipping | 86 → **157px** | 86 → 157px | 99 → 192px |
| tallest card | 201px | 201px | 214px |
| 60-result page, hidden → shipping | 6,861 → **10,178px** | 6,864 → 10,093px | 4,220 → 6,554px |
| body scrolls sideways | no | no | no |
| smallest tap target | 86px | 86px | 99px |

Clamping the reason to two lines would recover most of the growth and was rejected: a truncated
sentence is the artefact this ticket exists to stop shipping. The figures reproduce generation 2's
to the pixel across a dozen intervening commits — the card's geometry does not depend on which
words the authors chose.

**5. The ticket's own equipment example does not carry the line it is cited for.** `filter.md` and
this ticket both argue from *"beef-rendang is not a fifteen-minute recipe in a kitchen without a
wok"*, and `beef-rendang`'s cookware line reads `pot, skillet`. No wok. The rule prints what the
author wrote, so `beef-rendang` correctly gets no line; the wok is on 28 other files (`pad-thai`,
`beef-chow-fun`, `lo-mein`). An annotation gap in `recipes/`, which T-016-01 and T-016-02 own.
Asserted in `asks.test.ts` so it reads as a known fact rather than a bug in the rule.

**6. The whole-collection counts in this ticket's own tests are pinned and will need re-measuring.**
`asks.test.ts` asserts 152 / 52 / 224 / 685 / 416 / 269. They are the same *shape* of assertion as
the two that broke this session — a fact about `recipes/` written down elsewhere while tickets are
live in `recipes/`. They stay, because they are this ticket's own judgement and a tripwire that
makes a change to the boundary loud; pinning your own judgement is a tripwire, pinning someone
else's work in progress is a trap. But the next ticket to move a cookware line will be told, and
should re-measure rather than adjust the number.

**7. The two lines are not searchable.** `find` was left alone, so a reader cannot type *wok* and
get the recipes that need one. Adding cookware to `find` would cost close to nothing — the dedupe
already collapses repeats — but it changes search behaviour, which this ticket was not asked to do.
A one-line follow-up for whoever wants it.

## Test coverage

**1,249 of 1,250 pass.** 21 assertions added by this ticket across two files, all green.

Covered:

- the rule over the whole collection — 52 of 152 strings named, 224 of 685 recipes given a line,
  never more than two items, and every item `filter.md` raised named at the count it measured
- the boundary in both directions by name: `dutch oven`, `heavy pot`, `loaf tin`, `ramen bowl`,
  `grill`, `clean tea towel`, `foil pan` excluded; `springform pan`, `charcoal grill`, `comal`,
  `maamoul mould`, `air fryer basket` named
- the failure direction — an unseen string is named, so the rule fails open
- sizes and materials never changing the answer, as equalities over pairs
- the endpoint carrying all 416 levels and reasons verbatim, never one without the other, and
  neither key present on the 269 that never said
- `needs` equal to `worthNaming()`'s answer on all 685, absent rather than empty
- both sentences, including the two-item join and `an` before `ice cream maker` and `8-in`

Not covered, and why:

- **the rendered card's layout** — no browser runs in `npm run verify`, by `check-overflow.mjs`'s
  own design decision. Measured by hand this session; concern 3.
- **that 33% is an acceptable payload** — a judgement, argued in the header with its numbers. A
  byte-count assertion would fail on the next recipe anybody writes.
- **that the boundary is in the right place** — the rule's answer for all 152 strings is pinned, so
  a change is loud; whether the Dutch oven belongs on the other side of it is a decision, not a
  fact, and the header states it plainly so it can be argued with.

## Handoff

Read `src/pages/search.json.ts`'s header first — it carries the measured bytes, the shape argument
with both rejections, and the equipment rule with its boundary. Then `src/components/asks.ts`,
where the rule lives. `git diff` on `src/components/dials.ts` is empty; `situation.ts`'s is three
lines of code.

**The one thing needing a person:** `src/components/dials.test.ts:376` asserts an ordering that
T-016-02 is deliberately reversing, and T-016-02 is not permitted to edit that file. Somebody has
to say who updates it, and when — the honest answer is *after* T-016-02 finishes, because the
number is still moving. Until then `npm run verify` exits 1 for this ticket and for that one.
