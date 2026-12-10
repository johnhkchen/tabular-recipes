# T-016-02 — Research

What exists, where, and what it constrains. No proposals here.

Every figure below was re-measured on **8 August 2026** against `src/generated/recipes.json` at
`HEAD = ed6e86d`, with `git status --porcelain recipes/ docs/gaps/` empty. The measuring script is
`scratchpad/measure.mjs` and it counts annotation coverage only — it never reads or proposes the
contents of a `washing-up` line.

---

## 1. The field and its one reader

`src/lib/washing-up.ts` (199 lines) is the whole model. Nothing else parses the line.

| export | what it is | who calls it |
| --- | --- | --- |
| `readWashingUp(value)` | `'a, b, c'` → `{ items, count }`, or a `problem` string | `scripts/parse-recipes.mjs`, `scripts/check-recipes.mjs` |
| `NOTHING_WORDS` | `nothing`, `none` — the whole line or none of it | `readWashingUp` |
| `NEVER_WASHED` | 19 fixtures (oven, hob, smoker, fridge, sink…) matched on the **whole** name | `unaccountedCookware` |
| `washingUpWord(n)` | the printed word — `Nothing to wash`, `One thing`, … | render layer |
| `unaccountedCookware()` | `#thing{}` the file names and the line omits — **advisory** | `check-recipes.mjs:274` |
| `pluralEntries()` | entries starting `two`/`3`/… — **advisory** | `check-recipes.mjs:301` |

Three shapes are hard errors, thrown by `parse-recipes.mjs` and printed by `check-recipes.mjs:239`:
a line present but empty; `nothing` sitting alongside real items; and any entry that is a number
claim (`2`, `3 items`). Two shapes are warnings that do not fail: unaccounted cookware and plural
entries.

The file states the two rules this ticket is bound by, in its own header:

> 1. IT IS AUTHORED, NEVER DERIVED. Nothing here reads the `cookware` list, and no formula over it
>    could stand in.
> 2. THE COUNT IS THE LIST'S LENGTH, AND IT IS TAKEN HERE AND NOWHERE ELSE.

`null` (absent), `{items: [], count: 0}` (`nothing`), and a problem are three distinct outcomes.
This matters for the ticket's "absent is legitimate" instruction: a recipe left blank is `null` and
the dial reports it as *we can't say*, which is a different and honest thing from `nothing`.

## 2. Where the standard is written down

The ticket asks whether the existing 139 are internally consistent. There are three sources of the
standard, and they agree with each other:

1. **`README.md:97-127`** — the annotator-facing rules. This is the authority, and it is *already
   written down* (unlike `slack`, which is why T-016-01 existed).
2. **`src/lib/washing-up.ts:1-27`** — the model rationale.
3. **`docs/active/work/T-008-01/`** and **`docs/active/work/T-008-03/`** — the precedent run.

`README.md` gives four operative rules:

- **Count what holds food**: pans, pots, bowls, sieves, racks, machine parts.
- **Do not count** the plate you eat off, the knife and board you prepped on, the spoon you stirred
  with. *"If every recipe on the site would list it, it does not go in the line."*
- **One entry is one thing.** `two mixing bowls` is two entries.
- **In the words you would use out loud.**

**A gap worth naming.** `docs/active/work/T-008-03/review.md` and `progress.md` both cite a
`findings.md` §1 holding "rule 7" (immersion blenders and utensils excluded) and "rule 15" (count
what the file says, do not invent a vessel). **`findings.md` was never published** —
`docs/active/work/T-008-03/` contains only the seven RDSPI artifacts. The numbered rules survive
only as citations. They are recoverable from the 139 lines themselves and from `README.md`, and
§4 below reconstructs them, but a future annotator reading the published record will not find a
numbered list anywhere.

## 3. The shelf table, re-measured

The ticket (and S-016) print a four-row table. Re-measured, **two of the four row totals are
sums-of-shelves rather than counts of distinct recipes**, and recipes sit on more than one counter.

| shelf group | ticket says | distinct recipes | sum of shelves | annotated (distinct) |
| --- | --: | --: | --: | --: |
| One Pot · Instant Pot · The Slow Cooker · The Air Fryer & the Pot | 139 / 139 | **139** | 139 | **139 — 100%** |
| Bakery · Panadería · Cha Chaan Teng | 164 / 0 | **154** | 164 | **0 — 0%** |
| Japanese Home Cooking | 38 / 3 | **38** | 38 | **3 — 7.9%** |
| Deli · Dim Sum · Phở & Bánh Mì · Ramen · Pizzeria · Diner · Smokehouse | 287 / 32 | **245** | 267 | **29 — 11.8%** |
| the rest (on none of the above) | — | **173** | — | 27 — 15.6% |

Three corrections, all in the same direction — the ticket's rows overlap and the overlaps were
double-counted:

- **Bakery · Panadería · Cha Chaan Teng is 154 distinct recipes, not 164.** Ten sit on two of the
  three at once. The `0 — 0%` is exact: not one of the 154 carries a line.
- **The seven-shelf tail is 245 distinct, not 287.** The sum of its shelves is 267; the ticket's
  287 is 20 higher than even that and does not reproduce from any grouping I could construct. Its
  *annotated* figure of 32 is a sum too — 29 distinct.
- Only the appliance row is overlap-free, and its 139/139 reproduces exactly.

Collection-wide: **685 recipes, 177 annotated (25.8%), 508 blank.** Those three reproduce exactly.

Per-shelf, all 22 counters:

| counter | n | annotated | | counter | n | annotated |
| --- | --: | --: | --- | --- | --: | --: |
| Bakery | 107 | 0 — 0% | | Taquería | 34 | 8 — 24% |
| The Bowl Shop | 103 | 20 — 19% | | Pizzeria | 32 | 4 — 13% |
| Diner | 77 | 11 — 14% | | Panadería | 30 | 0 — 0% |
| One Pot | 73 | 73 — 100% | | Dim Sum Counter | 30 | 3 — 10% |
| Deli | 62 | 6 — 10% | | Cha Chaan Teng | 27 | 0 — 0% |
| Meat and Three | 53 | 19 — 36% | | Ramen Shop | 27 | 3 — 11% |
| Curry House | 47 | 12 — 26% | | Instant Pot | 25 | 25 — 100% |
| Shawarma Counter | 44 | 8 — 18% | | Smokehouse | 21 | 3 — 14% |
| Japanese Home Cooking | 38 | 3 — 8% | | The Air Fryer & the Pot | 21 | 21 — 100% |
| | | | | Thai Kitchen | 21 | 4 — 19% |
| | | | | Takeout Counter | 20 | 6 — 30% |
| | | | | The Slow Cooker | 20 | 20 — 100% |
| | | | | Phở & Bánh Mì | 18 | 2 — 11% |

Every recipe carries at least one counter; there are no orphans.

## 4. The standard the existing 139 follow, read off the lines

All 177 annotated recipes were dumped and read. 139 of them are the four appliance shelves; the
other 38 are earlier work on the same field. The lines are consistent, and the shape is regular
enough to state as six habits:

1. **The cooking vessel first, with `the`.** `the Dutch oven`, `the Instant Pot`, `the slow cooker
   crock`, `the wok`, `the basket`, `the sheet pan`. Definite article because the recipe named it.
2. **Auxiliaries after, with `a` and a purpose clause.** `a bowl to velvet in`, `a cup to slake the
   cornstarch in`, `a plate for the browned sausages`, `a rack to drain on`, `a colander to drain
   them`. The purpose is what makes the entry checkable — you can tell from the steps whether that
   vessel exists.
3. **`the` for a vessel the file names, `a` for one it only implies.** `the blender jug`, `the
   fine-mesh sieve`, `the mortar` are all named in `#cookware{}`; `a bowl to steam the skins loose
   in` is not. This is a soft habit, not a law — `the plate the fish salted on` is unnamed and
   takes `the`.
4. **Only things that hold food.** Across 177 lines there is no knife, no board, no spoon, no
   whisk, no brush, no tongs. `unaccountedCookware` fired 7 times in the S-008 run and every one
   was a `#fork{}`, `#potato masher{}` or `#immersion blender{}` — all overruled, all utensils.
5. **`nothing` appears exactly once**, on `memphis-dry-rub`, which is shaken together in its own
   jar. It is the only `count: 0` in the collection.
6. **No entry is plural.** `pluralEntries` fires on nothing in the collection.

**They are consistent with each other and with `README.md`.** The ticket's stop-condition — "if the
existing 139 turn out to be inconsistent with each other, say so and stop" — is not triggered. Two
soft edges are worth recording because the new shelves will hit them repeatedly:

- **The ice bath.** `seven-minute-eggs` and `white-cut-chicken` both count `a bowl for the ice
  bath`. So a vessel that only ever holds cold water and food is counted.
- **The storage container.** `chicken-broth` counts `a container to chill the broth in`;
  `soy-sauce-chicken` counts `a jar to keep it in`. So the thing the leftovers go into counts when
  the recipe's own steps put them there. This one bites on the bakery shelves, where a great many
  recipes end by cooling on a rack and going into a tin.

Current `washingUpCount` distribution over the 177:

| count | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
| --- | --: | --: | --: | --: | --: | --: | --: |
| recipes | 1 | 55 | 62 | 36 | 15 | 6 | 2 |

Mean 2.13. Nothing over 6.

## 5. The 154 recipes this ticket is aimed at

`scratchpad/targets.json` pins them by slug and path. All 154 are blank today.

By category: Breads 25, Cookies 25, Bars & Brownies 22, Cakes & Loaves 21, Custards & Puddings 16,
Pastry & Doughs 10, Drinks 6, Flatbreads & Pancakes 6, Noodles 4, Rice/Beans/Grains 4, Sandwiches &
Rolls 4, Soups 3, Stews & Braises 3, Dressings & Dips 2, and one each of Sauces & Gravies, Spice
Blends & Marinades, Toppings & Pickles.

Ten of the 154 sit on two of the three shelves. A further 42 also sit on a fourth counter (Deli 16,
Diner 10, Dim Sum 8, Taquería 5, Shawarma 4, Bowl Shop 4, and one each on Pizzeria, Takeout, Phở &
Bánh Mì) — so annotating these 154 also moves those shelves' coverage, which the before/after table
has to account for.

**The file shape.** A `.cook` file is a `>>` metadata block, a blank line, then `>> step:` /
prose pairs. `washing-up` goes in the metadata block. Many bakery files carry **no `#cookware{}`
markup at all** — `recipes/breads/challah.cook` names none — so `unaccountedCookware` will be
silent on them and the advisory cross-check is close to worthless on this pool. The reading has to
come off the step prose.

**What the step prose does and does not say.** Bakery steps name actions, not vessels: *"Stir warm
water with honey"*, *"Cover dough and rise"*, *"Braid into a six-strand loaf"*, *"Brush with beaten
egg"*. The vessel is implied by the verb. That is exactly the class of reading the field exists for
and exactly the class no parser can do.

## 6. The judgement problem the ticket names

> A bakery day where the same bowl is used four times is a judgement.

This is real and it is the dominant case in this pool. Three sub-cases, all common:

- **One bowl, several jobs.** Challah: stir the yeast, beat eggs in, add flour, knead — the same
  bowl throughout. One thing, not four.
- **A bowl that is genuinely a second bowl.** Almost every cookie and cake recipe whisks dry
  ingredients separately from creamed butter. Two bowls, and the recipes say so by ordering.
- **The wash/glaze bowl.** A tablespoon of beaten egg in a small bowl. Counted under the S-008
  precedent (`a small bowl for the hot honey`, `a small bowl for the balsamic syrup`).

The failure mode the ticket warns about is inflation: if every bakery recipe gains a spurious
"cooling rack" the field stops comparing anything, which `README.md:113` states outright.

## 7. The dial, which this ticket must not touch

`src/components/dials.ts:107-113` sets the `wash` stops at **1, 3, 5**, with `SHOW_PASSES = 60`
(`dials.ts:128`). The comment at `dials.ts:120-127` says outright that setting the sink dial "puts
653 recipes on" the unanswered shelf. Against the current 177, stops of 1/3/5 split the answering
population 55 / 153 / 174 — the 5 stop excludes 3 recipes out of 177, which is not a stop, it is
decoration. Whether that stays true at ~330 annotated is a measurement this ticket produces and
does not act on.

`docs/gaps/filter.md` is where the recommendation goes. Its structure: a coverage table at
lines 25-33 (which states `washing-up` at 177 / 25.8%), a per-question walk, and a closing
**"What would close each of these, ranked"** list of five items at line 400. The file is dated
*"Measured on 7 August 2026, against 685 recipes"* in its header, so anything added has to carry
its own date rather than inherit that one.

## 8. Constraints on how the work may land

- **Scope of modification** is `recipes/**`, `docs/gaps/filter.md`, `docs/active/work/T-016-02/**`.
  `src/generated/recipes.json` is a build product — `npm run recipes` rewrites it and it *is*
  tracked, so any regeneration has to be either avoided or accounted for. `.gitignore` does not
  cover it.
- **No `slack`, `keeps`, `capacity` or timer change.** T-016-01 landed `slack` work in commits
  `4e1a88e` / `3f4283e`; this ticket runs after it and must not disturb it. A diff filtered to
  added `>> washing-up:` lines is the evidence.
- **Commits** go through `lisa commit-ticket --ticket-id T-016-02 --include <exact paths>`. The
  ordinary index is never used. S-008's precedent was five commits of 14–69 files each.
- **The gate.** `npm run verify` is the full run; `npm run verify:quick` is the ~3s one and it
  auto-selects changed `.cook` files. The ticket requires the **exit code taken from the command
  rather than a pipeline** — `cmd | tee log` reports `tee`'s status, and `npm run check` piped
  into anything would report 0 while failing. Either `set -o pipefail`, or run bare and read `$?`.
- **`docs/gaps/filter.md` is shared.** No other in-flight ticket lists it as owned — S-015's
  tickets (T-015-02, T-015-03 work dirs are untracked in the tree) are about the gate, not the
  gaps pages.
- **Concurrency.** S-016 puts the four `recipes/`-writing tickets in a line precisely so this does
  not race. `docs/active/work/T-001-07/progress.md:93` is the cited precedent for what four agents
  in `recipes/` costs.

## 9. Assumptions carried into Design

1. `README.md:97-127` is the standard, and the 139 conform to it. Design does not get to invent a
   third standard.
2. The ticket's "164" and "287" are sums, not distinct counts. The real target pool is **154**.
3. `unaccountedCookware` is near-useless on this pool (most files name no cookware), so the safety
   net that caught 7 cases in S-008 will catch almost nothing here. The defence is the reading.
4. Absent must stay reachable. A pool of 154 with 154 answers would be suspicious; the ticket
   explicitly budgets for blanks, and every blank needs a named reason.
