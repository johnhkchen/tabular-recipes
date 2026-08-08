# T-016-03 — Structure

The shape of the code, as it stands on the branch and as this generation leaves it. Four files
carry the feature; two files change in this generation; nothing else moves.

## The shape, as built

```
src/generated/recipes.json          the corpus — slack{level,reason}, cookware[]   (not ours)
        │
        ├── src/lib/slack.ts        readSlack() and slackWord()                    (not ours)
        │        │
        │        ▼
        ├── src/components/asks.ts  THE RULE. KITCHEN + GENERIC + QUALIFIER,
        │        │                  worthNaming(), needsOf(), needsLine(), slackLine(),
        │        │                  and `interface Asks` — the three keys, declared once
        │        │
        │   ┌────┴─────────────────────────────┐
        │   ▼                                  ▼
        └─ src/pages/search.json.ts      src/components/situation.ts
             GET() writes slack,           SituationItem extends Item, Asks
             slackReason, needs                     │
                       │                            ▼
                       └──── fetched ──────► src/pages/index.astro
                                              asks(item) → two lines → card()
                                                      │
                                                      ▼
                                              src/styles/site.css
                                              .results .needs / .results .slack
```

Three properties hold this together and each is a decision:

1. **One declaration of the three keys.** `interface Asks` lives beside the rule that produces
   them; `SituationItem` inherits it. Two declarations of one shape is how a key gets renamed in one
   place and read from the other.
2. **The endpoint writes; it does not decide.** `search.json.ts` calls `needsOf()` and reads
   `recipe.slack?.level` / `.reason`. Every judgement is in `asks.ts`, and the header comment
   explains the judgement where the payload is declared, because that is where the next person
   looking at the byte count will be standing.
3. **The card composes, it does not branch.** `asks(item)` returns two `{text, cls}` entries and
   they are spread onto all three shelves. Empty text is skipped by the existing `card()`, so
   silence needs no conditional anywhere.

## Files, and what each owns

### `src/components/asks.ts` — 207 lines, new in `74fa50e`

The only file that decides anything.

| export | shape | responsibility |
| --- | --- | --- |
| `interface Asks` | `slack?`, `slackReason?`, `needs?` | the three keys, all optional, absent not empty |
| `worthNaming(item)` | `string → boolean` | is this a thing a kitchen does not come with |
| `needsOf(cookware)` | `readonly string[] \| undefined → string[] \| undefined` | the survivors, author's order, `undefined` rather than `[]` |
| `needsLine(item)` | `Asks → string` | `"You'll need a wok."` or `''` |
| `slackLine(item)` | `Asks → string` | `"Narrow — …"` or `''` |

Private: `QUALIFIER` (sizes and materials come off the front), `KITCHEN` (what a kitchen comes
with), `GENERIC` (containers whose modifier says what goes *in* them), `forms()`, `singulars()`,
`article()`, `listed()`.

One import — `slackWord` from `src/lib/slack.ts` — and it is a read. `slack.ts` owns the vocabulary
and the single rule for printing a level; a second opinion about a capital letter is how one field
becomes two. `dials.ts` is imported by nobody here and imports nothing from here.

**Why `src/components/` and not `src/lib/`:** the path list. This ticket owns `src/components/**`
and two named files under `src/pages/`; `src/lib/**` is not ours. `dials.ts` and `situation.ts` each
made the same call one directory over. If a later ticket moves it, that is a rename.

### `src/pages/search.json.ts` — 222 lines, +78 in `98baeea`, **changes this generation**

Three keys appended to the entry, each next to a comment saying what it is and what absent means:

```
slack:       recipe.slack?.level        │ 416 present, 269 absent
slackReason: recipe.slack?.reason       │ never one without the other
needs:       needsOf(recipe.cookware)   │ 224 present, 461 absent
```

The header block is the ticket's documentation deliverable and carries four things: the measured
before/after payload raw and gzipped, the chosen shape with both rejections and their numbers, the
equipment rule stated in prose, and where the boundary sits with its case.

**This generation's change is confined to that header block.** No code in `GET()` moves. Details in
`plan.md` step 1.

### `src/components/situation.ts` — +9/−2 in `b760817`, unchanged this generation

One import, one `extends`, one comment paragraph. `SituationItem extends Item, Asks`. `CONTROLS`
and its seven stops are byte-identical, which is half of an acceptance criterion and is shown by
diff rather than asserted.

### `src/pages/index.astro` — +48/−9 in `ddd4a71`, unchanged this generation

`asks(item)` is nine lines beside `card()`, spread onto all three shelves — passes,
not-at-this-size, and unsaid. All three are places a reader is choosing from, and choosing is the
thing that used to happen before either line was reachable. The kit line is emitted first.

The one structural edit to existing code: the passes shelf previously passed `card()` a ternary
producing its whole line list; it now spreads that ternary and appends `...asks(item)`. Behaviour
for a recipe that declared neither is unchanged, because `card()` skips empty text.

### `src/styles/site.css` — +24 in `ddd4a71`, unchanged this generation

Two rules, `.results .needs` and `.results .slack`. Soft ink on the kit line (a condition), full ink
on the sentence (the finding). `font-size: 0.92rem` on both, a `0.25rem` gap above the sentence. No
colour keyed to level, no chip, no badge — argued in `design.md` D6.

### `src/components/asks.test.ts` — 197 lines, new in `74fa50e`, unchanged this generation

16 tests. Mostly whole-collection properties rather than examples: the rule's answer for every
distinct string, the counts it produces over 685 recipes, the boundary asserted by name in both
directions, and the fail-open direction asserted rather than described.

### `src/pages/_search.json.test.ts` — +81/−5 in `98baeea`, **changes this generation**

**Outside the path list, and modified anyway.** Two independent reasons, both recorded rather than
smoothed over:

1. The `describe('the endpoint itself')` key-shape assertion enumerates every key the endpoint may
   emit and fails on any new one. Adding three keys without touching it fails `npm run verify`,
   which is itself an acceptance criterion. The two cannot both be satisfied.
2. `blondies` acquired a washing-up line in `dcd8ac6` (T-016-02) and an assertion here says it has
   none. No ticket on the board except this one may reach the file. See `design.md` D4.

This generation's change is one expression at line 226. Nothing else in the file moves.

## Change ordering

The header refresh (1) and the orphaned assertion (2) are independent and touch different files, so
they are two commits in either order. The gates (3) must run after both, and the ticket says the
sweep runs **after** the card change rather than before it — which the whole generation satisfies
trivially, since the card landed four commits ago.

1. `src/pages/search.json.ts` — header figures re-measured, build named. → `lisa commit-ticket`
2. `src/pages/_search.json.test.ts` — derive the unannotated subject. → `lisa commit-ticket`
3. `npm run verify`, then `npm run verify:mobile`, exit codes read from `$?`.

## Boundaries held

| boundary | how it is shown |
| --- | --- |
| no stop in `dials.ts` | `git diff` on the file is empty across every commit of this ticket |
| no control in `situation.ts` | `CONTROLS` byte-identical; the diff is an import and an `extends` |
| nothing under `recipes/` | `git show --name-only` over this ticket's commits returns no such path |
| nothing derived | `asks.ts` reads `cookware` and `slack` only; no timer, step or ingredient count |
| path list | held except `_search.json.test.ts`, above, twice-justified and flagged for a human |

## Interfaces that do not change

`Item`, `Settings`, `Verdict`, `verdict()`, `figures()`, `unsaidLine()`, `searchString()` in
`dials.ts`; `CONTROLS`, `TARGETS`, `reason()`, `dropped()`, `silence()`, `scaledFor()` in
`situation.ts`; `readSlack()` and `slackWord()` in `slack.ts`; every existing key on the endpoint.
A consumer that knew nothing about this ticket compiles and behaves identically.
