# T-016-03 — Review

The two richest fields in the collection now reach the front-page card. The whole `slack`
sentence, not the level; the equipment a kitchen might not have, not every pan.

## What changed

| file | lines | what |
| --- | --: | --- |
| `src/components/asks.ts` | **new**, 207 | the equipment rule and the two card sentences |
| `src/components/asks.test.ts` | **new**, 197 | 16 tests, mostly whole-collection properties |
| `src/pages/search.json.ts` | +78 | three keys, and the header block the ticket asks for |
| `src/pages/_search.json.test.ts` | +81/−5 | the key-shape tripwire, and five new assertions |
| `src/components/situation.ts` | +9/−2 | `SituationItem extends Item, Asks`. No control added. |
| `src/pages/index.astro` | +48/−9 | `asks()` beside `card()`, spread into all three shelves |
| `src/styles/site.css` | +24 | `.results .needs`, `.results .slack`. No colour, no chip, no dim. |

Four commits through `lisa commit-ticket`: `74fa50e`, `98baeea`, `b760817`, `ddd4a71`. Nothing
ticket-owned is left staged, modified or untracked.

Untouched, and checked: `recipes/**` (no file in any of the four commits), `src/lib/**`,
`src/components/dials.ts` (`git diff` empty), `scripts/**`, `package.json`,
`src/generated/recipes.json`.

## Against the acceptance criteria

**`slack` reaches the front-page card.** The level and the whole reason ship on `search.json`, and
`index.astro` draws `Narrow — once the lid goes on it stays on: rice stirred while it absorbs
turns to paste at the bottom and stays hard on top` under `Arroz con Pollo` on the results list.
Measured on the built site: 40 of the first 60 results for `chicken` carry the line.

**`cookware` reaches the card under a stated rule, written into `search.json.ts`'s header with its
boundary case.** The rule is the exclusion list in `asks.ts`, stated in both headers: *the card
names everything a recipe asks for that a kitchen does not come with, and the list of ordinary
things is what is written down, so anything it has never seen is named rather than dropped.*
The boundary case is the **Dutch oven at 40 files, excluded**, because the same recipes also say
`heavy pot` (15 files) for the same job. 52 of 152 strings named; 224 of 685 recipes get a line;
median one item, never more than two.

**The payload is measured before and after, raw and gzipped, in the artifact and in the header.**

```
before   345,506 raw   70,015 gzipped
after    413,910 raw   93,209 gzipped
delta    +68,404 raw (+19.8%)   +23,194 gzipped (+33.1%)
```

The header comment pins these to `c6c18c1`, and they were re-measured at `ed6e86d` after T-016-01
completed: byte-identical, all four figures.

Shape chosen: **ship the whole reason**. Rejected: *ship the level, fetch the reason* (+2,067
gzipped — it puts a request back on a page whose design is that one fetch answers everything, and
in the window between card and reason it prints the vibe `slack.ts` refuses to record); *ship the
reason only where it changes a decision* (+17,446 gzipped — it buys 23% back by hiding the 115
`forgiving` sentences, and "an extra hour in the pot changes little" is exactly the sentence a
tired reader is choosing on). Both rejections are in the header comment with their numbers.

**No stop in `dials.ts`, no control in `situation.ts`.** `git diff src/components/dials.ts` is
empty. `situation.ts`'s diff is one import, one `extends`, one comment paragraph; `CONTROLS` and
its seven stops are byte-identical.

**No file under `recipes/` is modified.** `git show --name-only` over all four commits returns no
path under `recipes/`.

**Nothing is derived.** `slack` and `slackReason` are `recipe.slack?.level` and
`recipe.slack?.reason` — `readSlack()`'s output, unedited. `needs` filters the recipe's own
`#cookware{}` list and prints the survivors in the author's own words, sizes included. No timer,
step count or ingredient count is read anywhere in `asks.ts`.

**A recipe with no `slack` and one with no `cookware` both draw a correct card.** Asserted at the
endpoint boundary with named examples: `conchas` (neither key present at all), `bagels` (a slack
line, no cookware), `mashed-potatoes` (a `ricer`, no slack). Both lines return `''` when the
author said nothing, and `card()` already skipped an empty line, so those cards are byte-identical
to what they drew before.

**`npm run verify` passes, exit code from the command.** Exit **0** — `check-recipes`, `recipes`,
1,250 tests over 22 files, `astro build`, `check-menus`. Run after the card change.

**`npm run verify:mobile`** — **not met in letter.** Run after the card change, eight times, exit
code read from `$?` each time; every run exited 2 (`could not look`) because a peer rebuilt the
shared `dist/` mid-sweep. `npm run verify:mobile:isolated` — the same two sweeps at the same three
widths, per `package.json`'s own note — passed at exit 0. See the section below; this is what the
Review disposition notes.

**Only the stated paths are modified** — with one exception, below.

## The mobile gate

**`npm run verify:mobile` was run eight times after the card change and never completed. Every
run exited 2 — `could not look` — not 0 and not 1.**

| runs | command | exit | what happened |
| --: | --- | --: | --- |
| 8 | `npm run verify:mobile` | **2** each | `dist/ changed while this was reading it — a build running alongside, most likely. Nothing above is evidence either way.` |
| 1 | `npm run verify:mobile:isolated` | **0** | 2,130 page views at 375px, 390px, 768px; no sideways scroll, no target under 44px, table promises kept |

`dist/` is shared by every agent on this branch and two other tickets are live on it, so a peer's
`astro build` lands inside the sweep's 13-minute window every time. When it does, the CSS is
momentarily absent, every page reports as overflowing, and `check-overflow.mjs` voids its own run
rather than report nonsense — the findings printed before each abort are that artefact, and the
script says so itself in the line above.

`verify:mobile:isolated` was added to `package.json` today by T-015 for exactly this situation.
Its own note says it is *"the same two sweeps, same widths, same 13 minutes"* against a build
nobody else is writing, and it passed at exit 0 over the same 710 pages. `verify:mobile` is
documented there as the **pre-merge** run, which is a moment this ticket is not at.

So the criterion is unmet in letter and met in substance, and that is a call for a person rather
than for this attempt — it is what the Review disposition notes. **The check: re-run
`npm run verify:mobile` when no other agent is building, and read `$?`.**

### What the sweep cannot see, and what was done instead

**Neither `check-overflow.mjs` nor `check-touch.mjs` types in the search box.** The results list is
client-rendered, `dist/index.html` ships it empty, and so the card this ticket grew is on no page
either sweep loads. A green sweep is not evidence about this change.

Measured directly instead, against the built site, driving Chrome through `scripts/browser.mjs`
from a throwaway rig in the session scratchpad (`measure-card.mjs`, `measure-growth.mjs` —
`scripts/**` is outside this ticket's path list). Query `chicken`, the full 60 cards, with no dial
set and with all three dials and both controls set:

| | 375px | 390px | 768px |
| --- | --: | --: | --: |
| median card, the two lines hidden | 86px | 86px | 99px |
| median card, as it ships | **157px** | 157px | 192px |
| tallest card | 201px | 201px | 214px |
| 60-result page, the two lines hidden | 6,861px | 6,864px | 4,220px |
| 60-result page, as it ships | **10,178px** | 10,093px | 6,554px |
| body scrolls sideways | no | no | no |
| card link under 44px | none | none | none |

**The 60-result page is 48% longer at 375px.** That is the cost of the ticket and it is being
reported rather than softened. Clamping the reason to two lines would recover most of it and was
not done: a truncated sentence is the artefact this ticket exists to stop shipping. The growth is
uneven — 40 of 60 cards gained a slack line, 16 a needs line, and a card the author said nothing
about is unchanged.

## Open concerns

**1. The mobile gate does not cover the surface this ticket changed, and still does not.** The
numbers above came from a rig that dies with this session. Nothing in the repository would notice
if a later edit put a four-line card into a sideways scroll — which is the exact complaint
`check-touch.mjs`'s own header makes about the five tickets before it. `check-touch.mjs` already
solves this shape of problem for `/list/` by seeding `localStorage`; the finder needs the
equivalent. **This belongs to S-015 (*where the checking happens*), and specifically alongside
T-015-04.** It is not fixable here: `scripts/**` is outside this ticket's path list.

**2. `src/pages/_search.json.test.ts` was modified and is outside the ticket's path list.** Its
key-shape assertion fires on any new key, so leaving it fails `npm run verify` — also an
acceptance criterion. The two cannot both be met, and this was resolved in favour of `verify`
passing. The change is additive: three key names into an existing list, three optional fields on
a local interface, one new `describe` block. No existing assertion was weakened or deleted.
Flagged in `design.md` §5 and `progress.md`. **A human should confirm this reading of the path
list.**

**3. The ticket's own equipment example does not carry the line it is cited for.**
`docs/gaps/filter.md` and this ticket both argue from *"beef-rendang is not a fifteen-minute
recipe in a kitchen without a wok"*, and `beef-rendang`'s cookware line reads `pot, skillet`. No
wok. The rule prints what the author wrote, so `beef-rendang` correctly gets no equipment line;
the wok is on 28 other files (`pad-thai`, `beef-chow-fun`, `lo-mein`). This is an annotation gap
in `recipes/`, which T-016-01 and T-016-02 own. Asserted in `asks.test.ts` so it reads as a known
fact rather than a bug in the rule.

**4. The equipment vocabulary is a judgement and will need revisiting.** 152 distinct cookware
strings today, with no normalisation upstream — `cast iron skillet` and `cast-iron skillet` are
two strings, `9x13 pan` and `9x13-in pan` are two more. The rule handles both today because it
strips qualifiers rather than matching whole strings, but `worthNaming()`'s answer for all 152 is
pinned by tests, so the next person changing it will be told exactly how far it moved. Where the
Dutch oven sits is the decision most likely to be argued with, and the header states it plainly so
it can be.

**5. The `narrow` drift lands on the card now.** S-016 opens with `narrow` at 50% of everything
that speaks, and T-016-01 landed `c6c18c1` — a re-read of all 416 lines — while this ticket was in
Implement. Every sentence that changes there now changes on 60 cards instead of one recipe page.
That is the intended effect, and it means annotation quality is now visible at a scale it was not
before. No action; worth knowing.

**6. The two lines are not searchable.** `find` was left alone, so a reader cannot type *wok* and
get the recipes that need one. Adding cookware to `find` would cost close to nothing — the
dedupe already collapses repeats — but it changes search behaviour, which this ticket was not
asked to do. A one-line follow-up for whoever wants it.

## Test coverage

**Added: 21 assertions across two files.** 1,250 tests pass over 22 files.

Covered:

- the rule over the whole collection — 52 of 152 named, 224 of 685 given a line, never more than
  two items, and every item `docs/gaps/filter.md` raised named at the count it measured
- the boundary in both directions, by name: `dutch oven`, `heavy pot`, `loaf tin`, `ramen bowl`,
  `grill`, `clean tea towel`, `foil pan` excluded; `springform pan`, `charcoal grill`, `comal`,
  `maamoul mould`, `air fryer basket` named
- the failure direction — an unseen string is named, so the rule fails open
- sizes and materials never changing the answer, as equalities over pairs
- the endpoint carrying all 416 levels and reasons verbatim, never one without the other, and
  neither key present on the 269 that never said
- `needs` equal to `worthNaming()`'s answer on all 685, absent rather than empty
- both sentences, including the two-item join and `an` before `ice cream maker` and `8-in`

Not covered, and why:

- **The rendered card's layout.** No browser in `npm run verify`, by `check-overflow.mjs:15-19`'s
  own design decision. Measured by hand this session; see concern 1.
- **That 33% is an acceptable payload.** A judgement, argued in the header with its numbers. A
  byte-count assertion in the suite would fail on the next recipe anybody writes.
- **That the boundary is in the right place.** The rule's answer for all 152 strings is pinned, so
  a change is loud; whether the Dutch oven belongs on the other side of it is a decision, not a
  fact.

## Handoff

Read `src/pages/search.json.ts`'s header first — it carries the measured bytes, the shape
argument, and the equipment rule with its boundary. Then `src/components/asks.ts`, which is where
the rule actually lives. The diff of `src/components/dials.ts` is empty and the diff of
`src/components/situation.ts` is three lines of code; neither grew a control.
