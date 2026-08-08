# T-016-03 — Research

Two fields the authors filled in on hundreds of files stop at the recipe page, which is the page
you only reach by having already chosen. This maps where they live, what carries them today, and
what an earlier attempt at this ticket already put on the branch.

## 0. What is already on the branch

**This is generation 3. Generation 2 implemented the ticket and its work landed as four commits.**
Its Review closed with a `note` rather than a `pass`, so nothing was published to
`docs/active/work/T-016-03/` and the ticket came back at `phase: research`. The source, however,
is committed and live:

| commit | what |
| --- | --- |
| `74fa50e` | `src/components/asks.ts` + `asks.test.ts` — the equipment rule and both card sentences |
| `98baeea` | `src/pages/search.json.ts` three new keys and its header; `_search.json.test.ts` |
| `b760817` | `src/components/situation.ts` — `SituationItem extends Item, Asks` |
| `ddd4a71` | `src/pages/index.astro` + `src/styles/site.css` — the card and its two lines |

`git status` shows no ticket-owned file staged, modified or untracked. So this generation is not
starting from nothing; it is starting from working code whose measurements have since drifted and
whose gate was never green. Section 6 is the whole of what is actually left.

The `note` said: `npm run verify:mobile` was run eight times after the card change and exited **2**
— *"dist/ changed while this was reading it"* — every time, because peer agents rebuild the shared
`dist/` inside the sweep's window. The isolated variant of the same sweep passed at 0.

## 1. The two fields, re-measured

Measured from `src/generated/recipes.json` at this session's HEAD, 685 recipes:

| | present | absent |
| --- | --: | --: |
| `slack` | **416** | 269 |
| `cookware` | **588** | 97 |

Both match the ticket's table exactly. The slack reason runs to a **median of 115 characters**
(mean 116, longest 170) — the ticket predicted "about 112", and re-measuring moves it two
characters, not two orders. **All 416 reasons together are 48,277 bytes.**

The level distribution has moved since generation 2 measured it, and this matters later:

| level | gen 2 (`c6c18c1`) | now |
| --- | --: | --: |
| `unforgiving` | — | 101 |
| `narrow` | — | 245 |
| `forgiving` | **115** | **70** |

T-016-01 re-read all 416 lines while generation 2 was in Implement, and 45 recipes moved off
`forgiving`. Any figure that was computed by counting `forgiving` entries is now stale by that
much. Section 5 of `search.json.ts`'s header is exactly such a figure.

## 2. Where `slack` reaches today

`src/lib/slack.ts` owns the field: `readSlack()` parses `>> slack:` into `{ level, reason }` and
**refuses a level with no reason after it** — a bare level is a vibe, and the module spends a
paragraph saying so. `slackWord()` is the one place a level becomes a capitalised English word.

The only consumer is `src/components/Timeline.astro:327-331`, on the recipe page. Nothing else in
`src/` reads it. `src/pages/search.json.ts` — the file the front page fetches on the first
keystroke — did not carry it before `98baeea`.

## 3. Where `cookware` reaches today

`parse-recipes.mjs` collects every `#cookware{}` reference into `recipe.cookware`, deduped, in the
order written. **153 distinct strings across the collection.** Before this ticket, no page read
the array at all; it was parsed, stored in `src/generated/recipes.json`, and displayed nowhere.

The distribution is the ticket's whole argument, and it re-measures true:

```
112 oven      90 skillet   75 saucepan   38 Dutch oven   33 bowl    ← nobody needs telling
 28 wok       24 Instant Pot  22 mortar  21 air fryer basket  20 slow cooker
 13 blender   11 food processor  10 spice grinder   9 smoker   6 baking steel
  1 each: mandoline, pasta roller, ice cream maker, maamoul mould, ricer, tagine, phin filter …
```

`filter.md:102-106`'s numbers hold. The long tail is where the value is: the reader who is stopped
is the one without a maamoul mould, not the one without a pan.

## 4. The front page, and why neither of these is a dial

- `src/components/dials.ts` — three dials, seven stops, `SHOW_PASSES = 60` at `:128`. Owns `Item`,
  `verdict()`, `figures()`, `unsaidLine()`.
- `src/components/situation.ts` — the three controls (people, days, hands) and `SituationItem`,
  which `extends Item`. `TARGETS` is the eight sizes.
- `src/pages/index.astro` — fetches `search.json` on the first keystroke and draws three shelves:
  passes, not-at-this-size, and unsaid. `card(item, lines)` builds an `<li>` and **skips any line
  whose text is empty**. That last fact is what lets a new line cost a silent recipe nothing.

S-016, `filter.md:422` and T-010-02 all reached the same conclusion independently: a control could
only gate on the *level*, which throws away the reason, and *"'forgiving' alone is a vibe."* The
ticket forbids a fourth control and a new stop, and `dials.ts` has not been touched since
`a190d7c`, which predates this story.

## 5. The payload, measured on one build

`search.json` is fetched on the first keystroke by everybody who types a letter. Its own header
records that the endpoint was deliberately made **smaller** than the 47 KB of `data-` attributes it
replaced, so growth here is spending against a stated precedent.

Measured this session off **one** `npm run build:isolated`, taking the shipping file as *after* and
the same file with the three keys deleted as *before* — because two builds minutes apart are two
different corpora while T-016-01 and T-016-02 are editing `recipes/`, and a before that moved is
not a before:

```
before   345,131 raw   70,007 gzipped
after    413,535 raw   93,119 gzipped
delta   +68,404 raw (+19.8%)   +23,112 gzipped (+33.0%)
```

The two rejected shapes, re-measured on the same build:

| shape | gzipped delta | now |
| --- | --: | --- |
| ship the level, fetch the reason | **+1,934** | was +2,067 |
| hide the reason on `forgiving` | **+19,834** | was +17,446 — it hides 70 sentences now, not 115 |

**The header comment currently states the `c6c18c1` figures.** Four of its numbers have drifted
(345,506 / 70,015 / 413,910 / 93,209), the shape-B and shape-C deltas have drifted, and its
sentence *"hiding the 115 `forgiving` sentences"* is now wrong by 45 recipes. The delta itself
(+68,404 raw) is byte-identical, which is the reassuring part: the three keys cost what they cost
regardless of which words the authors chose.

## 6. What is actually unfinished

**(a) The header's measurements are stale.** An acceptance criterion says the before-and-after
figures go in the header comment. They are there and they no longer describe the collection. This
is the one substantive source change this generation owes.

**(b) `npm run verify` fails right now, on a test this ticket did not write.**

```
src/pages/_search.json.test.ts:226
  carries null — not zero — for a recipe that never declared one
  expected 2 to be null   ← item('blondies').washingUpCount
```

`blondies` acquired `>> washing-up: the saucepan, the mixing bowl` in `dcd8ac6`, a T-016-02 commit.
The assertion predates this ticket. **T-016-02 cannot repair it**: its acceptance criteria confine
it to `recipes/**`, `docs/gaps/filter.md` and its own work directory, so `src/pages/` is closed to
it. The test is orphaned between two tickets, and it fails a gate this ticket owns. 1,249 of 1,250
tests pass; this is the one.

**(c) Three assertions hard-code a corpus that peers are still editing.** Generation 2 pinned
`toHaveLength(416)`, `toHaveLength(224)` and a named-slug expectation. They pass today. They are
the same *shape* of assertion as the one that just broke — a fact about `recipes/`, written down
in `src/pages/`, while two tickets are live in `recipes/`. `82e107b` ("Take the grater out of two
cake lines") is a peer cookware edit that landed today and moved the string count from 152 to 153.

**(d) The mobile gate has never been green.** See below.

## 7. The mobile gate

`npm run verify:mobile` = `npm run build` (into the **shared** `dist/`) → `check-overflow.mjs` at
375/390/768 → `check-touch.mjs`. Exit codes: 0 clean, 1 a real fault, **2 could-not-look**.

`scripts/browser.mjs:112` holds a guard that records the newest mtime under the build root before
the sweep and refuses to certify the run if it moved. Its comment records two S-004 tickets that
chased a phantom overflow caused by a page served mid-build without its stylesheet. The string
*"dist/ changed while this was reading it"* appears across a dozen work artifacts.

**T-015-03 landed two changes to this since generation 2 measured it**: `4c86890` reorders the
settle loop to read before sleeping, and `3956ace` asks the build guard every hundred pages instead
of only at the end. The second means a poisoned run now aborts early rather than after the full
sweep — which shortens the window but does not close it. `verify:mobile:isolated` (T-015-02) runs
the same two sweeps against `node_modules/.cache/tabular-recipes/dist-$LISA_TICKET_ID`, which no
peer writes; `package.json`'s own note calls plain `verify:mobile` the **pre-merge** run.

Four tickets were live on this branch when this session started (T-015-04, T-016-02, T-016-03,
and T-015-03 in review), and `recipes/` took three commits in the last twenty minutes.

**Neither sweep can see the card this ticket changed.** The results list is client-rendered;
`dist/index.html` ships it empty, and neither script types in the search box. A green sweep is
evidence about the 710 built pages, not about the finder. `check-touch.mjs` already solves this
shape of problem for `/list/` by seeding `localStorage`, so the pattern exists — but `scripts/**`
is outside this ticket's path list, and S-015 owns it (T-015-04, *check it where it can act*).

## 8. Boundaries this ticket must not cross

- **`recipes/` is closed.** T-016-01 and T-016-02 are in it. Anything the rule cannot do because an
  author did not write a word is an annotation gap, not a bug here.
- **`dials.ts` is closed** by acceptance criterion, and `situation.ts` may not grow a control.
- **`scripts/**` and `package.json` are outside the path list**, which is why the mobile gate can
  only be run, not improved, from here.
- Path list: `src/pages/search.json.ts`, `src/pages/index.astro`, `src/components/**`,
  `src/styles/**`, `docs/active/work/T-016-03/**`. `src/pages/_search.json.test.ts` is **not** on
  it, and generation 2 modified it anyway because the endpoint's key-shape tripwire fires on any
  new key and `npm run verify` is itself a criterion. That conflict is unchanged and is now
  compounded by 6(b).

## 9. Assumptions carried into Design

1. The authors' words ship unedited. Nothing is computed from a timer, a step count or an
   ingredient count — the ticket says so twice and `slack.ts` and `keeps.ts` both already refuse
   the derived form of their own field.
2. Absent beats empty. `JSON.stringify` drops an `undefined`, so 269 silent slack lines and 461
   ordinary kitchens cost the payload nothing.
3. A number written into a comment is a claim about a corpus at a moment, and on a shared branch
   the moment matters. Every figure this generation writes down gets its build named.
4. The gate that can be run must be run, and the gate that cannot be made honest must be reported
   as what it is rather than softened.
