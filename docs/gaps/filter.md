# The filter — what it cannot say

Every counter page in this directory ends with *what it could not stock*, and that habit is why
this collection is honest about itself. The filter on the front page needs the same page, for the
same reason.

A filter is a claim about **685 recipes at once**. Turning a dial to *under fifteen minutes
standing there* says, of every one of them, either *yes* or *no* or *nobody wrote it down*. This
is the first pass that has ever checked that claim against the food.

Read alongside [one-pot.md](one-pot.md), which supplies the reference case for the longest
unbroken stretch, and [README.md](README.md), which carries the coverage table below and is where
the next pass looks for work.

**Measured on 7 August 2026, against 685 recipes.** The story that opened this work was written at
658 and the ticket names 635 timers and 395 `slack`; S-008 and S-011 have been annotating
throughout. Nothing below is a number remembered from a previous ticket.

---

## What it can answer for

Three dials, three separate rules about whether the data can speak at all.

| dial | what it measures | the rule | can answer for | share of 685 |
| --- | --- | --- | --: | --: |
| Time you're standing there | `handsOnMinutes` | `evidence !== 'unknown'` | 269 | **39.3%** |
| On the table by | `elapsedMinutes` | `elapsedMinutes > 0` | 661 | **96.5%** |
| Things to wash | `washingUpCount` | `washingUpCount !== null` | 177 | **25.8%** |

Supporting annotation: timers in 661 files, `slack` in 416, `washing-up` in 177. The three
confidence states behind the standing dial are **stated 46 (6.7%) · inferred 223 (32.6%) ·
unknown 416 (60.7%)**.

**What the filter looks like at that coverage.** A reader who turns the sink dial is filtering
three-quarters of the shelf into *we can't say* and choosing among the quarter S-008 reached.
A reader who turns the standing dial is choosing among two-fifths. Only the clock speaks for
nearly everything, and it speaks for the wrong axis — S-010's whole argument is that elapsed time
is not what decides a Tuesday.

That is stated on the page and never hidden. It is not, today, stated as a *fraction*: the tally
says `227 match · 42 don't · 416 we can't say`, which is three counts and not a proportion, and a
reader has to notice that the third number is the largest to understand what they are looking at.

## What the scenario looked like

S-010's own sentence: *a long day, cooking for two, under twenty minutes standing there.*

**One of those three reaches a dial, and not exactly.** There is no servings control at all. The
*long day* is the closest the clock gets, and the clock is a separate dial the reader must think
to set. And there is no twenty-minute stop: the standing dial stops at 5, 15 and 30.

Run at `standing = 15`, the tightest stop that honours *under twenty*:

| | pass | fail | we can't say |
| --- | --: | --: | --: |
| `standing ≤ 15` | **227** | 42 | 416 |
| `standing ≤ 30` | 260 | 9 | 416 |
| `standing ≤ 15` and `by ≤ 60` | 148 | 292 | 245 |

**The two nearest reachable settings are 33 recipes apart.** A reader who means twenty minutes
must pick a list that is either too tight or too loose, and nothing on the page tells them which.

### Every one of the 227, read

The full verdict list is in `docs/active/work/T-010-03/progress.md`, one line per slug. The
standard was fixed before the reading and is in that ticket's `design.md`; the counts:

| verdict | | share |
| --- | --: | --: |
| right for the evening | 72 | 32% |
| borderline | 12 | 5% |
| **wrong** | **143** | **63%** |

Wrong, by reason:

| reason | |
| --- | --: |
| not dinner tonight — a stock, a loaf, a side, a course or a drink | 75 |
| not dinner — a component another recipe eats | 37 |
| the standing figure is a floor, not a figure | 12 |
| started yesterday — over four hours on the clock | 10 |
| a quart of oil to heat, a dredge nobody timed, and batches | 9 |

**The judgement is open to disagreement and is printed so it can be disagreed with.** The first
two rows are 112 of the 143 and they rest on one call: that a person asking *what can I cook
tonight* is not answered by `garam-masala`, `chicken-broth`, `pizza-dough` or `baguette`. Somebody
who thinks a loaf is a legitimate result gets a very different headline from the same list.

The rest of this page is what the reading found.

---

## What it could not stock

### Whether you have the equipment

`beef-rendang` and `french-vanilla-ice-cream` are not fifteen-minute recipes in a kitchen without
a wok and an ice-cream machine, and `maamoul` is not one without a maamoul mould.

**This is not a gap in the annotation. It is a gap in what nine keys were chosen.**
`src/generated/recipes.json` carries a `cookware` line for **588 of 685 recipes** — `food
processor` on 11, `blender` on 13, `spice grinder` on 10, `mortar` on 22, `slow cooker` on 20,
`Instant Pot` on 24, `smoker` on 9, `baking steel` on 6, and one each of `mandoline`,
`pasta roller`, `ice cream maker` and `maamoul mould`. `src/pages/search.json.ts` ships nine keys
and none of them is `cookware`.

Eight of the twelve recipes this audit called borderline were called borderline for exactly this
reason, and a reader cannot see any of it.

### Whether it started yesterday

**36 of the 227 passing recipes run longer than four hours on the clock**, and the clock is right
about every one of them. `lime-pickle` is fourteen days. `pizza-dough`, `ramen-noodles` and
`falafel` are over twenty-five hours. `baguette` is fifteen. All four pass *under fifteen minutes
standing there*, correctly, because the standing figure is genuinely small — and a person deciding
at six o'clock cannot use any of them tonight.

The `by` dial excludes them if it is set. It is a second control the reader has to think to reach
for, and the failure the story describes is a reader who has stopped thinking.

**And the clock is not always right, in the one direction that matters here.** Seven recipes write
a `~preheat` timer — 215 minutes of it — and **not one of those minutes reaches
`elapsedMinutes`**, because the preheat step never becomes an operation in the schedule:

| | reads elapsed | actual preheat |
| --- | --: | --: |
| `margherita` | **7 min** | 45 min |
| `white-pizza` | **7 min** | 45 min |
| `sicilian-pizza` | 35 min | 30 min |
| `grandma-pie` | 48 min | 45 min |
| `garlic-knots` | 44 min | 20 min |
| `baked-ziti` | 42 min | 15 min |
| `chicken-parmigiana` | 38 min | 15 min |

A margherita reads as a seven-minute dish. It is a baking steel at 550°F for three-quarters of an
hour, on top of a dough that is a separate recipe running 26 hours. A reader with *on the table by
30 min* set is shown it first.

### Whether the shopping is done

The most common reason a recipe is wrong for tonight, and nothing in the data knows. The site has
a shopping list and no idea what is in the reader's cupboard.

Unchanged by this pass and recorded because it is the largest of these and the least tractable:
closing it means asking the reader to keep an inventory, which is a different site.

### How tired the reader actually is

Twenty minutes of chopping is not twenty minutes of whisking, and neither is twenty minutes of
standing at a roux. `handsOnMinutes` counts a minute the same whichever it is.

The collection *does* carry the distinction, in prose, and the filter cannot reach it either:
`slack` is on **416 of 685** files and says what happens if you get it wrong — `gumbo`'s reads
*"the roux is stirred without stopping, and any way of hurrying it ends in scorched flour and a pot
to start again"*. That is the sentence a tired person most needs and there is no way to ask for it.
T-010-02 argued against making it a dial and the argument holds: a dial could only gate on the
level, which strips the reason, and *"'forgiving' alone is a vibe"*.

So this is not a missing dial. It is a missing sentence on the card.

### Whether it is dinner

**Found by running it, and it is the single largest reason a result is wrong.** 112 of the 143
wrong verdicts are a component, a stock, a loaf, a side or a drink.

Ask for fifteen minutes of standing and the filter offers `garam-masala`, `shichimi-togarashi`,
`thai-green-curry-paste`, `chintan-broth`, `dashi`, `whipped-cream`, `piloncillo-syrup`,
`flour-tortillas` and `milkshake`. Every one is a true answer to the question asked and none is an
answer to the question meant.

The collection knows: `category` says `Spice Blends & Marinades`, `Sauces & Gravies`, `Dressings &
Dips`, `Toppings & Pickles`, `Pastry & Doughs` on 37 of them. The other 75 are filed under
`Soups`, `Breads`, `Vegetables & Sides` and `Drinks` alongside real dinners, so no category test
finds them — `dashi` and `wonton-soup` are both `Soups`.

### How many it feeds

The story asks for **two**, and `metadata.servings` is on **all 685 files**, and it is not in the
index.

Of the 227 recipes the filter offers for an evening for two: **26 serve exactly two.** 79 serve
four, 34 serve eight, 19 serve twelve, 4 serve twenty-four. `berbere` serves twenty. A reader
cooking for two is being handed a spice blend that makes a year of it and a loaf that makes twelve
portions, with no way to say so.

### Whether the standing figure is a figure or a floor

**This is the finding this audit exists for.** The confidence state was built to stop an
unannotated recipe sailing through, and there is a class it does not catch.

`handsOnEvidence()` returns `unknown` when the hands-on figure is zero with untimed steps around
it (the `blondies` trap), and when any assumed minute is inside the figure. Both work — checked on
real files, not fixtures: **141 recipes carry assumed minutes, 1,273 of them in total, and not one
of those recipes is answerable on the standing dial.** Nothing passes on an assumed minute.

What it does not test is an **untimed operation sitting beside a timed one.** One recognised
hands-on timer anywhere in the recipe puts the figure above zero, the trap rule stops applying,
and the recipe reports `inferred` — which the dial treats as answerable, and thresholds as though
the figure were the figure.

**Only 35 of the 227 passing recipes have every operation timed.** The other 192 report a floor.
Most of the untimed operations are a stir and cost nothing. These twelve are minutes of shaping,
read one file at a time:

| slug | reads | the operation nobody timed |
| --- | --: | --- |
| `flour-tortillas` | **0.75 min** | *roll the dough thin* — twelve of them, by hand |
| `chapati` | **1 min** | *roll into 6-in rounds* — eight of them |
| `crab-rangoon` | **3 min** | *fill 24 wonton wrappers, wetting all four edges, pressing the corners into a purse* |
| `paratha` | 2 min | *roll thin, brush with ghee, pleat and coil* |
| `wu-gok` | 9 min | *divide into 12, flatten in an oiled palm, close the filling in, roll into an oval* |
| `ham-sui-gok` | 11 min | *shape into 16 balls, flatten each, work it into a pointed football* |
| `cha-gio` | 11 min | *soften 20 rice papers one at a time, and roll each tight* |
| `egg-rolls` | 12 min | *roll the filling up in 8 wrappers, sealing the last corner* |
| `sesame-balls` | 12 min | *seal the paste inside 12 balls, roll them through the sesame* |
| `sambousek` | 12 min | *rub the butter in by fingertips*, then *roll thin, cut rounds, fill, crimp the rim* |
| `fatayer` | 8 min | *roll into rounds, mound, fold three sides, pinch each seam* |
| `seekh-kabab` | 15 min | *press onto flat skewers with a wet hand, into a sleeve, then rake it lengthways* |

Every one passes *under fifteen minutes standing there*, and `crab-rangoon` passes at three.
Every one reports `evidence: "inferred"`, which is the site saying *we read it off the step* about
a step it did not read because the step said nothing.

Five more are the same shape and are in the verdict list under the same reason: `kibbeh`,
`lahm-bi-ajeen`, `manakish`, `scallion-pancakes` and `xiu-mai`. Five of the twelve above —
`crab-rangoon`, `flour-tortillas`, `chapati`, `paratha`, `sesame-balls` — are counted in the
verdict breakdown under *not dinner* instead, because a verdict takes the first reason that
applies and they were already out on that one. The floor is why they would have been wrong
anyway.

**Two fixes exist and neither is this ticket's.** Annotate the twelve shaping steps — one `~` each,
twelve one-line edits. Or make `handsOnEvidence()` demote a recipe whose untimed operation names
hands work, which is a change to `src/lib/schedule.ts` and wants its own tests. The second is the
general fix; the first is the honest one, because the number is missing rather than
mis-derived.

### Whether twenty minutes is a setting

It is not. The stops are 5, 15 and 30, and the story's own scenario asks for 20.

Recorded because it is the smallest thing on this page and the easiest to dismiss: a dial with
three stops is a dial with three answers, and *the number the reader had in mind* is not usually
one of them.

---

## What was found and not fixed

### Twenty timer names the vocabulary does not know

`src/lib/time.ts` holds two sets of words — 53 that mean a wait, 24 that mean your hands — and a
third of three that mean the wait only when an author *names* a timer with them. Its header
records that every word in that third set *"was caught lying"*, one at a time. **The collection
writes 70 distinct timer names. Twenty are in neither of the first two sets.**

A name in neither set is not a claim about anything, so `readTimers()` falls through to reading
the step's words, and when those say nothing the answer is `default` — which is
`confidence: unknown`, which puts the recipe on the *we can't say* shelf. **Naming a timer with a
word the list does not know is currently worse than leaving it unnamed**, which is the exact
failure the module's header already describes for `~blind bake`.

The twenty, by the minutes they carry:

| name | uses | minutes | reads as | should be |
| --- | --: | --: | --- | --- |
| `airfry` | 21 | 296 | unattended, **by luck** | `UNATTENDED` |
| `reduce` | 17 | 231 | hands-on | `UNATTENDED` |
| `preheat` | 7 | 215 | *nothing at all* | `UNATTENDED`, once the step reaches the schedule |
| `render` | 12 | 126 | hands-on | `HANDS_ON` |
| `thicken` | 9 | 111 | hands-on | `UNATTENDED` |
| `sweat` | 14 | 103 | hands-on | `HANDS_ON` |
| `char` | 3 | 28 | hands-on | `HANDS_ON` |
| `firm` | 1 | 20 | unattended | `UNATTENDED` |
| `warm` `blanch` `cook` `rub` `rinse` `glaze` `cream` `blast` `heat` `caramel` `bloom` `draw` | 28 | ~110 | mixed | mostly `HANDS_ON`; `draw` and `heat` are waits |

**`airfry` is right by accident, which is the most fragile row in the table.** All 21 air-fryer
steps open with the verb *"Roast"*, which is in `UNATTENDED`, so the reading comes from the
sentence rather than from the name. An author who wrote *"Crisp the tofu in the air fryer
~air fry{17%min}"* would get seventeen minutes of standing at a closed box.

#### `reduce` and `thicken` — measured

A lid-off reduction on Sauté, or a slaked starch on High with the lid off, is a pot bubbling by
itself. Measured on a patched copy of `time.ts` run over the same 685 records:

- **31 recipes change figures.** `beef-rendang` 60 → 0 standing; `chile-verde-slow-cooker` 42 → 22;
  `hungarian-goulash-slow-cooker` 45 → 25; `pot-roast-slow-cooker` 32 → 12.
- **16 recipes leave the *we can't say* shelf**, taking the standing dial from 269 to 285 of 685.
- **18 more recipes pass `standing ≤ 15`**, taking 227 to 245 — sixteen of them slow-cooker and
  Instant Pot braises, which is the food a long day is actually for.
- **Zero recipes newly fail.** Nothing that was answerable becomes less so.

**The counter-evidence, which is why this is a proposal and not an edit.** Two of the seventeen
`~reduce` timers are not a walk-away: `nikujaga` reads *"lift the drop lid off and ~reduce{8%min},
shaking the pot rather than stirring it"*, and `red-braised-pork-belly` *"~reduce{10%min}, spooning
the liquid over the fish every minute or so"*. Both would be over-corrected from about eight
minutes of standing to none. That is fifteen right against two wrong, and it is the judgement the
next ticket has to make rather than one this page can make for it.

#### The eleven that cost nothing and buy coverage

`render`, `sweat`, `char`, `blanch`, `warm`, `glaze`, `rub`, `cream`, `bloom`, `caramel`, `cook`
already read hands-on — by falling through to `default`. Adding them to `HANDS_ON` moves
**not one minute**. It moves `source` from `default` to `name`, which is `unknown` → `stated`, and
takes recipes off the *we can't say* shelf for free. This is the cheapest coverage the standing
dial can buy anywhere.

#### `churn` should probably leave `HANDS_ON`

It is **never written as a timer name** anywhere in the collection. Its only effect is loose in a
sentence, and its only catch is `french-vanilla-ice-cream` — *"Churn the cold custard in an
#ice cream maker{} for ~{25%min}"* — where it reports twenty-five minutes of standing at a machine
built to be left. That is the same shape as `dry`, `press` and `boil` and belongs in the same
argument.

Eight of `HANDS_ON`'s 24 words and nineteen of `UNATTENDED`'s 53 are likewise never written as a
name — `mix`, `roll`, `shape`, `deepfry`, `temper`, `flip`, `baste` and `churn` on one side;
`infuse`, `overnight`, `blindbake`, `autolyse`, `retard`, `thaw` and thirteen more on the other.
They act only in a sentence, which is worth knowing before anyone weighs a word by how many files
it appears in.

### Two recipes where an interval is read as a duration

Not a vocabulary problem. Two files write *"every N minutes"* and the timer takes the interval:

- `sourdough-boule` — *"work in the salt, fold every 45 min for 4 hours"* → **45 minutes of
  standing**, from a fold that takes thirty seconds. It is the 6th-longest unbroken stretch in the
  collection.
- `ciabatta` — *"fold in the bowl every 30 min for 2 hours"* → **30 minutes of standing.**

One timer split each, in each file. Both are the strongest members of *fails and should not*: they
fail `standing ≤ 15` on minutes nobody spends.

### The longest unbroken stretch is right, and says almost nothing

[one-pot.md](one-pot.md) names the reference case — a dark roux is *"flour and fat taken to milk
chocolate over 30 to 45 minutes of continuous stirring… hands-on time from end to end"*.

**`gumbo` ranks 4th of 685 at 49 unbroken minutes**, from `~stir{35%min}` plus a `~brown{8%min}`
and a `~saute{6%min}` with no break between them, `evidence: stated`, **nothing assumed**. The
number measures what it says.

But the three above it are worth the paragraph:

| | longest | of which assumed | evidence |
| --- | --: | --: | --- |
| `beef-rendang` | 60 | **60 (100%)** | unknown |
| `mujaddara` | 52 | 0 | inferred |
| `french-onion-soup` | 50 | **50 (94%)** | unknown |
| **`gumbo`** | **49** | **0** | **stated** |

Two of the three are figures nobody claimed. **Read with the evidence column beside it, gumbo is
first**, and `beef-rendang`'s hour at the pan is the site's own guess — the same hour that
disappears entirely if `reduce` joins `UNATTENDED`, since the step is `~{60%min}` on *"reduce 1 hr
until dark and dry"*.

**In the other direction the number rescues three recipes.** `longestHandsOnMinutes` equals
`handsOnMinutes` on **625 of 685 (91.2%)**. Only three have a total of 30 minutes or more with a
gap of 15 or more, and all three really are broken up — a sear, then hours away, then a reduction:

| | hands-on | longest | elapsed |
| --- | --: | --: | --: |
| `chile-verde-slow-cooker` | 42 | 22 | 512 |
| `hungarian-goulash-slow-cooker` | 45 | 25 | 525 |
| `beef-bourguignon-instant-pot` | 45 | 30 | 100 |

**All three are `evidence: unknown`, so the standing dial cannot answer for any of them, and the
card that would print `longest go 22 min` is never drawn.** The qualifier can say something about
35 recipes; 19 of those 35 are on the *we can't say* shelf for the same reason; of the 16 that
remain, five pass at `standing ≤ 15`. The fourth number is correct, it is cheap, and **it is
printed on about five cards.**

It is not failing. It is waiting for the annotation that would let it speak — and `reduce` and
`thicken` alone would move all three of those recipes onto the shelf where it draws.

### The air-fryer shelf cannot be recommended at all

**All 21 air-fryer recipes read `evidence: unknown` and can never pass the standing dial.** Every
one is `handsOnMinutes: 0` with two to four untimed operations, which is the `blondies` trap rule
firing exactly as designed.

**The trap rule is right, and that is the point.** Read one file at a time, the untimed operations
are of two kinds. `air-fryer-chips` shakes the basket twice and tosses the finished chips with
salt and vinegar — seconds, untimed because nobody would time seconds. And it opens
*"cut @russet potatoes{1 1/4%lb} in 3/8-in batons, rinse the starch off, dry them hard in a towel
and toss with oil"*, which is five minutes of a cook's hands and carries no timer at all.

So the air fryer is not a false *cannot say*. **It is the floor case again**, on the shelf where
it costs the most: the box genuinely needs nobody, the prep genuinely does, and the file says
neither. Reading `handsOnMinutes: 0` as *no standing about* would be exactly the lie the trap rule
exists to refuse.

**The cost is real all the same**, and it lands on the twenty-one recipes best suited to the
evening the whole filter was built for. Closing it is one timer on each prep step and a `~toss` on
each shake — twenty-one files, and the numbers that come out are small and true.

---

## What would close each of these, ranked

Ranked by how much of the shelf each one unlocks, not by how much anyone wants to do it.

1. **Time the 21 air-fryer prep steps.** One timer on each cut-and-toss and a `~toss` on each
   shake of the basket. Twenty-one recipes move from *we can't say* to a small, true standing
   figure — and they are the exact food this filter exists to find. Cheapest of the five, and it
   is annotation rather than code.
2. **Add `reduce` and `thicken` to `UNATTENDED`, and the eleven no-cost words to `HANDS_ON`.**
   Measured: 16 recipes leave the unanswered shelf on the first two alone, 18 more pass, none newly
   fails. Its own ticket, because `time.ts` is argued line by line — and it should land with a test
   asserting that **every timer name written in the collection is in one of the two sets**, which
   would have caught all twenty at once and will catch the twenty-first.
3. **Put `cookware` and `metadata.servings` in `search.json`.** Both already exist on 588 and 685
   files. Neither has to become a dial to be printed on a card, and *serves 12* next to a loaf
   answers the reader's question without a control.
4. **Give `handsOnEvidence()` the floor case**, or annotate the twelve shaping steps. Twelve
   one-line edits versus one rule change with tests; the ticket that takes it should say which and
   why.
5. **Make the preheat step reach the schedule.** Seven recipes, 215 minutes, and a margherita that
   reads as seven minutes on a page whose whole argument is that the clock tells the truth.

Not on this list, deliberately: **a fourth dial**, for equipment, servings or lead time. S-010's
argument against a composite score is also an argument against a control panel, and the four
things above are all cheaper and all fix the data rather than the interface.

---

## The sink dial after T-016-02 — measured on 8 August 2026

Everything above was measured on 7 August 2026 and is left exactly as it was. This section is a
second measurement, taken after T-016-02 annotated the Bakery, Panadería and Cha Chaan Teng
shelves, and it is dated separately so no figure here can be mistaken for one of that survey's.

**`washing-up` went from 177 recipes to 331 — 25.8% of the collection to 48.3%.** The coverage
table at the top of this page still reads 177, and that is correct for the date it carries.

**A correction to the table S-016 and T-016-02 both print.** Two of its four rows are sums of
overlapping shelves rather than counts of distinct recipes. Bakery · Panadería · Cha Chaan Teng is
**154 distinct recipes, not 164** — ten sit on two of the three at once. The seven-shelf tail
(Deli · Dim Sum · Phở & Bánh Mì · Ramen · Pizzeria · Diner · Smokehouse) is **245 distinct**, and
the sum of its shelves is 267 rather than the 287 printed. The appliance row is the only one with
no overlap, and its 139/139 reproduces exactly. The `0 — 0%` on the bakery row was exact: not one
of the 154 carried a line.

### Coverage, before and after, all 22 counters

| counter | recipes | before | after |
| --- | --: | --: | --: |
| Bakery | 107 | 0 — 0% | **107 — 100%** |
| The Bowl Shop | 103 | 20 — 19% | 24 — 23% |
| Diner | 77 | 11 — 14% | 21 — 27% |
| One Pot | 73 | 73 — 100% | 73 — 100% |
| Deli | 62 | 6 — 10% | 22 — 35% |
| Meat and Three | 53 | 19 — 36% | 22 — 42% |
| Curry House | 47 | 12 — 26% | 12 — 26% |
| Shawarma Counter | 44 | 8 — 18% | 12 — 27% |
| Japanese Home Cooking | 38 | 3 — 8% | 3 — 8% |
| Taquería | 34 | 8 — 24% | 13 — 38% |
| Pizzeria | 32 | 4 — 13% | 5 — 16% |
| Panadería | 30 | 0 — 0% | **30 — 100%** |
| Dim Sum Counter | 30 | 3 — 10% | 11 — 37% |
| Cha Chaan Teng | 27 | 0 — 0% | **27 — 100%** |
| Ramen Shop | 27 | 3 — 11% | 3 — 11% |
| Instant Pot | 25 | 25 — 100% | 25 — 100% |
| Smokehouse | 21 | 3 — 14% | 3 — 14% |
| The Air Fryer & the Pot | 21 | 21 — 100% | 21 — 100% |
| Thai Kitchen | 21 | 4 — 19% | 4 — 19% |
| Takeout Counter | 20 | 6 — 30% | 7 — 35% |
| The Slow Cooker | 20 | 20 — 100% | 20 — 100% |
| Phở & Bánh Mì | 18 | 2 — 11% | 3 — 17% |

Seven shelves are now complete. Nine others moved without being touched, because a recipe sits on
more than one counter — the Deli gains 16 breads and cakes, the Diner 10, Dim Sum 8.

### The new distribution

| things to wash | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
| --- | --: | --: | --: | --: | --: | --: | --: |
| before (177) | 1 | 55 | 62 | 36 | 15 | 6 | 2 |
| the 154 added | 1 | 24 | 47 | 50 | 28 | 4 | 0 |
| **after (331)** | **2** | **79** | **109** | **86** | **43** | **10** | **2** |

Mean 2.13 → **2.38**; median 2 either way. The bakery shelves run slightly heavier than the
appliance shelves (mean 2.60) for a reason a cook would recognise: a cake is a bowl, a second bowl
and a tin, where a braise is a pot.

`nothing` is now written twice rather than once — `memphis-dry-rub` and `thick-toast`, a slice
under the grill with butter and condensed milk on it.

### What the stops should become — and this page is not changing them

`dials.ts:107-113` sets the stops at **1, 3 and 5**, chosen against the 177. Against the 331:

| stop | passes | share of the 331 that answer |
| --: | --: | --: |
| ≤ 1 | 81 | 24% |
| ≤ 2 | 190 | 57% |
| ≤ 3 | 276 | 83% |
| ≤ 4 | 319 | 96% |
| ≤ 5 | **329** | **99%** |

**The top stop has stopped being a filter.** Set the sink dial to *up to five things to wash* and
it excludes two recipes out of 331. The middle stop, at 3, now passes 83% — so two of the three
stops give a reader nearly the same answer, and the third is the only one doing work.

**The recommendation is 1 · 2 · 3.** That reads 24% · 57% · 83%: three genuinely different
answers, one dish's worth of washing up apart from each other, and the top stop still excludes the
45 recipes that are four things or more. It is also the shape the vocabulary already has —
*One thing · Two things · Three things* are the words `washingUpWord()` prints.

**T-016-02 deliberately did not make this change**, and the reason is worth keeping: the stops
cannot be chosen honestly until the data exists, and it still only half exists. **354 recipes are
still silent, and they are not a random 354** — seven shelves are complete and the other fifteen
are between 8% and 42%. A stop picked today is picked against the shelves that answered, which is
the exact mistake this section is recording. The next pass to annotate a whole shelf should
re-measure this table before anyone edits `dials.ts`.

### The reversal: the sink is no longer the field this site can say least about

**Measured on 9 August 2026, against the same 685 recipes.** All three figures below are counts of
recipes the dial *cannot* answer for, taken from `canAnswer()` itself rather than from the
annotation totals above, so they are the numbers the filter actually behaves on.

| dial | what it measures | cannot say, before T-016-02 | cannot say, now |
| --- | --- | --: | --: |
| Time you're standing there | `handsOnMinutes` | 416 — 60.7% | **416 — 60.7%** |
| Things to wash | `washingUpCount` | 508 — 74.2% | **354 — 51.7%** |
| On the table by | `elapsedMinutes` | 24 — 3.5% | 24 — 3.5% |

**The order has swapped at the top.** For eleven months the sink was the field the site could say
least about, and every page in this directory that ranks the gaps says so. It is now second.
**The standing dial is the collection's weakest field, at 416 unanswered of 685** — and it did not
get worse; the sink got better, by 154 recipes, and passed it.

The standing figure's 416 is also the harder 416. `washing-up` is absent where nobody has read the
recipe yet, and the fix is reading. `handsOnEvidence()` returns `unknown` where the *timers* do not
support a figure, so a third of that shelf is not waiting on a reader at all — it is waiting on
vocabulary and on prep steps that were never timed. The two are not the same kind of silence and
should not be planned as if they were.

**`dials.test.ts` asserted this order and the assertion was correct until today.** Its comment said
that a reversal meant the filter was answering a different collection and that the design deserved
re-reading rather than a green run. That is what this section is. The assertion has been moved to
the order above, and its comment now names the next reversal to watch for: the standing dial being
annotated back under the sink, which the two fixes below would begin.

**Does this move the ranked list?** No — and it is worth saying why, because the ranking was made
when the sink looked worse and it survives being re-read.

- **#1 (time the 21 air-fryer prep steps) and #2 (`reduce`/`thicken` and the eleven no-cost
  words) are both standing-dial work**, and they were already #1 and #2. The reversal does not
  promote them; it removes the last argument for demoting them. Anyone who read the old order and
  concluded that the sink should be served first now has the opposite reading in front of them.
- **Together they are measured at 37 recipes** — 21 from the air fryer, 16 from the first two
  timer words — which would take the standing dial from 416 unanswered to roughly 379 and leave it
  still the weakest of the three by a clear margin. **One more sink pass on the scale of T-016-02
  would not restore the old order either.** The two fields are not in a race; they are both a long
  way behind the clock, and the ranking's actual criterion — how much shelf each fix unlocks per
  unit of work — is untouched by which of the two is momentarily larger.
- **Neither fix is performed here.** T-016-02 annotates recipes and records measurements; it does
  not touch `time.ts`, `dials.ts`, or the air-fryer timers.

The one thing that does change is what the top of this page should say next time it is rewritten.
*Only the clock speaks for nearly everything* is still true. *The sink is the worst of the three*
is not, and the coverage table dated 7 August should not be edited to hide that — it should be
re-measured, in whole, by the pass that next has cause to.
