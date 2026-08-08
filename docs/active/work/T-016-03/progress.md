# T-016-03 — Progress

Generation 3. The feature landed in generation 2 as four commits; this generation re-measured what
those commits claimed, repaired one thing they broke by inheritance, and put both gates through
with their exit codes read from the command.

## Done

| step | what | commit |
| --- | --- | --- |
| 0 | re-measure the payload, the levels and the rule off one build | — |
| 1 | `src/pages/search.json.ts` — header figures re-measured at `ee855ff` | `9653d3e` |
| 2 | `src/pages/_search.json.test.ts` — derive the unread recipe | `8ef57d1` |
| 3 | `npm run verify` | **exit 1** |
| 4 | `npm run verify:mobile` | **exit 0** |
| 5 | the finder card, measured directly at three widths | — |

### Step 0 — re-measured

Off one `npm run build:isolated` at `ee855ff`, 685 recipes:

```
before   345,044 raw   70,038 gzipped      (the shipping file, three keys deleted)
after    413,448 raw   93,153 gzipped      (the shipping file)
delta   +68,404 raw (+19.8%)   +23,115 gzipped (+33.0%)
```

**The delta reproduced to the byte.** Generation 2 measured `+68,404 raw` at `c6c18c1` two days of
annotation ago; the totals each drifted a few hundred bytes as authors rewrote sink and slack
lines, and the delta did not move at all. That is the argument for measuring both figures off one
build rather than off two, and it is now written into the header.

Everything else the header claims, re-measured and holding: `slack` on 416 files, `cookware` on
588, 269 silent and 97 with no kit; 52 of 152 lowercased distinct cookware strings named; 224 of
685 recipes given a line, median one item, never more than two; all 416 reasons 48,277 bytes; the
reason a median of 115 characters.

**One thing moved, and it mattered.** The level distribution is now `unforgiving` 101, `narrow`
245, `forgiving` **70** — it was 115 `forgiving` when generation 2 measured it, before T-016-01's
re-read. The rejected shape-C saving is computed by hiding exactly those sentences, so it fell from
**+17,446 (23% back) to +19,831 (14% back) with no code changing**. That is a stronger argument
against the shape than the original measurement was, and step 1 writes it down as such.

### Step 1 — the header

Comment lines only; `git diff` shows no change inside `GET()`. Refreshed: the four byte figures,
the two rejected-shape deltas, and `115 forgiving` → `70`. Added: one paragraph saying the totals
drift and the delta does not, and one saying what the shape-C saving did between the two
measurements and why a saving that halves when an author picks a different word is a hostage
rather than a saving.

`npx vitest run` unchanged by this step — nothing reads the header.

### Step 2 — the orphaned assertion

`src/pages/_search.json.test.ts` asserted that `blondies` carries a null washing-up count.
`dcd8ac6` (T-016-02) gave `blondies` a sink line, so the assertion failed — not because the
endpoint was wrong but because a recipe had been read.

**Deviation from the path list, and the second one in this file.** `src/pages/_search.json.test.ts`
is not on this ticket's list. Generation 2 edited it because the endpoint's key-shape tripwire
fires on any new key and `npm run verify` passing is itself a criterion; this generation edited it
again because no ticket on the board may reach it — T-016-02's own criteria confine it to
`recipes/**`, `docs/gaps/filter.md` and its work directory. Both are recorded in `review.md` for a
human to confirm.

The fix takes the subject from the collection rather than naming a slug, so it is correct under any
annotation state. `memphis-dry-rub` stays named: it genuinely washes nothing, which is a fact about
the recipe rather than about how far anyone has got. No assertion was deleted or weakened; the file
went from 23 to 24 tests.

### Step 3 — `npm run verify`, **exit 1**

```
npm run verify; echo "EXIT=$?"      →  EXIT=1
Test Files  1 failed | 21 passed (22)
     Tests  1 failed | 1249 passed (1250)
```

The one failure is **not this ticket's**, and it is a tripwire working:

```
src/components/dials.test.ts:376
  over the whole collection > cannot say most often about the sink, least often about the clock
  AssertionError: expected 354 to be greater than 416
```

Its own comment, written long before this story, says what it is for:

> The annotation gap, in the order it actually stands: nearly nobody has written down what a recipe
> leaves in the sink … **If this ever reverses, the filter is answering a different collection and
> the design deserves re-reading rather than a green run.**

It has reversed, exactly as designed, because T-016-02 is annotating 508 recipes with what they
leave in the sink. `cannot('wash')` has fallen from 508 to **354** and `cannot('standing')` is 416.
That is T-016-02's entire purpose — its own opening line is *"the sink dial is a shelf filter
wearing a sink's clothes"* — and `ee855ff` is that ticket writing the new distribution into
`docs/gaps/filter.md`, which is the re-reading this comment asked for.

**Deliberately not fixed here.** Two reasons:

1. **The new ordering cannot be written yet.** T-016-02 is mid-Implement; `cannot('wash')` is still
   falling. Any restatement today pins a half-annotated corpus and breaks again next commit.
2. **It is not this ticket's claim to restate.** Silencing a tripwire that its author asked to fire,
   on another ticket's behalf, is the failure the comment exists to prevent. The distinction against
   step 2: `blondies` was an incidental subject in an assertion about the endpoint; this is a claim
   about the collection's shape that T-016-02 is deliberately changing.

`src/components/dials.test.ts` **is** on this ticket's path list, so this is a decision not to act
rather than an inability to. It is why the disposition is a block: see `review.md`.

### Step 4 — `npm run verify:mobile`, **exit 0**

```
npm run verify:mobile; echo "EXIT=$?"    →  EXIT=0   in 158 seconds
2130 page views at 375px, 390px, 768px — nothing scrolls sideways.
2130 page views at 375px, 390px, 768px — everything a thumb has to hit is 44px, the table says
  when it continues, and the pinned column stays below 44rem.
```

**First attempt, no retries, against the shared `dist/`.** This is what generation 2 could not get:
it ran the same command eight times and took exit 2 — *could not look* — every time, because a peer
rebuilt `dist/` inside the sweep's thirteen-minute window.

What changed is T-015-03. `4c86890` reads the viewport before sleeping instead of after, and
`3956ace` asks the build guard every hundred pages instead of only at the end. The sweep now
finishes in **158s against roughly 13 minutes**, and a window that short is one a peer build no
longer reliably lands in. The exit code is `$?` on the command itself; no pipeline is involved.

`npm run verify:mobile:isolated` was not needed and was not run — it exists to route around the
abort this run did not hit, and running it would only be corroborating a result that already came
from the command the criterion names.

### Step 5 — the card, measured directly

Neither sweep types in the search box: the results list is client-rendered, `dist/index.html` ships
it empty, and so the card this ticket grew is on no page either script loads. A green sweep is
evidence about 710 built pages and says nothing about the finder.

Measured instead by driving Chrome through `scripts/browser.mjs` from a throwaway rig in the
session scratchpad — `scripts/**` is outside the path list, so nothing was added to the repo. Query
`chicken`, the full 60-card list, each width measured twice: once as it ships and once with the two
new lines hidden by injected CSS, so the comparison is one page against itself.

| | 375px | 390px | 768px |
| --- | --: | --: | --: |
| lines drawn | 40 slack, 16 kit | same | same |
| median card, lines hidden | 86px | 86px | 99px |
| median card, as it ships | **157px** | 157px | 192px |
| tallest card | 201px | 201px | 214px |
| 60-result page, hidden | 6,861px | 6,864px | 4,220px |
| 60-result page, as it ships | **10,178px** | 10,093px | 6,554px |
| growth | **+48%** | +47% | +55% |
| body scrolls sideways | no (375 = 375) | no | no |
| smallest tap target | 86px | 86px | 99px |

**The 60-result page is 48% longer at 375px.** That is the cost of the ticket, reported rather than
softened. Clamping the reason to two lines would recover most of it and was rejected in `design.md`
D6: a truncated sentence is the artefact this ticket exists to stop shipping. The growth is uneven
by design — 40 of 60 cards gained a sentence, 16 gained a kit line, and a card whose author said
nothing is unchanged to the pixel.

These figures reproduce generation 2's to the pixel at all three widths, on a corpus that has taken
a dozen commits since. The card's geometry does not depend on which words the authors chose.

## Deviations from the plan

- **`verify:mobile:isolated` not run.** Plan step 4 held it in reserve for a sweep that never
  cleared. The sweep cleared on the first attempt, so the isolated run would corroborate nothing
  the named command had not already shown.
- **Plan step 5 measured the passes shelf only**, not the not-at-this-size and unsaid shelves. All
  three draw through the same `card()` and the same `asks()`, and the passes shelf is the longest
  at `SHOW_PASSES = 60`, so it is the worst case for page height. Stated rather than implied.
- **Plan step 3 anticipated one orphaned assertion and found two.** The second arrived during this
  session, between the first test run at 15:20 and the second at 15:28. It is the one in step 3.

## Left in the tree

Nothing ticket-owned. `git status` over `src/`, `recipes/` and `package.json` is empty; the two
commits above carry every change this generation made. `src/generated/recipes.json` was regenerated
by `npm run recipes` during the gates and is byte-identical to what peers committed.
