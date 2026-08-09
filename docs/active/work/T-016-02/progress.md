# T-016-02 — Progress

Thirteen planned steps, thirteen executed. **154 recipes read file-by-file and annotated, nine
commits, one deviation (§6) and three corrections (§5).** Base `ed6e86d`, tree clean at the start
and clean of this ticket's files at the end.

---

## 1. The standard, before a line was written

The ticket's stop gate — *"if the existing 139 turn out to be inconsistent with each other, say so
and stop"* — was run first and **it did not fire.** All 177 existing lines were dumped and read.

**The 139 follow `README.md:97-127`, which is where this field's standard already lives**, and this
is the answer to the ticket's question in one paragraph: count what holds food — pans, pots, bowls,
sieves, racks, machine parts — and never the plate you eat off, the knife and board you prepped on,
or the spoon you stirred with, on the test that *if every recipe on the site would list it, it does
not go in the line*; one entry is one thing; the words are the ones a cook says out loud, with the
cooking vessel first and definite (`the Dutch oven`, `the basket`, `the wok`) and auxiliaries after
and indefinite with a purpose clause you can check against the steps (`a bowl to velvet in`, `a cup
to slake the cornstarch in`, `a plate for the browned sausages`); `nothing` is the whole line or
none of it and appeared exactly once, on `memphis-dry-rub`. Across 177 lines there is no knife, no
board, no spoon, no whisk, no brush and no tongs, and `pluralEntries` fires on nothing.

**A hole in the published record, found on the way.** `docs/active/work/T-008-03/review.md` and
`progress.md` both cite a `findings.md` §1 holding numbered conventions — "rule 7", "rule 15" — and
**that file was never published**; `docs/active/work/T-008-03/` holds only the seven RDSPI
artifacts. The rules survive as citations a reader cannot follow. That is why this ticket writes
`findings.md` *and* restates its conclusions inline in `review.md`.

## 2. The conventions this pool forced, and what each is anchored on

`README.md` decides the general case. It does not decide a bakery day. Fourteen calls were made and
every one is anchored on an existing line among the 177 rather than invented. Full table in
`findings.md` §3; the four that carry the most weight:

| call | ruling | why | overrides |
| --- | --- | --- | --: |
| a sheet or tin **lined with parchment or foil** | **not counted** | `washing-up.ts:167` names *"a foil-lined tray is a real answer"* as the reason this check is advisory rather than an error. Every `sheet pan` among the existing 177 is a direct-contact pan — `crispy-chickpeas`, `crispy-roast-potatoes`, `carnitas-slow-cooker`. Precedent did not reach the lined case; this is the call on it. | **38** |
| a **greased or buttered** tin | **counted** | batter touches metal | — |
| **one bowl used four times** | **one entry** | `challah` stirs, beats, kneads and rises in one bowl; README's "one entry is one thing" | — |
| **a set of identical small vessels** — ramekins, muffin cups, two sandwich tins, "trays" | **one entry** | how many tins a batch takes is a fact about the reader's oven, not the recipe. Named plainly (`the ramekins`, `the cake pans`) so `pluralEntries` does not fire on a number word that was never a number | 1 |

The lining rule is **the single largest judgement in this ticket.** `npm run check` over the 154
raises **48 `unaccountedCookware` advisories**, and every one was read and overruled in writing:

| what the advisory named | lines | why it was overruled |
| --- | --: | --- |
| a parchment- or foil-lined sheet or pan | **38** | the lining holds the food; the pan never touches it |
| `#tin{}` on `mantecadas` | 1 | the file's own step — *"the paper case is the item"* |
| `#baking steel{}` ×2, `#peel{}`, `#banneton{}` | 4 | fixtures and boards: a steel lives in the oven, a banneton is brushed out |
| `#fork{}`, `#whisk{}`, `#immersion blender{}`, `#long spoon{}` | 4 | utensils, on the S-008 precedent |
| `#glass{}`, `#glasses{}` | 2 | drunk from — README's *"the plate you eat off"* |

It is stated as one rule so a reviewer can disagree with one line rather than with 154. **If the
lining rule is overruled, 38 recipes each gain exactly one**, the collection mean goes 2.38 → 2.49,
and no other line in the ticket moves.

## 3. Commits

| # | Commit | Files | Batch |
| --: | --- | --: | --- |
| 1 | `9fc55fd` Say what the bread shelf leaves in the sink | 25 | `breads/` |
| 2 | `78f7ea0` Say what the cookie shelf leaves in the sink | 25 | `cookies/` |
| 3 | `dcd8ac6` Say what the bars and brownies leave in the sink | 22 | `bars-and-brownies/` |
| 4 | `e0cd416` Say what the cakes and loaves leave in the sink | 21 | `cakes-and-loaves/` |
| 5 | `ebd520e` Say what the custards and puddings leave in the sink | 16 | `custards-and-puddings/` |
| 6 | `82e107b` Take the grater out of two cake lines and the split tins out of a third | 3 | correction, §5 |
| 7 | `31e344c` Say what the doughs and flatbreads leave in the sink | 16 | `pastry-and-doughs/` + `flatbreads-and-pancakes/` |
| 8 | `25773a5` Say what the last twenty-nine leave in the sink | 29 | the nine-directory tail |
| 9 | `ee855ff` Write the new sink distribution and the stops it argues for into the gaps page | 1 | `docs/gaps/filter.md` |

Every one through `lisa commit-ticket` with exact `--include` paths generated from the pinned
`targets.json`, never typed and never `-A`. **The ordinary index was never used.**
`git status --porcelain recipes/` is empty. `T-015-02`, `T-015-03` and `8b3e3d0` landed from peer
threads during the run and were never touched.

## 4. Batch by batch — what the reading found

Every file was printed whole (metadata block plus every step label and its prose, Cooklang markup
flattened) and read to the end before a line was written. The batches ran largest-silent-block
first, which is the ticket's own ordering instruction.

### Batch 1 — `breads/`, 25 files ✅ mean 3.00

**The finding that shaped the rest of the ticket: a preferment is a second bowl, and it is the
thing that separates one bread from another.** `baguette` (poolish), `ciabatta` (biga),
`deli-rye-bread` (rye sponge) each wash a vessel that `challah` and `bolillos` do not, and it is a
vessel no `#cookware{}` list names in any of the three.

Where the reading disagreed with what the file names:

| slug | count | what the file could never show |
| --- | --: | --- |
| `bolillos` | 3 | the file's own step names *"a pan on the oven floor"* for steam — a real pan, in no cookware list |
| `cinnamon-rolls` | 5 | three separate bowls (dough, cinnamon paste, cream-cheese glaze) and a cup for the melted butter, against a file naming none |
| `soft-pretzels` | 5 | a soda-bath pot the file describes only as *"boiling water with baking soda"* |
| `ciabatta` | 2 | names `#peel{}`; a peel is a board and is not counted — **advisory overruled** |
| `sourdough-boule` | 2 | names `#banneton{}`; a banneton is brushed out and never washed — **advisory overruled** |
| `orejas` | 1 | the leanest in the batch: rolled on a sugared bench, baked on a tray, no bowl anywhere |

`check-recipes` exit **0**, 2 advisories, both listed above.

### Batch 2 — `cookies/`, 25 files ✅ mean 2.72

The dry-bowl / wet-bowl shape is the whole batch: 14 of 25 are exactly *cream in one bowl, whisk
the dry in another*. **17 of the 25 line their sheets with parchment**, which is where the
parchment rule earned its keep — every one of those sheets is `#baking sheets{}` in the file and
none of them goes in the sink.

`pizzelle` (4) is the only one that washes an appliance — the iron is the pan. `orejas`' opposite
number here is `campechanas` (2). Two `#fork{}` advisories (`peanut-butter-cookies`,
`thumbprint-cookies`) — utensils, overruled on the S-008 precedent.

`check-recipes` exit **0**, 18 advisories: 17 parchment-lined sheets and one bare `#fork{}`.

### Batch 3 — `bars-and-brownies/`, 22 files ✅ mean 2.14

**Nineteen of the 22 line their pan**, so this shelf is mostly *a saucepan and a bowl* — and the
three that do not line (`baklava`, `espresso-brownies`, `rice-krispie-treats`) are the three that
count a pan. `british-flapjacks`, `english-toffee-bars`, `hermit-bars` and `smores-bars` each wash
**one** thing, which is a true and useful answer for a tray-bake and could not have been derived:
all four name a pan in `#cookware{}`.

`baklava` (4) is the batch's outlier and the reading is in its own steps — the butter is clarified
in a pan and *poured off the sediment* into something else, and the nuts are chopped with sugar and
cinnamon in a bowl. Neither vessel is named anywhere in the file.

`check-recipes` exit **0**, 19 advisories, all lined pans.

### Batch 4 — `cakes-and-loaves/`, 21 files ✅ mean 3.10 (after §5)

The heaviest shelf in the ticket, and honestly so: a greased tin is washed, a frosted cake needs a
third bowl, and `gingerbread-cake` and `honey-cake` both wet-mix twice before they fold. `castella`
(2) and `mantecadas` (1) are the light end — `mantecadas`' own step says it: *"the paper case is
the item"*, so the muffin tin never touches batter. **Advisory on `#tin{}` overruled for exactly
that reason**, in the file's own words.

`check-recipes` exit **0**, 2 advisories (`castella`'s lined loaf pan, `mantecadas`' tin).

### Batch 5 — `custards-and-puddings/`, 16 files ✅ mean 3.38

**The most expensive shelf on the site outside the broths, and nothing about it is visible from a
cookware list.** A custard is a pan, a bowl for the yolks and a sieve before it is anything else,
and `creme-anglaise` washes **5** — pan, yolk bowl, sieve, a bowl to chill in and the ice bath it
sits in — for a sauce that takes half an hour. `frangipane` (1) is the counter-case: one bowl, no
heat.

The ice bath is counted on the S-008 precedent (`seven-minute-eggs`, `white-cut-chicken`). The
water pan under a bain-marie is **not**: it holds water and no food, which is the same treatment
`fudgy-cocoa-brownies` and `castella` get.

`check-recipes` exit **0**, **zero advisories** — the only batch with none.

### Batch 6 — `pastry-and-doughs/` + `flatbreads-and-pancakes/`, 16 files ✅ mean 1.69

**The lightest shelf in the ticket, and it is a genuine finding rather than a shortfall.** A
laminated dough is one bowl and a bench: `croissant-dough`, `hojaldre`, `pan-dulce-dough`,
`all-butter-pie-crust` and `costra-de-azucar` wash one or two things each. `croissant` and
`pain-au-chocolat` wash **one** — a small bowl for the egg wash — because the dough came from
another file and the trays are lined.

**`thick-toast` is the second `nothing` in the collection.** A slice under the grill, butter laid
on, condensed milk poured over, cut in two and eaten off the plate: the grill is in `NEVER_WASHED`
and the plate is excluded by README. It is the same case as `memphis-dry-rub` and it is written as
a positive zero, not left blank.

`check-recipes` exit **0**, 2 advisories — both `#baking steel{}` (`manakish`, `pita-bread`). A
steel lives in the oven and is not washed. Overruled. `pastry-and-doughs/` raised none.

### Batch 7 — the tail, 29 files across nine directories ✅ mean 2.31

Cha Chaan Teng's own food, and the batch where the excluded classes did the most work.
`check-recipes` exit **0**, 5 advisories, every one deliberate: `#glass{}` and `#glasses{}` (`iced-lemon-tea`, `red-bean-ice`) are
drunk from; `#long spoon{}`, `#whisk{}` and `#immersion blender{}` are utensils — the last on the
exact S-008 precedent; `char-siu`'s `#sheet pan{}` is foil-lined and holds water, so the **rack**
above it is what gets washed and the line says so.

The heaviest here are the noodle plates — `beef-chow-fun` (4), `satay-beef-noodles` (4),
`soy-sauce-pan-fried-noodles` (4), `ham-macaroni-soup` (4) — each a marinating bowl, a sauce bowl,
a pan and a pot, none of it derivable. The lightest are the drinks: `horlicks` (1) is a jug,
`yuenyeung` (1) is a French press.

## 5. Three corrections, commit `82e107b`

Made after batch 5, when the tail made two rules inconsistent. This is the shape of S-008's own
`tonkotsu-broth-instant-pot` correction and it is recorded for the same reason.

| slug | was | is | why |
| --- | --- | --- | --- |
| `carrot-cake` | 5, ending `the grater` | 4 | a box grater is a **prep tool**, the same class as README's *"the knife and board you prepped on"*. `relleno-de-pina` grates piloncillo and `zaatar` grates nothing; counting a grater on one and not the other would have been the inconsistency. |
| `zucchini-bread` | 4, ending `the grater` | 3 | same rule |
| `victoria-sponge` | `a cake pan, a second cake pan, …` | `the cake pans, …` | written before the identical-vessel convention was settled in batch 5 by the ramekins. Two 8-in tins doing one job is one entry, as the trays on `conchas` and `cuernos` already were. |

## 6. One deviation from the plan

**The stretch was not attempted.** `plan.md` §4 allowed Japanese Home Cooking (35 blank files) as a
fourth clean shelf *only if steps 3–12 were complete and verified*. Step 12 did not come back
clean — see §8 — so the stretch was not started. Japanese Home Cooking stands at 3 of 38 and the
before/after table says so.

## 7. Blanks: none needed, and that is a reported result rather than a claim

**Zero of the 154 were left deliberately blank.** Every one of them named enough in its own steps
to determine its vessels, so the acceptance criterion's list of blanks-with-reasons is empty and
`findings.md` §4 says so in those words rather than by omission.

Absent stayed on the table throughout and `nothing` was used where it was earned. The four closest
calls — the ones where a second reader could reasonably differ — are written up per-slug in
`findings.md` §6 with the alternative reading spelled out: `minced-beef-rice` (a rice pot the file
never cooks in), `red-bean-paste` (a sieve on one of two offered finishes), `queso-fresco` (a plate
used as a press weight) and `apple-pie` (a cooling rack under a pie in its own plate).

## 8. The gate — and where it stops

Run bare, exit code read from `$?` on its own line, never through a pipe.

| run | when | exit |
| --- | --- | --: |
| `node scripts/check-recipes.mjs <batch>` | after each of the 7 batches | **0** each |
| `node scripts/check-recipes.mjs` on the 3 corrections | after `82e107b` | **0** |
| `npm run recipes` | step 10 | **0** — `washing-up in 331` |
| `npm run verify` | step 12 | **1** |

**`npm run verify` fails on two tests, both in `src/`, and both encode the coverage state this
ticket was commissioned to change.**

1. `src/components/dials.test.ts:373` — *cannot say most often about the sink, least often about
   the clock*: `expected 354 to be greater than 416`. The sink is no longer the field the site can
   say least about; `standing` is. **The test's own comment asks for this**: *"If this ever
   reverses, the filter is answering a different collection and the design deserves re-reading
   rather than a green run."* It is a tripwire, it fired as designed, and flipping the assertion is
   the one response its author ruled out.
2. `src/pages/_search.json.test.ts:226` — *carries null — not zero — for a recipe that never
   declared one*: `expected 2 to be null`. The test picks `blondies` as its example of an
   unannotated recipe; `blondies` is now annotated. The mechanism it guards is intact — 354
   recipes still carry `null` and `memphis-dry-rub` still carries `0`, both asserted by the two
   tests either side of it, both passing. Only the chosen fixture moved.

**Neither was fixed, and the reason is the ticket.** Acceptance criterion 10 restricts this ticket
to `recipes/**`, `docs/gaps/filter.md` and `docs/active/work/T-016-02/**`. Criterion 7 keeps it out
of the dial. And both files sit inside the scope **T-016-03 declares on this branch right now** —
its criteria name `src/components/**`, which contains `dials.test.ts`, alongside
`src/pages/search.json.ts`; that ticket is mid-flight, with Research through Structure written and
no `progress.md` yet. S-016 serialises threads precisely so two do not write the same files.
Criterion 9
asks for a passing gate and criterion 10 forbids the edit that would produce one; the two cannot
both be met, so the work stops at the boundary the ticket drew and hands the choice over.

**1248 of 1250 tests pass.** The other 20 suites, `npm run check` over all 685 files,
`npm run recipes`, `astro build` and `check-menus` are all clean.

## 9. What no check can see

A line that forgets a bowl the file never names is invisible to everything in this repository, and
on this pool the usual net barely exists: **most bakery files name no `#cookware{}` at all**, so
`unaccountedCookware` had nothing to compare against on the majority of the 154. That is why §4
records, per batch, the rows where the reading disagreed with the file — a reviewer can disagree
with a named line instead of with a total.
