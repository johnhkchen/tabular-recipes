# T-016-05 — the list nobody ordered

The results list is no longer alphabetical. It is in the order the 22 counters are already in:
**the front of every shelf first, then the next thing along.** Nothing computes a score, no recipe
file was touched, and the 22 menu pages render byte-for-byte what they rendered before.

Two lines the ticket told me to verify before relying on them, both verified and both moved since
it was written: the alphabetical sort was at `src/pages/search.json.ts:254`, not `:139`
(T-016-03 and T-016-04 added header and keys above it), and `SHOW_PASSES = 60` is at
`src/components/dials.ts:143`, not `:128`.

---

## 1. The standard, and why the other two were turned down

**How near the front of its own counter's menu a recipe sits.** The first thing on every shelf,
then the second thing on every shelf, and so on down. A recipe standing on several counters is
read from the one it stands nearest the front of. A tie on depth goes to the counter listed first
in `src/data/counters.json`; a tie on both goes to the title.

That order already existed and was already argued. All 22 counters carry authored sections, and
between them they place **every recipe on every counter it names** — measured 9 August 2026
against `src/generated/recipes.json`: 685 recipes, 930 recipe–counter pairs, none unplaced. (The
collection reached 689 during this ticket as T-016-06 added recipes; see §7.) The front page was
throwing all of it away and printing an index.

**Why depth first and the shelf second.** Reading counter by counter instead — all of Bakery,
then all of Panadería — would fill a sixty-card list with one shelf and never reach the twentieth,
because Bakery alone is 107 recipes. Dealing round the room means the top of a broad list is one
thing from each counter, which is what the front page looks like when nobody has typed anything.

### Answer quality first — rejected

T-010-03 read all 227 results of one query and found 143 wrong, 63% — a stock, a component, a
loaf, a side or a drink where a dinner was meant. The finding is real. What it cannot supply is
the standard: **is it dinner** is written on no recipe in the collection, so the site would have to
derive it from `category` or a step count — a field annotated for one job pressed into another,
which is the exact complaint S-016 opens with, and `slack.ts:10` (*authored, never derived*) binds
every ticket in the story. Writing it honestly means writing it on the files, and this ticket owns
no file under `recipes/`.

Shelf order inherits **a little** of that finding without being asked to, because a human writing a
menu already put "The sauce shelf" and "Doughs and shells" near the bottom of their own counter.
A little, and I measured it rather than assuming it: on *under 15 minutes standing there*, sauces,
dressings, spice blends, pickles, doughs and drinks were **9 of the 60 cards drawn before this
change and are 7 of the 60 after**. Anyone who wanted the other 63% sorted should read that number
as this order declining to do their job for them.

### Confidence first — rejected

`stated` above `inferred` above a floor. Honest, and it sorts almost nothing: three values over
685 recipes leaves the alphabet deciding inside each band, so it is the same list in a coat. It is
also S-016's own trap by another door — the recipes whose figures are `stated` are overwhelmingly
the four appliance shelves, the ones an earlier story happened to annotate. Ordering by how well
we know a recipe is ordering by which shelf got surveyed.

---

## 2. There is no formula, and the comparator is the proof

`src/components/order.ts` compares **three keys in order, each consulted only when the one before
it ties**: depth, then shelf, then title. No key is multiplied, weighted, added to another, or
turned into a number standing for goodness. `places()` returns two integers read straight off a
printed menu; `byShelf()` subtracts each from its counterpart in turn and returns the first
non-zero.

Asserted rather than argued, in `src/components/order.test.ts`:

- *lets depth alone decide whenever two recipes sit at different depths* — over every consecutive
  pair in the sorted collection plus every pair a quarter of the collection apart, the sign of the
  comparator equals the sign of `depth − depth`. A comparator that weighted a second key into the
  first would fail this on some pair.
- *breaks a tied depth on the counter, and only then on the title*.
- *is a total order* — sorting the collection reversed gives the identical list.

---

## 3. What the page says

One sentence, above the first card, shown whenever a list is (`src/pages/index.astro`):

> Ordered the way the counters are: the front of every shelf first, then the next thing along.

It takes `.tally`'s type rather than a class of its own, because `src/styles/**` is not in this
ticket's file list. A sentence in the right words and the wrong size is the better half of that
trade, but it is a real limitation and a one-line CSS rule would settle it.

---

## 4. Three real queries, before and after

Both endpoints come out of `npm run build:isolated` on **one** `src/generated/recipes.json`
(sha256 `bc005d70d17aeca4…`, 689 recipes, 9 August 2026) — the only difference between them is the
one `.sort()`. Two builds minutes apart are two different corpora while T-016-06 is writing
recipes, and a before that moved is not a before. Reproduce with
`node top-ten.mjs <before>/search.json <after>/search.json`; raw output in `three-queries.md`.

### A. A dial across the whole shelf: *under 15 minutes standing there*, nothing typed

225 match either way; 165 past the cap either way. Counters represented in the top ten: **12
before, 13 after**.

| # | before — alphabetical | after — shelf order | counter it is read from |
| --: | --- | --- | --- |
| 1 | Adobo para Al Pastor | Baguette | Bakery · Deli |
| 2 | Ajitama | Scallion Pancakes | Dim Sum Counter · Takeout Counter |
| 3 | Al Pastor | Chicken Shawarma | Shawarma Counter · The Bowl Shop |
| 4 | Alabama White Sauce | Eggs Benedict | Diner |
| 5 | Baguette | Dashi | Ramen Shop · Japanese Home Cooking |
| 6 | Baked Pork Chop Rice | Pan de Muerto | Panadería · Bakery |
| 7 | Balti | Birria de Res, Instant Pot | Instant Pot |
| 8 | Banana Pudding | Crab Rangoon | Takeout Counter |
| 9 | Bánh Mì Không | Chả Giò | Phở & Bánh Mì |
| 10 | Bánh Mì Thịt Nướng | Onion Bhaji | Curry House |

**What changed and why.** This is the query the ticket asked for and the one that shows the gap
best. The before column is the alphabet answering a question about time: a marinade, a ramen egg
and a barbecue sauce in the first four, and nothing past B on the whole first screen. The after
column is one thing from each of ten counters, each of them that counter's own opening line.

Row 7 is worth naming because it looks like a regression and is not. **Birria de Res** (the
braise) reports `evidence: unknown`, so the standing dial cannot answer for it and it lands on the
*we can't say* shelf; **Birria de Res, Instant Pot** answers with 4 minutes and passes. The lid
version is on the card because it is the version that answers, which is T-016-04's own rule.

### B. A plain search: *chicken*

115 match either way; 55 past the cap either way. Counters in the top ten: 7 before, 6 after.

| # | before — alphabetical | after — shelf order | counter it is read from |
| --: | --- | --- | --- |
| 1 | Alabama White Sauce | Tom Kha Gai | Thai Kitchen |
| 2 | Arroz con Pollo | Chicken Shawarma | Shawarma Counter · The Bowl Shop |
| 3 | Avgolemono | Harvest Bowl | The Bowl Shop |
| 4 | Baked Turkey Wings | Chicken Wings, Air Fryer | The Air Fryer & the Pot |
| 5 | Balti | Shoyu Ramen | Ramen Shop |
| 6 | Bhuna | Teriyaki Chicken Bowl | The Bowl Shop |
| 7 | Biryani | Chicken Thighs, Air Fryer | The Air Fryer & the Pot |
| 8 | Brunswick Stew | Char Siu Bao | Dim Sum Counter |
| 9 | Burrito Bowl | Shio Ramen | Ramen Shop |
| 10 | Butter Chicken | Shish Tawook | Shawarma Counter · The Bowl Shop |

**What changed and why.** The before column opens with a sauce and never leaves the letter B. The
after column opens with what four counters lead with. The shelf spread went *down*, 7 to 6, and
that is the honest shape of this order on a narrow query: a filtered list concentrates on the
counters whose menus open with that food. The alphabet's spread was an accident of spelling; this
one is a fact about where chicken is sold.

### C. A search and a dial: *soup*, on the table within an hour

34 match either way, nothing past the cap. Counters in the top ten: 8 before, 6 after.

| # | before — alphabetical | after — shelf order | counter it is read from |
| --: | --- | --- | --- |
| 1 | Avgolemono | Tom Kha Gai | Thai Kitchen |
| 2 | Black Bean Soup | Dashi | Ramen Shop · Japanese Home Cooking |
| 3 | Butternut Squash Soup | Tom Yum Goong | Thai Kitchen |
| 4 | Caldo Verde | Miso Soup | Ramen Shop · Japanese Home Cooking |
| 5 | Century Egg and Amaranth Soup | Sumashi-jiru | Japanese Home Cooking |
| 6 | Chicken Noodle Soup | Egg Drop Soup | Takeout Counter |
| 7 | Congee, Instant Pot | Phở Bò | Phở & Bánh Mì |
| 8 | Consomé de Birria | Tonjiru | Japanese Home Cooking |
| 9 | Corn Chowder | Hot and Sour Soup | Takeout Counter |
| 10 | Cream of Mushroom Soup | Wonton Soup | Takeout Counter · One Pot |

**What changed and why.** With 34 results and a cap of 60 nothing is lost either way, so this is
the query where the order is doing nothing but choosing what a tired reader meets first. Every
row moved. Dashi at 2 is a stock, and it is there because a person put it at the top of Japanese
Home Cooking, which is a claim someone can disagree with by editing one line of `counters.json` —
that is the whole point of preferring an authored order to a computed one.

---

## 5. What falls off the end of sixty, and how a reader gets it

The cap does not move, and it does not need to. **165 of the 225** matches on query A are past it
— the same 165-recipe overflow the alphabet had, since a reorder changes which sixty, not how
many. **38 of the sixty a reader saw before are now past the cap**, and 38 that were past it are
now on screen. The first five that left are Adobo para Al Pastor, Alabama White Sauce, Baked Pork
Chop Rice, Balti, Banana Pudding; among the 38 arriving are Scallion Pancakes, Eggs Benedict, Egg
Rolls, Som Tum, Larb Gai and Thai Red Curry.

What is lost is now **the tail of each shelf** rather than *everything after C*, and that is the
argument for not raising the cap: the tail became reachable, where before it was not.

- Every counter page prints its **whole** menu with no cap on it (`src/pages/menu/[counter].astro`
  slices nothing), **in exactly this order** — the depth this sort uses is the position on that
  printed menu, read through `menuFor()` for that reason. So "further down the shelf" names a page
  that exists.
- Clearing the box or turning the dial back to Any brings the counter row back: one press.
- The overflow line says so now: *and 165 more, further down these shelves — turn a dial down, or
  search*, and *…— keep typing* on a plain search.

Raising the cap instead would put 225 cards on a phone to avoid saying a true sentence.

---

## 6. Counter menus are unchanged

`menuFor()` was not touched. Evidence rather than assertion: two isolated builds off the same
`recipes.json`, differing only in the one `.sort()`, then

```
diff -r <before>/menu <after>/menu   →  no output, exit 0
```

All 22 menu pages are byte-identical. `scripts/check-menus.mjs`, run on its own against a fresh
`npm run build`, exits 0: *22 counters, 938 slugs listed, 938 printed, every listed slug prints
under the heading it was listed under.* (`npm run verify` never reaches it — `vitest` fails first,
§8.) The search payload is also unchanged in size — 420,519 bytes both ways; a reorder costs the
reader nothing.

**No file under `recipes/` was modified.** The three commits on this ticket touch five files, all
under `src/components/` and `src/pages/`: `order.ts` and `order.test.ts` (new, +250),
`search.json.ts` and `_search.json.test.ts` (+25 −3), `index.astro` (+37 −6).

---

## 7. What changed, file by file

| file | what |
| --- | --- |
| `src/components/order.ts` | **new.** The standard, the argument for it, and the comparator. `places()`, `byShelf()`, `dealt()`. |
| `src/components/order.test.ts` | **new.** Ten tests: the places, the deal, the no-score property, and that the endpoint ships in this order. |
| `src/pages/search.json.ts` | `.sort((a, b) => a.title.localeCompare(b.title))` → `.sort(byShelf(all))`. |
| `src/pages/_search.json.test.ts` | the boundary test asserted the alphabet; it now asserts the shelves' order and that the list is *not* alphabetical. |
| `src/pages/index.astro` | the sentence, its hide/show rule, the overflow line, and the dish tie-break below. |

**One deviation from the ticket's file list, declared.** `src/pages/_search.json.test.ts` is not
among the files the acceptance criteria permit, and it contains
`it('is JSON, one entry per recipe, sorted by title')`, whose last line asserts the alphabet. The
criteria also require `npm run verify` to pass. Both cannot hold: this is the test for the
endpoint this ticket owns, and I read its omission as an oversight rather than as an instruction
to leave a failing assertion behind. The edit is one assertion plus its comment, in the file's own
voice.

**The dish tie-break is a real behaviour change, not a refactor.** `index.astro` draws one card
per dish and used to let the first arrival win a tie — which worked because `matched` was in title
order, so "Carnitas" preceded "Carnitas, Instant Pot". In shelf order the Instant Pot's own shelf
leads with its lid, so the tie is now written down instead of inherited from the sort: on an equal
shelf, the record with no `dish` key (the recipe, not the lid) wins. Ranking still dominates, so a
lid that answers a dial its base cannot still takes the card — query A row 7 above.

**`src/data/counters.json` is untouched by this ticket, and was edited by another during it.**
The ticket's §4 gives this ticket the counters data, but T-016-06 is shelving its own new recipes
there and has committed `9b30c49` and `6e1a81e` against it while this ran. Nothing collided — this
ticket never needed to write the file — and the effect on this work is benign and worth naming: a
recipe placed in a section gets a real depth and orders correctly the moment it lands, which is
what happened. Had T-016-06 added recipes to a shelf **without** placing them in a section, they
would have landed in the "Also" group `menuFor()` appends at the end, and sorted to the back of
every results list. That is the honest reading — the results list agrees with the menu page — but
whoever curates the file next should know the sort now depends on it.

---

## 8. Tests and gates

**`npm run verify:mobile` — exit 0.** Exit code taken from the command, not from a pipeline. The
full sweep, against the shared `dist/`: *2319 page views at 375px, 390px, 768px — everything a
thumb has to hit is 44px, the table says when it continues, and the pinned column stays below
44rem.* Log: `verify-mobile.log`.

**`npm run verify` — exit 1, and every failing assertion is a collection count another ticket is
moving.** Log: `verify.log`. The branch is red because T-016-06 is adding recipes to `recipes/`
right now — the collection went **685 → 689 → 693 while this ticket ran** — and these tests pin
whole-collection numbers (`685`, `416`, `224`, `152`, `627`) or the set of verbs the recipes use.

Baseline proof, both logs in this directory, run minutes apart on the same tree:

| run | files | failures |
| --- | --- | --- |
| `vitest-at-HEAD.log` — my five files reverted to `HEAD` | 5 failed, 18 passed | **8** |
| `vitest-with-this-change.log` — as committed | 5 failed, 19 passed | **the same 8** |

The failing set is identical with and without this change. `verify.log` shows nine rather than
eight, and the ninth is the same phenomenon a few minutes later: four more recipes landed between
the two runs and took `asks.test.ts`'s *names every item the gap document raised, at the count it
gave* with them. The failures are `asks.test.ts` ×4, `dishes.test.ts` (685→689), `icons.test.ts`
(two new verbs, `dry` and `over`), `scaling-words.test.ts`, and `_search.json.test.ts` ×2
(416→420 slack reasons, 224→225 equipment lines). Every one is a number belonging to the ticket
adding the recipes, in a file outside this ticket's ownership.

Everything this change is responsible for passes, re-run individually on the tree as committed:

- `src/components/order.test.ts` — 10 passed, the new module and the endpoint's order.
- `src/pages/_search.json.test.ts` — 32 passed, 2 failed, and the two are the corpus counts above;
  the rewritten order assertion passes.
- `src/components/dials.test.ts` 42, `src/components/situation.test.ts` 39,
  `src/lib/counters.test.ts` 11 — all passed.
- `node scripts/check-menus.mjs` against a fresh build — exit 0 (§6).

---

## 9. What still concerns me

1. **`npm run verify` is red on the branch and this ticket cannot make it green.** Documented
   above with a HEAD baseline showing the identical failing set without this change. Whoever
   reviews S-016 should expect the counts to settle when T-016-06 finishes; if they do not, that
   ticket owes them. This is the one acceptance criterion this work does not meet, and it is the
   disputed criterion in `review-disposition.json`.
2. **The sentence has no style of its own.** It borrows `.tally`, because `src/styles/**` was out
   of scope. It reads correctly and it is smaller than it should be.
3. **`counters.json` file order now decides ties.** 22 shelves, and Bakery wins every tie at depth
   0 because it is listed first. That is authored — somebody chose that order — but nobody chose
   it *for this job*, and it is the weakest link in the standard. It only ever breaks a tie
   between two recipes sitting at the same depth on different shelves.
4. **Thick shelves have a longer tail.** Bakery's 107th item sits at depth 106 and will never
   reach a results list; The Slow Cooker's last item sits at depth 19 and often will. That is a
   true statement about the shelves — one is five times the other — and normalising depth into a
   fraction of shelf length would have been arithmetic on authored data dressed as fairness, which
   is the thing S-016 forbids. It is stated rather than fixed.
5. **The overflow line points at counter pages a reader has to clear the box to see.** The counter
   row is hidden while results are showing, and this ticket does not own the styles to put a link
   in the card. One press restores it, but it is a press the sentence does not name.
