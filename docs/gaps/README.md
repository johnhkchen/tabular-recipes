# What each counter is missing

One page per counter, rewritten after the whole shelf was read at 514 recipes. Each file says what landed
there grouped into the sections that counter's menu actually prints, what a place like that obviously sells
and we do not have yet, which sub-recipes those dishes wait on, and which of its items a single table
genuinely cannot hold.

One file here is no longer a counter page: [soup-pot.md](soup-pot.md) is the record of a shelf that came
down. See [Retired counters](#retired-counters) below.

The vocabulary throughout comes from `docs/knowledge/counters.md`. Dish names are the names on real
boards, because that is the way in.

The `## What it has` block of each file is machine-read: `node scripts/menu-sections.mjs` parses it back
into `src/data/counters.json` and reports what it found. Keep the `**Section title.** slug · slug` shape
when you edit one, and keep the section titles free of an em-dash aside — the parser cuts a title at
` — `. **Twenty-one of the twenty-two counters round-trip exactly**; One Pot does not, and the dry run
says so every time it is run. Two things `--write` will do that a reader should know about before using
it: it rewrites **every** counter, not the one being edited, and it drops the hand-written `notes` blocks
on **twelve** sections, which are the only thing in `counters.json` not derived from these pages. Run it
against a copy and diff, rather than against the file.

**Also worth knowing before you title a section: a section with no items cannot round-trip.** The parser
only emits a section it found at least one slug for, so a title written ahead of its contents is deleted
on the next `--write` and reported as nothing at all in the dry run. The Air Fryer & the Pot opened with
five empty titles for exactly that reason and closed with four full ones; the fifth is discussed on
[its page](air-fryer-and-pot.md) in prose, which is where an absence belongs.

## Build state

`npm run verify` passes end to end: **664 files draw a table, 664 recipes parse, 894 tests green in 11
files, 688 pages build.** 664 recipes, 27 categories, 904 counter assignments, 770 pairings made mutual,
timers in 640 files, washing-up declared in 11, 0 orphans, 0 counters inferred from category, 0 parser
warnings, 0 duplicate slugs. 45 files declare a `kit:` — 25 `Instant Pot`, 20 `Slow Cooker` — and every
one resolves to exactly one plain sibling.

**Measured after T-007-05, with the whole of S-007 in.** The recipe count is the arithmetic the story
promised: 658 at the start, minus the sixteen 老火湯 T-007-02 deleted, plus the eight T-007-03 wrote and
the fourteen from T-007-04. The test and page counts move under other stories working the same branch
and are the ones read at the time of writing; the recipe, counter and pairing counts are this story's.

### Retired counters

**The Soup Pot came down on 7 August 2026** under S-007, and is the first counter this collection has
removed. Sixteen 老火湯 were deleted, eight soups moved to other shelves — five of them to One Pot, under
a new section there — and the counter's entry was taken out of `src/data/counters.json`, so
`/menu/soup-pot` no longer builds. The board is 21 counters, 20 of them with something on them; Cha Chaan
Teng is the empty one and T-007-05 fills it.

[soup-pot.md](soup-pot.md) was kept rather than deleted, and rewritten as a record: why the shelf failed,
what happened to each of the twenty-four recipes, and what would have to be true for anyone to try it
again. Its dried-goods glossary and its four rules of the pot are intact. It has no `## What it has`
block, because there is no counter for `menu-sections.mjs` to match it to.

**The board is 22 counters and every one of them has something on it.** It was 21 when S-007 closed —
Cha Chaan Teng was the empty one and T-007-03, T-007-04 and T-007-06 wrote 27 recipes for it. **S-008
opened the twenty-second, The Air Fryer & the Pot**, and filled it with 21. The front page prints 22
cards, `/menu/soup-pot` no longer builds, and the grid has needed no change to absorb any of it —
`.counters` is `repeat(auto-fill, minmax(16.5rem, 1fr))` and has no fixed column count.

At 514 recipes, three things needed repairing, and none of them was visible from inside one folder:

- **`ginger-garlic-paste` wrote its shelf life as a timer** (`~chill{3%weeks}` on a fifteen-minute paste),
  which put a 21-day edge on the critical path and made it the third-longest recipe on the site.
- **`lime-pickle` claimed 15 days** against two seven-day waits.
- **`schedule.test.ts` named three slugs** that had been wrong since the third ticket of this story. It now
  asserts the property those names stood for.

## What the three dials can answer for

The front page's filter is only as good as what has been annotated, and its three dials have very
different coverage. Each carries its own rule about whether the data can speak for a recipe at all, and
a recipe it cannot speak for comes back *we can't say* rather than passing quietly.

**Measured on 7 August 2026, against 685 recipes** — S-008 and S-011 have both been annotating on this
branch, so the `Build state` figures above, which are S-007's, are stale by a good deal.

| dial | what it measures | the rule | can answer for | share of 685 |
| --- | --- | --- | --: | --: |
| Time you're standing there | `handsOnMinutes` | `evidence !== 'unknown'` | 269 | **39.3%** |
| On the table by | `elapsedMinutes` | `elapsedMinutes > 0` | 661 | **96.5%** |
| Things to wash | `washingUpCount` | `washingUpCount !== null` | 177 | **25.8%** |

Supporting annotation: timers in 661 files, `slack` in 416, `washing-up` in 177. The three confidence
states behind the standing dial are **stated 46 · inferred 223 · unknown 416**.

**What the filter looks like at that coverage.** A reader who turns the sink dial is putting
three-quarters of the shelf into *we can't say* and choosing among the quarter S-008 has reached — they
are mostly filtering by who got annotated. A reader who turns the standing dial is choosing among two
fifths. Only the clock speaks for nearly everything, and it speaks for the axis S-010 argues is the
wrong one. That is acceptable for now and it is not acceptable unsaid, which is why it is here.

Run at the story's own scenario — *under twenty minutes standing there*, set at the nearest stop the
dial has — the collection splits **227 pass · 42 fail · 416 we can't say**, and reading all 227 as a
tired cook found 72 right for the evening, 12 borderline and 143 wrong.

**[what-the-season-left.md](what-the-season-left.md) is the whole of S-007 to S-013 read as one
thing** — every finding those twenty-nine tickets recorded and did not act on, each with its source
ticket, banded by whether the fix is in dispute rather than by how much it matters. It is the fifth
whole-shelf reading and, like the two below, it is a file in this directory that is not a counter
page and carries no `## What it has` block. Its first section is the one finding that would not sit
in a band: **143 of the 227 recipes the filter recommends for a tired evening are wrong for it.**

**[filter.md](filter.md) is the record of what the filter cannot say**, in the shape of these pages'
*what it could not stock* sections: the equipment it cannot see, the marinade that started yesterday,
the shopping, how tired the reader is, whether the result is even dinner, how many it feeds, and the
twenty timer names `src/lib/time.ts` does not know. It ends with the five things that would close them,
ranked. Like [soup-pot.md](soup-pot.md) it is a file in this directory that is not a counter page, so
`node scripts/menu-sections.mjs` has no counter to match it to and it carries no `## What it has` block.

**[slack-and-keeps.md](slack-and-keeps.md) is what the slack re-read found and did not fix.** After
`docs/knowledge/slack.md` was written and all 416 annotated recipes were read against it, two things
were left standing on purpose: a large group of `narrow` lines that are cooking instructions rather
than readings of a window, and 33 reasons answering `keeps` from inside the `slack` field. Neither is
a case for a fourth level, and it says why. Like the two above it is not a counter page and carries
no `## What it has` block.

## The tally

Counts of *assignments*, so a recipe at two counters is counted twice. "Only here" is how many of a
counter's recipes are not also shelved somewhere else — the number that says whether a counter has a
menu of its own or is borrowing one.

**All twenty-two counters, including The Air Fryer & the Pot**, which S-008 opened and filled. The
version before this one had twenty-one rows and the one before that fifteen.

**Two of the four columns are fresh and two are carried forward, and the table says which**, because a
table that silently mixes a re-derived number with a remembered one is worse than one that admits it:

- **Recipes** and **Only here** are re-derived for every row from `src/generated/recipes.json` at 685
  recipes, by the twenty-line script printed in `docs/active/work/T-008-05/progress.md`. Run it and the
  two columns come back.
- **Missing dishes** and **Missing components** are **carried forward** from the previous version for
  the twenty-one rows that had one, and derived for the new row the same way it was derived for them:
  the length of each page's ranked `## What it is missing` list, and the count of its
  `## Components it would need` bullets. Nobody re-read twenty-one work lists for this pass and it
  would be dishonest to print numbers as though somebody had.

**One thing that derivation gets wrong, said here rather than left for the next reader to trip over:**
*Missing dishes* is the **length of the printed rank list**, not the count still unwritten, and two
pages number every rank whether or not it has been written. **Instant Pot's 31 includes 24 that are
written; The Air Fryer & the Pot's 26 includes 17.** One Pot renumbers as it writes, so its 6 is a true
still-out count. Read those two rows as *the size of the work list*, and read the page for the rest.

**The `was` columns changed meaning with this version and it is worth one line.** They used to hold the
tree at `096b1d4`, the state S-007 started from. That baseline has been overtaken twice and is no longer
the useful comparison, so **`was` is now the previous version of this table** — the board as S-007 left
it. The two `was` columns for *Missing dishes* and *Missing components* are dropped rather than carried,
because neither moved.

| Counter | Recipes | was | Only here | was | Missing dishes | Missing components |
| --- | --: | --: | --: | --: | --: | --: |
| [Bakery](bakery.md) | 107 | 107 | 63 | 63 | 18 | 11 |
| [The Bowl Shop](bowl-shop.md) | 103 | 103 | 36 | 36 | 7 | 8 |
| [Diner](diner.md) | 77 | 77 | 29 | 29 | 4 | 5 |
| [One Pot](one-pot.md) | 73 | 73 | 19 | 19 | 6 | 7 |
| [Deli](deli.md) | 62 | 62 | 17 | 17 | 13 | 10 |
| [Meat and Three](meat-and-three.md) | 53 | 53 | 16 | 16 | 7 | 6 |
| [Curry House](curry-house.md) | 47 | 47 | 31 | 31 | 10 | 8 |
| [Shawarma Counter](shawarma-counter.md) | 44 | 44 | 17 | 17 | 9 | 10 |
| [Japanese Home Cooking](japanese-home.md) | 38 | 38 | 28 | 28 | 41 | 6 |
| [Taquería](taqueria.md) | 34 | 34 | 18 | 18 | 14 | 7 |
| [Pizzeria](pizzeria.md) | 32 | 32 | 23 | 23 | 13 | 13 |
| [Dim Sum Counter](dim-sum-counter.md) | 30 | 30 | **16** | 17 | 9 | 11 |
| [Panadería](panaderia.md) | 30 | 30 | 17 | 17 | 8 | 6 |
| [Cha Chaan Teng](cha-chaan-teng.md) | **27** | 22 | **22** | 22 | 5 | 2 |
| [Ramen Shop](ramen-shop.md) | 27 | 27 | 13 | 13 | 9 | 10 |
| [Instant Pot](instant-pot.md) | 25 | 25 | 25 | 25 | 31 | 5 |
| [Smokehouse](smokehouse.md) | 21 | 21 | 12 | 12 | 4 | 8 |
| [Thai Kitchen](thai-kitchen.md) | 21 | 21 | 15 | 15 | 13 | 10 |
| [**The Air Fryer & the Pot**](air-fryer-and-pot.md) | **21** | — | **21** | — | **26** | **5** |
| [Takeout Counter](takeout-counter.md) | 20 | 20 | 13 | 13 | 9 | 9 |
| [The Slow Cooker](slow-cooker.md) | 20 | 20 | 20 | 20 | 18 | 6 |
| [Phở & Bánh Mì](pho-and-banh-mi.md) | 18 | 18 | 12 | 12 | 10 | 9 |
| **Total** | **930** | **904** | **483** | **463** | **284** | **172** |

**Three rows moved and each has a reason.**

- **The Air Fryer & the Pot arrived with 21**, all of them only there, and it is the first counter on
  the board whose membership is a *rule* rather than a kind of food. Every item passes a three-bar
  gate; [air-fryer-and-pot.md](air-fryer-and-pot.md) is the measurement and the number came in under
  the twenty-five S-008 asked for, which that page reports rather than fixes.
- **Cha Chaan Teng finished at 27, not 22.** T-007-06 landed five more after the previous version of
  this table was written.
- **Dim Sum Counter's *only here* is 16, not 17.** One of its recipes gained a second counter; the old
  value was carried forward from before that happened and is corrected by the re-derivation.

**The Soup Pot is not in either column now.** It came down under S-007 and was already absent from the
previous table, so under the new `was` definition its 24 recipes are gone from both sides and the two
totals reconcile without a footnote: **904 → 930 is exactly the 5 Cha Chaan Teng gained plus the 21 this
counter arrived with.** What happened to each of its twenty-four files is in
[soup-pot.md](soup-pot.md).

**The Air Fryer & the Pot has no was-value** because it did not exist when the previous table was
written — S-008 opened it in T-008-02, with five section titles and nothing under them, and T-008-05
filled four of the five. **The fifth, *Start to finish in the pot*, was removed rather than left
empty**: no Instant Pot recipe on the site clears the gate's 45-minute bar and none of the six ranked
pressure dishes has been written, so the title had nothing to hold. A section title with nothing under
it is a claim about a menu that the menu does not keep.

Also recorded: **158 items across the twenty-two counters that a single table cannot express** — 150 of
them counted at the previous pass, plus the eight on the new counter's page, which are the sharpest set
on the board because a basket is a machine and most of what goes wrong with it is a fact about the
reader's kitchen: how much fits in one layer, whether it needs two batches, how loud it is. Each carries
the reason it cannot be a cell. The figure before that was 107 across fifteen; nothing about what a table
can hold has changed, the counters missing from the tally were simply never counted.

Every counter is **fully sectioned**: all 930 assignments print under a heading its board would use, and
**no menu on the site renders an *Also here* section.** That is a live check rather than a habit —
`menuFor()` appends one automatically for anything a counter shelves that its section list forgets, so an
empty *Also* means every slug is placed on purpose. `node scripts/check-menus.mjs` says
`22 counter(s): 930 slug(s) listed, 930 printed.`

**One drift is left on the whole board, and it is the reverse of the old one.**
[one-pot.md](one-pot.md)'s `## What it has` block does not list the five soups S-007 moved there, so
`node scripts/menu-sections.mjs` reports `One Pot: 68/73 placed` every run. They print correctly on the
menu, because `src/data/counters.json` has them under *Quick soups that go with dinner* — which is the
wrong way round, since these pages are supposed to be the source the JSON is folded from. Adding five
slugs to that block closes the last one. The older drifts are gone: Cha Chaan Teng's five borrows were
settled by T-007-06, and One Pot's four inert fried slugs came out under T-003-07. Since T-011-05,
`menuFor()` **throws with the slug named** rather than dropping a slug it cannot place, so a drift of
that shape can no longer hide.

### What the kit axis says about the sink

**Recorded here because this is where the next pass looks, and because it is not what the `kit:` badge
was sold on.** S-008 annotated `>> washing-up:` across 145 files and could then compare, for the first
time, every `dish` that has both a plain file and an appliance one — 45 pairs, measured by T-008-03.

| kit | pairs | washes **more** than plain | the same | **fewer** |
| --- | --: | --: | --: | --: |
| The Slow Cooker | 20 | **16** | 4 | **0** |
| Instant Pot | 25 | 5 | **16** | 4 |
| Air Fryer | 13 | 0 | 3 | **10** |

- **The slow cooker is the most expensive machine in the kitchen and never the cheapest.** Sixteen of
  twenty wash more than the plain version and **not one washes fewer**. The reason is structural: the
  crock browns nothing, so a skillet joins it. `pot-roast` goes 1 → 4, `braised-short-ribs` 1 → 4,
  `baked-turkey-wings` 1 → 4. The four that break even are the four that brown nothing at all.
- **The Instant Pot is a dead heat, sixteen times out of twenty-five.** Sauté means it browns in the
  pot, so it lands exactly level with a Dutch oven. **For the largest kit family on the site, the sink
  is usually identical**, and the *fewer things to wash* claim is not one that shelf can make. It still
  says something true about time and attention — that is what `>> time:` and the standing dial are for.
- **Where the pot does win it wins big, always for one reason**: dried pulses cooked from dry, with no
  soak bowl and no parboiling pan. `boston-baked-beans` 4 → **1**, `ful-medames` 3 → **1**,
  `cuban-black-beans` 2 → **1**.
- **The basket is the only kit that reliably removes a vessel** — ten of thirteen — because what it
  replaces is a pan of frying oil or a parboiling pot. `batata-harra` 5 → 2 is the largest single drop
  on the site.

**What a later pass should do with this:** nothing on any page currently promises that a `kit:` variant
washes less, so nothing is wrong today. What is missing is the opposite — the one page where a
deep-fried original sits beside its basket version with **five things against two** is the clearest
argument S-008 can make and nothing renders it. `scripts/parse-recipes.mjs` already carries
`washingUpCount` onto each variant, so it needs no new data, only a place to show it.

**Coverage, so the table above is read at its true weight:** 177 of 685 recipes declare a
`>> washing-up:` line — 11 before S-008 and 177 after. The 508 that do not are most of the collection,
and every number on this page about the sink is a statement about the quarter that has been asked.

## What no single classifier could see

The old version of this section said the collection was *components and dessert*, and listed seven whole
techniques absent from all 241 files. **All seven are now present** — pickles and ferments (`do-chua`,
`sour-dill-pickles`, `sauerkraut`, `kabis`, `lime-pickle`), deep frying (`falafel`, `karaage`,
`hush-puppies`, `onion-rings`, `fried-chicken`, `cha-gio`), smoking and curing (`pastrami`, `belly-lox`,
`smoked-brisket`, `chopped-pork`, `char-siu`), pastry shells (`all-butter-pie-crust`, `sweet-tart-shell`,
`hojaldre`, `croissant-dough`), dumplings and noodles (fifteen and seventeen), sandwiches (fourteen), and
drinks — **nine now, not three**, and the three S-007 added that brew are the ones the old list said were
missing entirely.

What reading all 514 files found instead is not about what is on the shelf but about how it is arranged.

- **The category tree has drifted.** Pickles live in two folders: `sour-dill-pickles`, `do-chua`,
  `lime-pickle` and `mango-chutney` are in `dressings-and-dips/`, while `kabis`, `sauerkraut` and
  `sumac-onions` are in `toppings-and-pickles/`. `coleslaw` and `barbecue-slaw` are filed as dressings
  though `salads/` exists. `cured-fish/` holds one file. Moving a file changes its category and nothing
  else — the slug is the basename, so no URL moves — which makes this cheap to fix and easy to keep
  putting off. **This is the first job of the next pass.**
- **The tag vocabulary had 24 concepts spelled two ways** — `chile`/`chiles`, `no cook`/`no-cook`,
  `stew`/`stewed`, `appetiser`/`appetizer` and twenty more — across 51 files. Folded in this pass, 527
  distinct tags down to 503. **Nothing enforces it.** Tags feed the front-page search alongside `aka` and
  ingredient names, so a split concept silently halves a query, and the next fifty recipes will split it
  again. A checker is a small file and it is the second job of the next pass.
- **26 dish names were claimed by two recipes at once.** Some are honest — a menu really does print
  *madras* for both a blend and a curry, *tonkotsu* for both a broth and a bowl. Six were sending a
  searcher to the wrong table and were fixed: `white-sauce` no longer answers to *tzatziki*,
  `marinara-sauce` no longer answers to *pizza sauce* or *Sunday gravy*, `pilau-rice` no longer answers to
  *yellow rice*, and *white sauce* now returns two dishes instead of five.
- **No two files are the same dish.** Checked by ingredient overlap, by title-and-`aka` overlap, and by
  `dish:` key. The closest pairs — `salsa-verde`/`salsa-verde-cruda`, `general-tsos-chicken`/
  `sesame-chicken`, `tzatziki`/`white-sauce` — are all deliberate and argued in their own tickets.
- **Re-run after S-007, all three passes, and it moved by two.** Alias collisions went 149 → 148:
  *lo fo tong* and *老火湯* left with the sixteen 老火湯 files, and *french toast* arrived, now shared by
  `french-toast` and `hong-kong-french-toast`. That one is **honest and deliberate** — a searcher who
  types it should be shown both, and the Hong Kong file says in a full-width row that it is not the
  diner's, so the table itself disambiguates. Multi-file `dish:` keys are unchanged at 32, all declared
  kit families. Ingredient overlap ≥ 0.60 went 97 → 98: `baked-pork-chop-rice` ~ `pork-chop-in-tomato-sauce`
  at 0.61, which is the pan version and the baked one sharing a sauce on purpose, each pairing to the
  other. **No collision was wrong, so nothing was fixed.** The block of Cantonese `aka` lines that arrived
  with the cha chaan teng added no collision at all: 22 new files, 0 new shared names besides that one.

## The five gaps to fill first

**Gap 5 was closed by S-007, and this list was re-ranked rather than ticked.** *A drink that is brewed*
was fifth, on the evidence that three drinks existed and all three were poured cold. There are nine
drinks now and three of them brew: `hong-kong-milk-tea`, `yuenyeung` and `iced-lemon-tea`. What that gap
was really asking for — a brewed hot drink anyone can make from a supermarket — exists, so it came off
the list and its runner-up moved up.

**Re-checked at the end of S-013, after seven stories and 48 new recipes: nothing moved, and that is
the finding.** All five were checked against the shelf rather than remembered —
`buttercream`, `cream-cheese-frosting`, a shared chile purée, a dark roux and a trinity base are still
unwritten; the thirteen pickle and slaw files are still in two folders with `salads/` sitting empty of
them; `cha-lua` is still in `stews-and-braises/` and `nixtamalised-masa` still in `pastry-and-doughs/`.
The season wrote a counter, a shelf, four properties and a filter, and **none of it was a component the
five are waiting on.** Gap 2 is the one that changed, and it changed by getting bigger — see below.
The whole read is in [what-the-season-left.md](what-the-season-left.md).

Ranked the same way as before: by how many counters each one unblocks, not by how much anyone wants to
eat it.

1. **Move the pickles into one folder, and the slaws into `salads/`.** Not a recipe: an afternoon of
   `git mv` and one `>> category:` line each. Thirteen files, no URL changes, and it is the difference
   between a shelf and a pile.
2. **A tag checker**, and it is a bigger job than when it was ranked. One file under `src/lib/`, one
   test. It has to know the difference between a spelling variant and two real concepts, which is why
   it is worth writing once rather than re-reading the tag list every pass. **Re-run at 685 recipes the
   vocabulary is 615 distinct tags, against 503 when T-001-18 last folded it at 514** — and all three
   collisions T-001-18's own verifier drove to zero are back (`no-cook`/`no cook`,
   `make-ahead`/`make ahead`, `one-pot`/`one pot`), alongside ten singular/plural splits and three
   verb/participle pairs. **Sixteen split concepts across 243 files**, and `chiles` is used 43 times
   against `chile` once, so a searcher who types the singular gets one recipe. Nothing enforces it,
   exactly as T-001-18 said would happen.
3. **A shared toasted dried-chile purée** — `birria-de-res`, `red-enchilada-sauce`, `mole-poblano` and
   `adobo-para-al-pastor` all begin toast, soak, blend, strain. Recorded by T-001-10 and still true. It
   only pays off if those four are rewritten to consume it, which is the work.
4. **Buttercream and a cream cheese frosting.** Twenty-one cakes are written and not one of them is
   finished. Two tables turn the whole Bakery cake section into case items, and they unlock the éclair,
   the fruit tart and the doughnut alongside `pastry-cream`, which is already here.
5. **A dark roux and a trinity base.** Promoted from the runners-up now that the brewed drink is done.
   Five Louisiana lines at Meat and Three rest on them, and both are a pan and twenty minutes.

The rest of the drinks the old gap 5 asked for are still unwritten and are now ordinary requests rather
than a first-five gap: **sweet tea** for the Smokehouse and Meat and Three, **Thai iced tea**, **café de
olla**, and **hot tea** for the Dim Sum Counter. One table each, and `hong-kong-milk-tea` is the shape
they can copy.

### And a sixth gap, which is not a dish and is bigger than any of the five

[**What the shelf offers the three cooks**](what-the-shelf-offers.md) is the fourth whole-shelf
reading, and the first taken from outside the collection looking in: 685 files held against the three
people in `docs/knowledge/cooks.md`. It ranks the four capabilities the board does not have, and its
answer for two of them is **write food before writing features** — which is why it belongs on this
list and not in a story.

Counted from ingredient lists rather than folder names, the collection uses **130 distinct plants**
and only **23 of them ever carry a dish**. There are **16 non-starch vegetable sides** and **47
savoury dishes built on a non-starch plant**, against **101 sweets**; **14 pulse dishes** a person
would call dinner; and **2 recipes** — a malted milk drink and an egg sandwich — that one person can
cook for one or two with no trip to the shop. The forty-eight plants the shopping lists buy and no
recipe is ever about are the work, and each one is one table.

The reading also finds that **only 34 of 685 recipes have a job a second cook could take** (the raw
lane count says 200), and that a week of dinners for four can run **eleven nights** before a protein
repeats — so the two features the shelf *can* feed today are handing work to a helper and a rotation.
Nothing on the board was edited; where a running story pulls against one of the three cooks, it is a
recommendation in that file, named with the ticket it concerns.

Immediately after, in order: **the Vietnamese baguette** (the one component under a counter that reached
rank 12 and stopped), **wor tip** (the Dim Sum Counter's own pan-fried dumpling — `gyoza` is Japanese and
stays at the Ramen Shop), **cebolla y cilantro** (one row, one operation, on every taquería counter in
the world), **youtiao**, which two gap notes point at from different rooms, and **咖喱汁**, the Hong Kong
curry sauce three cha chaan teng dishes derive inline.

## Shelving notes for the maintainer

Four things landed where the nearest counter was rather than where they belong, and no per-recipe
classifier could have seen them. **None of the four was resolved by this pass**, because each is a board
decision — a new counter or a moved cuisine — rather than a file edit.

- **The Ethiopian trio is still split across two rooms.** `berbere` and `doro-wat` are at the Curry House;
  `injera` is at the Shawarma Counter. The reference records **Ethiopian Platter** as an archetype found
  and deliberately not shelved.
- **`beef-rendang` sits at the Thai Kitchen** and is Malay/Indonesian. The reference's unshelved
  **Roti Stall** and **Kopitiam** are its real home.
- **`chicken-adobo` and `jollof-rice` sit at Meat and Three**, joined during this story by
  `beef-bourguignon` and `coq-au-vin`, which are French bistro. Each is defensible as "one meat off a
  rotating list"; four of them together is a pattern.
- **`haemul-pajeon` and `bulgogi-marinade` sit at the Ramen Shop**, which the reference explicitly says
  does not sell Korean food. The unshelved **Grill Table** and **Banchan Case** are where they point.

Three more, added by this pass:

- **`cha-lua` is in `stews-and-braises/`** and is a cold cut. It is the weakest placement on the shelf and
  it wants a charcuterie category that does not exist yet.
- **`nixtamalised-masa` is the only non-pastry file in `pastry-and-doughs/`.** It is a dough, and the
  folder is named for doughs, but if that shelf is meant to be pastry-only this is the file to move.
- **Three ingredient names are not food** — `flat skewers`, `metal skewers` and `oak or hickory wood` read
  like cookware written into an ingredient list, and they sit in the shopping list's "Anything else".
  They are still the only three of that kind: T-007-05 gave `tinned luncheon meat` and `satay sauce`
  aisles. The coverage report in `src/lib/shopping.test.ts` prints **`4/1086 ingredients have no
  aisle`**, and the fourth name is not one of these — it is `leftover pizza`, which is food and which
  T-008-05 left in `other` on purpose, because no shop sells it.

Two more, both found by reading the aisles rather than the recipes:

- **`evaporated milk` is in the cold case by a coin toss.** `dairy` and `baking` carry the identical
  two-word pattern, so `aisleFor()` scores them the same and the tie breaks on which aisle comes first
  in `src/data/aisles.json`. Nothing is wrong today. Re-order that file and a tin quietly moves from the
  baking aisle to the chiller, or back, with no test failing. `condensed milk` is not exposed to this —
  `dairy.except` takes it out, so only `baking` can claim it.
- **A made-at-home component written as an ingredient lands wherever its words point.**
  `Hong Kong milk tea` is an ingredient line in `yuenyeung` and resolves to *Dairy & eggs* on the pattern
  `milk`. The collection's answer elsewhere is a pattern per component — `char siu` → butcher,
  `pizza dough` → bakery — but the honest fix here is probably in the recipe rather than the aisle list,
  so it is recorded and not touched.

## Recorded and not done

Carried forward from the sixteen writer tickets so it is not lost. Each is a rewrite of a dish rather than
an edit to a metadata line, which is why none of it happened here.

- **`chana-masala` derives an onion-tomato masala inline** across steps 2 to 4 — the exact duplication
  `onion-tomato-masala` exists to end (T-001-09 §5).
- **`okonomiyaki` buys its sauce and `japanese-beef-curry` makes its roux inline** (T-001-08 §3).
- **`thai-green-curry-paste` overlaps step 1 of `thai-green-curry`.** Both are defensible; the tidy end
  state is the curry starting from a spoonful of the paste (T-001-03 §3).
- **Three older Thai files carry unnamed timers** — `tom-kha-gai`, `coconut-rice`, `thai-green-curry` —
  which the convention now forbids (T-001-03 §4).
- **The same leaf is spelled two ways**: `makrut lime` in the newer files, `kaffir lime` in
  `thai-green-curry`. Every newer file carries the other spelling in `aka`, so search works either way
  (T-001-03 §5).
- **`naan` does not declare which one it is** — a tandoor naan or a home-oven one (T-001-09 §6).

### What the season left, S-007 to S-013

Read in full by T-014-01 and written up in
[what-the-season-left.md](what-the-season-left.md), which carries the evidence for every line
below. **The mechanical band is not here** — it is T-014-02's whole scope and lives on that page
with a verifying command per finding. What follows is everything that needs a decision or needs
food, so a reader can pick one up cold without opening the work directories.

**Above all of it, and not in any band: 143 of the 227 recipes the filter recommends for a tired
evening are wrong for it** (T-010-03), and 112 of the 143 fail on one thing the index cannot say —
whether the recipe is dinner.

**Needs an argument.** Each is real, understood, and waiting on somebody's decision.

| finding | source | why it was not done |
| --- | --- | --- |
| The record cites evidence that was never published — 15 of 29 work directories name files that exist nowhere, including `T-008-03/findings.md`, `T-009-04/naming-steps-proposal.md`, `T-011-06/six-over-three.md` and five screenshots under an empty `shots/` | T-008-05 §6.5 and eight others | It is a workflow decision — does Lisa publish the attempt directory, or must a criterion's evidence be inlined? |
| The chopping board is excluded from `washing-up`, so S-008's own illustration of two-or-fewer scores 1 rather than 2 | T-008-01 §4.2, T-008-03 §5.1 | Every washing-up number in the collection was produced under this boundary; a ruling moves them all |
| Bar 1 of the air fryer gate has never excluded a recipe on its own and is unreadable on 508 of 685 files | T-008-05 §4.1 | Three options are costed on that page and all three are counter decisions |
| Does One Pot promise one pan or one sink? Eight of 73 wash three or more | T-008-03 §4.1 | Re-shelving is a counter decision; nothing was moved |
| Five counters still have no `docs/knowledge/counters.md` entry | T-008-02 §5 | Every one is an appliance-and-format shelf, and what a vocabulary table says about a bargain is unsettled |
| `birista` declares `1 1/2 cups` and scales into the #2 dumpling-party dish; `lime-pickle` has the same shape | T-013-03 §2 | It changes a declared number |
| `lengua`'s `slack` reason carries a keeping fact, and 28 files' slack reasons name a fridge or a reheat while carrying no `keeps` | T-011-04 §2 | It changes a declared slack line |
| `batata-harra`'s `capacity` says *the pan* and its `washing-up` says *the frying pot* — the one cross-property contradiction found | T-014-01 | Which word is right is an argument about the recipe |
| 98 files are area-bounded and unmeasured; five pan-bound dishes have no capacity so `/list/` says the pan doesn't care; the hand-work on the holiday plate is untimed, so seven dishes report 13.75 minutes for an afternoon | T-011-03 §4, T-011-06, T-013-02 §4 | About sixty more capacities and a timer pass. Not covered by *write food first* — nothing has to be written, only measured |
| Eleven files say *in batches* without a count while their siblings say *two* | T-011-03 §5 | One word per file, and the word is a claim about cooking |
| There are two phrasebooks — `scaling-words.ts` and `situation.ts` say the same nine findings from two shapes | T-011-06 §1 | Neither ticket could own both; it wants a merge ticket |
| No variant roll-up: 24 dish groups declare `keeps` on one half and are silent on the other, 19 do it for `capacity`, `washing-up` does it zero times | T-011-04 §5 | One value beside a silent sibling reads as a claim about the silent one |
| Twenty timer names are in neither word list, carrying 1,386 minutes; `reduce` + `thicken` alone would move 31 recipes and make none newly fail | T-010-03 finding 2 | Each proposal carries counter-evidence; adding a name changes a reading |
| `~preheat` never reaches `elapsedMinutes` — 7 recipes, 215 minutes, `margherita` reading as a seven-minute dish | T-010-03 finding 3 | Whether a preheat is elapsed time is a decision |
| `shake` has no icon; seven permanent `unaccountedCookware` advisories want a `NEVER_WASHED` utensil entry | T-008-04 §6.2, T-008-03 §3 | Each enables something rather than fixing something |
| A full-width prose row cannot contain a comma and this is documented nowhere | T-007-04 §2 | Change `cleanLabel()` or document the rule — two different tickets |
| The preheat convention exists as 21 copies of one sentence and belongs in `docs/knowledge/` | T-008-04 §6.3 | Nobody has owned that file since |
| `scaling.md` §2's `r ≥ m` is false in a corner — `carnitas` reports −2 minutes of vessel cost | T-011-02 §2, T-011-03 §3 | It is a sentence inside an argument |
| Two `scaling.md` §6 phrasebook rows cannot be used as written | T-011-05 §4.2 | Same — a sentence inside an argument, and the argument is what would have to move |
| `occasions.md` §3.5 ranks four recipes its own gates reject, and §3.6's rule constrains `standing` but not `longest` | T-013-03 §9.2 | Same, in a file T-013-03 did not own |
| The party profile is confounded with written servings; how much of ρ = −0.591 survives a per-serving rate is unknown | T-013-03 §1 | Fixing it changes `occasions.md`'s declared rates |
| `scaling.md` §7's air fryer pole is still a hypothetical, and 21 real files exist | T-011-01 §1, T-011-03 §7 | Its own §9 asks for the rewrite; a rewrite is not a correction |
| `fermented red bean curd` lands in Dairy on `curd`; `Hong Kong milk tea` lands in Dairy on `milk`; `evaporated milk` sits in the cold case on a tie-break | T-007-05 §3–5, §8 | Three aisle findings with three different right answers |
| The front door lost the fold at 375px — the first counter card moved from ≈695 to 820 | T-011-06, T-010-02 §1 | The remedy needs S-010's always-visible-dials argument revisited |
| `/list/` still prints `×1/2 ×1 ×2 ×3` and `serves 4 → 12` | T-011-05 §4.1 | A reading of S-011's notation ban, flagged rather than guessed at |
| The `## Build state` block above is S-007's: 664 recipes, 894 tests in 11 files, 688 pages, 904 counter assignments, timers in 640, washing-up in 11, 45 `kit:` — against today's **685 · 1,229 in 21 · 710 · 930 · 661 · 177 · 58** | T-014-01 banded this mechanical; **T-014-02 pushed it back** | Whether a superseded dated measurement is refreshed in place or left standing as the record it is. The block says twice that it is S-007's, the current figures already sit forty lines below it, and its lines 37-40 are S-007's arithmetic rather than figures — so refreshing it deletes a record. The answer applies to every dated block on the board, so it is worth settling once |

**Needs food.** The collection has to grow before these can be acted on. **T-012-02 is the
authority and its verdict covers the first two**; it explicitly did not reach *write food before
writing features* for hand-off or rotation, which are feedable today.

| finding | source | why it was not done |
| --- | --- | --- |
| **Balance.** 130 distinct plants and 23 that ever carry a dish; 16 non-starch sides and 47 savoury plant-built dishes against 101 sweets; 14 pulse dinners. The 48 plants the shopping lists buy and no recipe is about are the work | T-012-02 | Forty-eight tables, one per plant. T-012-02's own verdict covers it: *write food before writing features* |
| **The fridge, for one person.** 2 recipes one person can cook for one or two with no trip to the shop, and the answer does not move under four sensitivity runs | T-012-02 | Same verdict, and the four sensitivity runs mean no definition of *no trip to the shop* rescues it. Only recipes will |
| **The Air Fryer & the Pot is 21, four short of 25** — six ranked pressure dishes unwritten, and seekh kabab writable now the drawer is settled. **None of them needs a bar to move** | T-008-05 §4.1 | Four recipes, and the gate is not the obstacle — moving a bar to reach 25 would be counting differently rather than stocking the shelf |
| **The holiday occasion opens after five recipes**; the dumpling party should not open, and its blocker is annotation rather than food. There is still no mooncake recipe | T-013-03 §7, T-013-01 | Five named dishes have to exist first. The dumpling party is in the band above instead, because annotation is a decision and not a shopping list |

## What the checking costs, and what this season is not going to do about it

Measured by T-015-01 on 7 August 2026 against 685 recipes and 710 built pages. The figures, the
machine and the load average they were taken under are in
[what-the-checks-cost.md](../knowledge/what-the-checks-cost.md); this section is only the levers
that were looked at and **will not be pulled this season**. Each carries what it could not possibly
beat — a measured ceiling, or the word *unmeasured* where nobody measured it. **A saving nobody
measured is not a saving**, so no entry here states an estimate as a figure.

| lever | ceiling | why it is not being attempted |
| --- | --- | --- |
| **Run only the tests a change can affect** — `vitest --changed`, `vitest related` | the whole `vitest` stage: **3.92s cold, 4.52s warm**, inside a **6.55s** gate | **It produces a false green, and that was reproduced rather than argued.** In a scratch clone with one timer broken, `vitest run src/lib/collection.test.ts` exits 1 while `vitest run --changed` prints `No test files found` and exits 0. All 685 `.cook` files sit outside the module graph; the one edge that selects correctly, `src/generated/recipes.json`, is gitignored at `.gitignore:5`, so git can never report it as changed. A gate that passes on a broken tree is worse than a slow one, and there are under five seconds on the table either way |
| **Delete the settle loop rather than reorder it** | **519.17s** across the pair — 4,263 counted loads at a measured ~121.8 ms each | T-015-03 owns the reordering, and a deletion is a different claim. The loop exists because an `Emulation.setDeviceMetricsOverride` issued during a navigation is silently dropped, after which the page measures itself at Chrome's 980px fallback. Reordering so the check runs before the first sleep keeps that guarantee; removing the sleep does not. **The measured sleep total is a ceiling on T-015-03, not a prediction of it** |
| **Sweep several pages at once** — more tabs, more browsers, or more processes | **unmeasured** | `browser.mjs` holds one attached target and one page handle, and both checkers keep per-run state against it — `check-touch`'s `seeded` flag and its shared `already` fault set. This is a rewrite of the page model, not a flag, and nobody has measured what a second tab actually buys on a ten-core machine already running other agents |
| **Sweep a sample of pages instead of all of them** | arithmetic on the load count, up to **4,263** loads | A sampled gate answers a different question. `cornbread-dressing` sits exactly 1px past the edge at 375px, and whether a recipe lands at 0, 1 or 2px is a function of the longest string in each cell rather than of its template — so the pages a sample omits are precisely the ones whose faults are unguessable. That is cheaper by being weaker, which is not the same as cheaper |
| **Cache a sweep result per built page**, so unchanged pages are skipped | **unmeasured** | It needs a per-page identity the build does not emit. `astro build` writes `dist/**/index.html` with no content hash, and every page shares `_astro/*` assets whose change invalidates all of them at once. Working out what fraction of pages are genuinely unchanged between two builds is itself the unmeasured part |
| **Shorten the sleep instead of reordering it** — 40ms, 60ms | **unmeasured**, and measuring it is not this ticket's job | Every page settled on its **first** attempt across all 2,133 loads of one complete instrumented sweep, and 1,462 of another, so nothing observed here says what a shorter sleep would cost in retries. Naming a number that has never been run is the thing this season's conventions forbid |

**And one defect nobody has costed, which is not a lever but belongs here.** `Cdp.send`
(`scripts/browser.mjs:182-188`) has no timeout, and nothing watches the socket for `close` after the
opening handshake — so a CDP socket that goes away mid-run leaves every pending call permanently
unsettled, and the process drops to 0% CPU and never exits. **Three of nine full sweep attempts
completed**; the rest went silent and had to be killed. An instrumented run pins it exactly: at the
kill its tally read `gos: 1463, sleeps: 1463, settleChecks: 1462`, so the `clientWidth` read on load
1,463 never returned. **T-015-03's scope as written covers the 120ms sleep, the leaked
`Page.loadEventFired` listener and the late build-moved check — not this.** Its ceiling is the whole
sweep, because a hung run costs everything and yields nothing. It is recorded here rather than acted
on because adding a fourth defect to a ticket already planned around three is a scoping decision,
and it is the operator's to make.

### Three things the sweep does not check, or holds oddly

**Found by T-015-03 while making the sweep cheaper, and recorded rather than fixed.** That ticket
changed what the checking *costs* and left what it *says* exactly where it was — its verdicts are
identical before and after, diffed on the full output of both sweeps. Each of the three below would
change a verdict, and a run that moves both numbers at once can prove neither.

- **`/list/` has never been checked for sideways scroll in the state a reader sees it in.** The page
  is its empty state until a plan is in `localStorage`, so `check-touch.mjs` seeds one
  (`:99-102`) and loads the page again before probing it (`:238-245`). **`check-overflow.mjs` has no
  seed, no `localStorage` and no `/list` case anywhere in it.** So the busiest page on the site — the
  one that draws every ingredient of every recipe in a plan — is swept empty by the gate that asks
  whether anything scrolls sideways, and has been since S-004. Closing it means teaching
  `check-overflow` the same seed-and-reload, and nobody knows yet what the full page reports.
- **`CHROME_BIN` must be a literal path, and a bare name fails as though Chrome were missing.**
  `browser.mjs:24` reads the variable straight into `CHROME`, and both checkers gate on
  `existsSync(CHROME)` (`check-overflow.mjs:96`, `check-touch.mjs:195`). `CHROME_BIN=chromium` is a
  perfectly good `spawn()` target — `spawn` searches `PATH` — but it never reaches `spawn`: the gate
  exits 2 with *"No browser at chromium"*, which reads like a missing install rather than a name
  that was never resolved. **T-015-04 puts these sweeps on a CI runner**, where the browser's path
  is whatever that runner installed, so this is the ticket that will meet it. Same function, one
  line down: the `mkdtemp` profile at `:118` is never removed, so every launch leaves a `b28-shot-*`
  directory behind in `$TMPDIR`.
- **The 768px pass measures a viewport no desktop user has.** `--hide-scrollbars` at
  `browser.mjs:128` applies at every width. At 375px and 390px that is right — a phone's overlay
  scrollbar takes no layout width — but a desktop browser reserves real width for one, so the pass
  that proves the pinned column does not leak above 44rem is looking at a window about 15px wider
  than the one it stands for. Nothing on the board is known to turn on those 15px. Recorded because
  the next person to widen a desktop breakpoint should know the sweep is not measuring what they
  are.

**And one trade the reorder made, said plainly.** `go` now believes the page as soon as one reading
agrees with the width it asked for, where before it always waited 120ms first. That waiting was
never the point — it was in front of the check by accident — but it did paper over a disturbance
still in progress. Modelled with something taking the viewport away again for 140ms after each load,
the old order read the settled width every time in six runs and the new order returned during a gap
in four of six, leaving the checker to probe a page at the wrong width. **Nothing in either sweep
does that**, and the real evidence is that 4,260 page views come back byte-identical before and
after; four shapes of genuine override-drop were tried on Chrome 151 and none of them dropped
(T-015-03). It is recorded because the property changed, and because a future disturbance — a
slower machine, a Chrome that starts dropping overrides again — would meet a `go` with less
accidental patience in it than it used to have.

### The sweep checks a local copy of the site, not the site

**Both checkers serve `dist/` off the local disk. Neither can be pointed at a URL, and the URL that
would be worth pointing them at does not exist yet.** T-015-04 put the sweep on a CI runner and
wrote the promotion that uploads a version before the sweep and promotes that same version after
it — so for the first time there is a *specific artifact* being checked. What is still being checked
is a directory on the runner, not the thing a reader receives.

Checking the deployed artifact would be **strictly better**, and the reason is not purity. Between
`dist/` and a reader stand `html_handling: "force-trailing-slash"`, `not_found_handling:
"404-page"`, Cloudflare's asset serving and its caching — four things the sweep has never once
looked through. A page that scrolls sideways only because of what Cloudflare returned for its
stylesheet is exactly the S-004 phantom, and the local sweep cannot see it in either direction.

Two things block it, and only the first is a coding problem:

1. **Neither checker has a base-URL path through it.** `--root <dir>` goes to `serve(dir)`
   (`scripts/browser.mjs:64-79`), which answers every request with
   `readFile(join(dir, path))`; the route list is `pages(dir)` walking the filesystem
   (`browser.mjs:82-90`). There is no place a hostname could enter. This is not a flag — it is a
   second way for both scripts to find pages and fetch them, plus a decision about what to do when
   the origin is slow or rate-limits 710 requests. **It belongs to a later story**, and it should be
   scoped as a script change, not as CI configuration.
2. **The preview URL is not generated for this Worker.** Cloudflare documents that
   `wrangler versions upload` returns a preview URL per version; two versions uploaded from this
   repo (`3590c026…`, `1530e8ee…`) returned an ID and **no URL**, and the hostname the documented
   `<version-prefix>-<worker>.<subdomain>.workers.dev` format predicts answers **Cloudflare error
   1042** — no Worker on this hostname. The account says why:
   `GET /accounts/…/workers/scripts/tabular-recipes/subdomain` reports
   `{"enabled": false, "previews_enabled": false}`, and the `PATCH` that would flip
   `previews_enabled` is refused to a wrangler OAuth session with
   **`10405 Method not allowed for this authentication scheme`**. It needs the dashboard toggle or
   an API token — **a person, not an agent**. `wrangler.jsonc` now carries `"preview_urls": true`
   so that a later `wrangler versions deploy` cannot compute the default (`preview_urls` follows
   `workers_dev`, which a `routes` block turns off) and quietly undo that person's work.

Recorded, not built. The measured facts that make it worth doing are above; the ceiling is that
neither half is small, and inventing a workaround for the second under time pressure would have been
worse than writing this down.

### The search cross-product costs 299ms and saving it would save nothing

**Recorded by T-015-06, which was told to record it and not touch it, and which measured why that
instruction is right.**

`src/pages/_search.json.test.ts:329` — `it('answers every possible query word exactly as the
undeduplicated string did')` — builds the vocabulary of every distinct token in the collection,
asserts there are over 2,000 of them, and then checks `before.includes(word) === after.includes(word)`
for **every word against every one of the 685 recipes**. *(The T-015-06 ticket cites this at
`:244`; that line number is stale — the test is at `:329` as of this writing.)*

| measured, three runs, the file run alone | |
| --- | --- |
| the cross-product test itself | **299 / 303 / 298 ms** |
| `_search.json.test.ts` as a whole, inside the suite | **588 ms** |
| the suite's two longest files | `step-labels.test.ts` **1,003 ms**, `step-refs.test.ts` **982 ms** |

**The ceiling is zero.** A test suite's wall clock cannot fall below its slowest single file, and
`_search.json.test.ts` is fourth. Delete the cross-product outright — not sample it, delete it —
and the file drops to roughly 290ms, still 700ms clear of the floor. **Nothing is recovered.** This
was less obvious before T-015-06 ran: `scaling.test.ts` was the longest file at 1,174ms and the
gap was narrower. Making it faster moved `_search.json.test.ts` *up* the list without making it
worth touching.

**And the trade is bad on its own terms.** The test guards a real deduplication regression, and it
guards it by exhaustion: the contract `index.astro` relies on is that a query word's answer cannot
depend on order or repetition, and the only way to assert that for *every possible query word* is
to try every possible query word. A sample would answer a different question — *no counterexample
was found in the sample* rather than *there is no counterexample* — which is trading a proof for
evidence in exchange for, measured above, nothing.

**What would have to become true before reopening it.** `step-labels.test.ts` and
`step-refs.test.ts` would both have to drop below `_search.json.test.ts`, and neither is available:
`step-refs.test.ts:261` walks all 685 files through the real checker and its own comment calls it
"a ratchet, not a repair." Only then would 299ms be on the critical path, and even then the right
move would be to make the cross-product cheaper without weakening it — the inner check is a
substring scan of a long string, run 685 × 2,000-odd times, and the same question could be asked
of two word *sets* — rather than to sample it. **That is a rewrite of the assertion, and it has
not been measured, so no figure for it is offered here.**

### The gate is two and a half minutes now, and here is every page that still says otherwise

**Re-measured by T-017-01 on 9 August 2026.** Everything above in this section is T-015-01's survey
of 7 August and is left exactly as it stands, for the reason [filter.md](filter.md) gives: a reader
who arrives at an old figure has to be able to see it was true when it was taken. The second survey
is `docs/knowledge/what-the-checks-cost.md` **§13**, and where the two disagree §13 is the one that
was measured on the tree as it now stands.

| gate | 7 August | **9 August, three consecutive runs each** |
| --- | ---: | ---: |
| `npm run verify` | 6.55s | **3.2s** |
| `check-overflow`, 3 widths | 393.89s | **73.56s** |
| `check-touch`, 3 widths | 396.53s | **72.57s** |
| `npm run verify:mobile`, **whole** | never measured whole | **146.84s** |
| a sweep page load | 184.92 ms | **31.3 ms** |

**Three things in this section expired rather than drifted, and they are the ones to read first.**

- **The 519.17s sleep lever is spent.** T-015-03 moved the settle check in front of the sleep
  (`scripts/browser.mjs:313-314`), so a page that settles on its first read never sleeps. The lever
  row above is the record of a ceiling that was taken, not of work still available.
- **"Shorten the sleep instead of reordering it" is moot for the same reason**, and its 2,133 and
  1,462 load tallies are counts from the pre-reorder loop.
- **The load count moved with the collection.** The pair performs **4,671** page loads, not 4,263:
  778 routes at three widths is 2,334, and `check-touch` adds one `/list/` reload per width.

**§7 is not one of them.** T-017-01 ran 18 full sweeps and all 18 finished, and that is an exposure
figure rather than a repair: `Cdp.send` (`scripts/browser.mjs:229-235`) still has no timeout and
nothing still watches the socket for `close`. §13.7 sets the 18 against §7's nine and shows the
result is consistent with a time-proportional fault and not with a load-proportional one, which is
new evidence for **T-017-03** and not a reason to close anything.

#### Every path carrying a stale gate figure

**The list is the deliverable and it is meant to be worked from, so it says what each file says now
and what it should say.** T-017-01 owned only the first three rows; everything below them is listed
rather than edited, because rewriting fifty files is the wrong shape — that is why **T-015-05**
exists, and this table is what it works from.

**Corrected by T-017-01:**

| path | what it said | what it says now |
| --- | --- | --- |
| `package.json`, the `//verify:quick — what it cannot see` key | *"That is `verify:mobile:isolated`, and it is still thirteen minutes"*; `check-menus` *"is 0.04s"* | about two and a half minutes, with the 146.84s whole-pipeline figure and a pointer to §13; `check-menus` is 0.02s |
| `package.json`, the `//verify:mobile:isolated` key | *"same thirteen minutes"* | *"same two and a half minutes"*, with 73.56s and 72.57s named and a pointer to §13 |
| `docs/knowledge/what-the-checks-cost.md` | §1–§12, the 7 August and 8 August surveys | **unedited.** §13 is appended below them and dated; the head of the file still opens on 6.55s and *thirteen minutes*, deliberately, because §13's whole point is that a dated figure is not corrected in place |

**In this file, for whoever next has cause to re-measure it:**

| line | what it says | what it should say |
| --- | --- | --- |
| the section head above | *"Measured by T-015-01 on 7 August 2026 against 685 recipes and 710 built pages"* | correct for its date. 695 recipes and 720 pages now |
| the `vitest --changed` lever | *"the whole `vitest` stage: 3.92s cold, 4.52s warm, inside a 6.55s gate"*; *"all 685 `.cook` files"* | 1.52s inside a 3.2s gate, and 695 files. **The lever's verdict is unchanged** — a false green is still a false green, and there is now under two seconds on the table rather than under five |
| the *delete the settle loop* lever | *"519.17s across the pair — 4,263 counted loads at a measured ~121.8 ms each"* | spent, not pending — see above |
| the *sample the pages* lever | *"up to 4,263 loads"* | **4,671** loads |
| the *shorten the sleep* lever | *"all 2,133 loads of one complete instrumented sweep, and 1,462 of another"* | moot, and those tallies are pre-reorder |
| the `Cdp.send` paragraph | *"Three of nine full sweep attempts completed"* | still the record of the fault. Add: 18 of 18 on 9 August, unfixed — §13.7 |
| `## Build state` | *"664 files draw a table, 664 recipes parse, 894 tests green in 11 files, 688 pages build"* | S-007's, and already banded as a decision in *Needs an argument* below. Today: **695 · 1,293 in 24 · 720** |
| *Needs an argument*, the last row | *"against today's 685 · 1,229 in 21 · 710 · 930 · 661 · 177 · 58"* | **695 · 1,293 in 24 · 720 · 940 · 671 · 341 · 58** — every one re-counted on 9 August except the last, which has not moved |

**Outside this ticket's ownership. Nothing below was touched.**

| path | what it says | what it should say |
| --- | --- | --- |
| `.github/workflows/ci.yml:5` | *"verify — parse 685 recipes, 1,229 tests, build 710 pages"* | 695 recipes, 1,293 tests, 720 pages |
| `scripts/browser.mjs:250` | *"measured at 121.76ms and two thirds of a page load"* | true as the reason T-015-03 made the change, and a reader can take it for the cost of a load today. A load is now about 31 ms and the sleep is not in it |
| `vitest.config.ts:33` | *"All four report 22 files and 1,250 tests passing"* | a dated A/B record of T-015-06's own measurement. 24 files and 1,293 tests now |
| `package.json`, the `//verify:quick` key | *"bare, it runs all 21 and costs about four seconds more"*; *"a full 685-file recipe check"*; 2.85 / 2.90 / 2.94s | 24 files and 695 files. **The 2.9s figure was not re-measured by T-017-01** and should be re-run rather than adjusted |
| `docs/active/stories/S-015-where-the-checking-happens.md:11, 19, 20, 26, 27, 49` | *"fifteen minutes"*, 14.80s, 918.46s, 468.91s, 436.90s, 4,263 loads, 511.56s, *"56% of all sweep time"* | superseded twice — first by the 7 August survey, now by §13. The story's ordering of the work still holds; none of its numbers do |
| `docs/active/stories/S-017-stop-paying-for-the-old-gate.md:24-30` | 3.30s, 70.70s, 71.35s, 142.05s, 30.29 ms — each a single run | **all four confirmed in direction**; three are 2–4% optimistic against three consecutive runs at load 3–12. §13.2 gives the corrected figures |
| `docs/active/tickets/T-015-02:14` | *"without costing anyone fifteen minutes"* | about two and a half minutes |
| `docs/active/tickets/T-015-05:15, 56` | *"the fifteen-minute one"*; *"one run on 9 August 2026 put the sweep pair at 142s"* | the ticket already says to quote T-017-01's figure. It is 146.13s as a sum of the two sweeps and 146.84s as a pipeline |
| `docs/active/tickets/T-015-06:14` | *"about two seconds of a fifteen-minute problem"* | about 1.5 seconds of a two-and-a-half-minute one — which sharpens that ticket's own point rather than blunting it |
| `docs/active/tickets/T-017-02:48` | *"§5 counted 2,133 `go()` calls against `2130 page views` printed"* | 2,337 against 2,334. The mechanism it cites is unchanged and was re-counted — §13.5 |
| `docs/active/work/**` — 13 files, including `T-015-01/review.md`, `T-015-03/review.md`, `T-015-04/research.md` and `T-016-03/review.md` | the figures each attempt measured at the time | **not to be corrected.** They are dated records of what was true when the work was done, which is the same rule §13 is written under |

**One near-miss, checked and cleared:** [filter.md](filter.md)'s four *fifteen minutes* are the
standing dial's stop, not the gate. Nothing in that file quotes a checking cost.

## Recorded and closed

Two entries S-009 finished with, and three more the whole-season read found already closed. They are
here rather than above because the list above is where the next pass looks for work, and an item that
is done but still listed costs somebody an afternoon finding out. Of the first two, one was fixed; the
other was looked at and deliberately left, which is also an answer.

### Three closed during S-007 and S-008, with the ticket that closed each

Named here because each was recorded as open by the ticket that found it, and each was shut by a
later one on the same branch. Evidence in [what-the-season-left.md](what-the-season-left.md).

- **A `counters.json` section could list a slug the recipe does not shelve, and the page dropped it
  silently.** Found by T-007-05 §2, which measured the counter listing 27 and printing 22.
  **Closed by T-007-06**: `menuFor()` throws with the slug named, `scripts/check-menus.mjs` reads the
  built pages back, and `npm run verify` ends with `22 counter(s): 930 slug(s) listed, 930 printed.`
- **One Pot listed four fried slugs it does not shelve** — `general-tsos-chicken`, `orange-chicken`,
  `sesame-chicken`, `sweet-and-sour-pork` — since `88ca990`, invisible to every gate.
  **Closed by T-007-06**, which removed them; One Pot renders 73 before and after.
- **Is the air fryer's drawer a second thing to wash?** T-008-04 §5 ranked seekh kabab out on a
  distinction the other twenty items were not held to, and said so rather than quietly applying it.
  **Closed by T-008-05 §4.5**: the basket, drawer and crisper plate are one thing, because they are
  washed in one action. It changes nothing on the shelf today and makes one unwritten dish writable.

### `>> step.N:` counts prose steps as well as operations — closed by removal

Carried under *Recorded and not done* from T-001-08 §5, as:

> **`>> step.N:` counts prose steps as well as operations**, which is undocumented, silently mislabels a
> file rather than failing it, and cost three files a round trip.

**Fixed by removing the form, not by repairing the count** (S-009: T-009-01 taught the build the inline
`>> step:` label, T-009-02 moved all 2,771 of them across 643 files, T-009-03 took the numbered form
away). There is nothing left to count from: the label sits on the line directly above the step it names,
so what it counts is no longer a question anybody can get wrong. A file that still writes `>> step.N:`
now fails `npm run check` with a message showing the same label written inline, and
`node scripts/inline-step-labels.mjs --write` moves it.

Repairing the count instead — making N skip prose steps — was possible and was not done. It would have
renumbered every one of the 2,771 existing labels against a rule nobody had written down, to keep a form
whose real defect was that the number is written somewhere the step is not.

**Retiring the behaviour cost nothing, and that was measured rather than assumed.** 264 files contained
both a prose step and a numbered label; each label was scored against the step the build gave it and
against the step an operations-only numbering would give it. Files that fitted the operations-only
numbering better: **0** (T-009-02 §"Screen A", `docs/active/work/T-009-02/review.md`). So although the
behaviour cost three files a round trip historically, it had left no shifted file behind.

### `@&(~N)`, the relative back-reference, is left as it is

Not a defect being carried; a decision, recorded so the next person does not have to reach it again.

| | Uses | Of those |
| --- | --: | --- |
| `@&(~N)` relative back-reference | **2,401** | **373** are `~2` or deeper |
| `@&(N)` absolute back-reference | 33 | all of them S-009's business — see T-009-04 |

S-009 was about references that are **wrong and silent**. `~1` means *the step before this one*, which is
what the author actually means and stays true when a step is appended. It breaks only when something is
inserted **between** a step and its target — and when that happens the tree usually stops merging, which
is a build error and not a wrong page. Relative references fail loudly; positional ones failed quietly,
and the quiet ones are what the story took.

The 373 uses at `~2` or deeper are the ones worth a look one day: the further back a relative reference
reaches, the more it behaves like a positional one. That is a reason to look, not a reason to have
rewritten 2,401 lines alongside a migration that had to prove itself byte for byte.

Counted with `grep -roh '@&(~[0-9]*)' recipes --include='*.cook' | wc -l` and its `~[2-9][0-9]*` variant,
re-run at T-009-03: 2,401 and 373, unchanged from the numbers S-009 was written with.
