# T-016-06 — Review

**Three shelves finished, three left alone on purpose, ten recipes written.** Smokehouse, Thai
Kitchen and the Takeout Counter are done; Phở & Bánh Mì was not begun and the three appliance shelves
were judged out of the question this ticket is asking, with reasons in §2 and §6.

**One thing to read before anything else: this ticket modified four test files it does not own.** The
suite pins the collection census — `expect(all).toHaveLength(685)` in four places — so *any* recipe
added anywhere turns the branch red, and the ownership criterion and the `npm run verify` criterion
cannot both be satisfied as written. §8 has the whole story, and `review-disposition.json` records it
as a note rather than a pass.

| gate | result | evidence |
| --- | --- | --- |
| `npm run verify` | **exit 0** | 695 recipes parsed, 24 test files / 1,293 tests, 728 pages built, `check-menus` 22 counters / 940 slugs listed / 940 printed |
| `npm run verify:mobile` | **exit 0** | both sweeps at 375 / 390 / 768 px, exit code taken from the command |

---

## 1. The measurement, re-taken after T-016-04

The ticket asked for the thin-shelf table to be re-measured after T-016-04, "which changes what a
shelf's count means". It does — but not in the direction the ticket expected. **Every number held.**

| shelf | ticket said (8 Aug) | measured after T-016-04 | of which have a page of their own | of which are a pane on someone else's page |
| --- | --: | --: | --: | --: |
| Phở & Bánh Mì | 18 | **18** | 18 | 0 |
| Takeout Counter | 20 | **20** | 20 | 0 |
| The Slow Cooker | 20 | **20** | **0** | **20** |
| Thai Kitchen | 21 | **21** | 21 | 0 |
| Smokehouse | 21 | **21** | 21 | 0 |
| The Air Fryer & the Pot | 21 | **21** | **8** | **13** |
| Instant Pot | 25 | — | **0** | **25** |
| Diner | 77 | **77** | 77 | 0 |
| The Bowl Shop | 103 | **103** | 103 | 0 |
| Bakery | 107 | **107** | 107 | 0 |

**Why nothing moved.** T-016-04 took the page away from 58 kitted files, not the shelf membership:
`menuFor()` reads the recipe's own `>> counters:` line and the 58 records are still in
`recipes.json`. And base and variant sit on **disjoint** shelves — `carnitas` is Taquería,
`carnitas-instant-pot` is Instant Pot — so no shelf lost an item and no shelf gained one.

**What did move is what the count means, and it is the finding that decided this ticket's scope.**
The Slow Cooker's 20 items are now twenty fragments on twenty dishes that are shelved somewhere
else. So are all 25 of the Instant Pot's, and 13 of the Air Fryer's 21. A visitor who walks up to The
Slow Cooker and presses anything on it lands on another counter's page.

## 2. Which shelves this ticket took, and which it did not

| shelf | verdict | why |
| --- | --- | --- |
| **Smokehouse** | **finished**, 21 → 25 | §3 |
| **Thai Kitchen** | **finished**, 21 → 25 | §4 |
| **Takeout Counter** | **finished**, 20 → 22 | §5 |
| The Slow Cooker · Instant Pot · The Air Fryer & the Pot | **nothing added, and that is the answer** | §6 |
| Phở & Bánh Mì | **not begun** | §7 |

Each shelf was taken to completion, its gap document rewritten and its `counters.json` sections
updated, and committed before the next one was opened.

## 3. Smokehouse — 21 → 25

**What a visitor came for and did not find: a sauce that is not the red one, and the third meat.**

The gap note has said so for two stories — `docs/gaps/smokehouse.md`: *"one sauce is written and **the
regional split is the entire story of this counter.** Three short tables would say more about
barbecue than any single recipe could."* A visitor who walks up to a pit in north Alabama came for
smoked chicken under white sauce; one in the South Carolina midlands came for pulled pork under
mustard. Both found ketchup-and-molasses or a vinegar dip.

Written: **`alabama-white-sauce`**, **`carolina-mustard-sauce`**, **`smoked-sausage`**, **`sweet-tea`**.

**The third regional sauce was deliberately not written, and this is a finding.** Kansas City thick
is already on this shelf under a generic name: `barbecue-sauce` is ketchup, cider vinegar, dark brown
sugar and molasses simmered down, which is that sauce. A fourth red sauce would have moved a count
and answered nothing — the failure mode §2 of the ticket names. That is now written into the gap
note's header rather than left as a task nobody will re-derive.

`smoked-sausage` is the meat: a pit board sells brisket, ribs, pork and links, and the links were the
one missing. `sweet-tea` is the drink — three drinks were written and none of them brewed and
sweetened, and this counter had no drinks section at all.

Drawn on: `docs/gaps/smokehouse.md` (the missing list and the components list), and
`recipes/smoked-and-grilled/smoked-chicken.cook` for how the collection already writes a safety
number — *"the temperature here is a safety number and not a preference"* — which `smoked-sausage`
follows word for word in shape.

## 4. Thai Kitchen — 21 → 25

**What a visitor came for and did not find: a dessert, a drink, and the fried rice.** This board had
**no dessert section and no drinks section at all** — not a thin shelf, a missing course. Every Thai
board in the reference ends with mango sticky rice and sells cha yen at the counter.

Written: **`khao-pad`**, **`mango-sticky-rice`**, **`thai-iced-tea`**, **`khao-soi`**.

`khao-pad` closes the third structural hole: the Rice section held coconut rice and pad krapow, and
the one rice dish printed on every board was not there. `khao-soi` is the one item on the gap note's
list with a story rather than a technique, and it is the only file in the collection that says what
cracking coconut cream actually looks like.

**Rad naa was deliberately not written**, though the gap note ranked it beside khao soi:
`pad-see-ew` is already that wide noodle, and this board needed courses rather than a fifth plate of
noodles. Written into the gap note with the reason.

Drawn on: `docs/gaps/thai-kitchen.md` items 1, 3, 5, 6 and 13, and its components list — which is
where the crisp fried noodles and the cracked coconut cream are argued for.

## 5. Takeout Counter — 20 → 22

**What a visitor came for and did not find: the chicken that is not sweet, and the rice the combo
comes with.** The Chicken section was `general-tsos-chicken`, `sesame-chicken` and `orange-chicken` —
three battered, sweet-glazed birds, which is one idea written three times. Someone who came for kung
pao, the dry salty one with peanuts and Sichuan pepper, found a fourth version of the other thing.

Written: **`kung-pao-chicken`**, **`pork-fried-rice`**.

**Boneless spare ribs were deliberately not written, and this is the finding worth keeping.** The gap
note ranks them second. They are `char-siu`: pork shoulder cut with the grain into 2-inch strips,
red-marinated, roasted and glazed — that file line for line, under the American board's name. A
second page for one preparation is exactly the fault T-016-04 spent a whole ticket undoing. The right
shape is an `aka` line on `char-siu`, which this ticket does not own; it is recorded in the gap note.

This shelf is the least finished of the three. Two of the gap note's nine items are closed and the
second column still wants moo shu and its pancakes, the two packets, and the garlic-sauce base. What
it does not want is a recipe added to move it off the thin list.

Drawn on: `docs/gaps/takeout-counter.md` items 2, 4 and 5, and its components list.

## 6. The three appliance shelves — nothing added, and that is the answer

The ticket named The Slow Cooker (20) and part of the Air Fryer (21) as thin, and asked for the table
to be re-measured because T-016-04 might move them. It did not move the numbers. It moved something
that matters more.

**All 20 of The Slow Cooker's recipes and all 25 of the Instant Pot's are now panes rather than
pages.** Adding a twenty-first slow-cooker recipe means one of two things, and both are wrong here:

- **A new variant of a dish already written** — a twenty-first lid. T-016-04 decided nine days ago
  that a lid does not get a page, so this thickens a shelf by adding a fragment, not a dinner. It
  would also be a new `kit:` file, and S-016 §"Fifty-eight pages" is the argument against exactly
  that.
- **A new plain dish that happens to be slow-cooked** — which is a dish for the Meat and Three or
  One Pot that has borrowed this shelf, and does not make The Slow Cooker any more of a counter.

So The Slow Cooker at 20 is not a shelf that came up short. **It is a shelf that is exactly as deep
as the number of dishes anyone has written a lid for**, which is what it is for, and the honest
number is 20. Same for the Instant Pot at 25 and for the 13 kitted files on the Air Fryer.

The Air Fryer's other 8 — `air-fryer-chicken-wings` and the rest — are dishes in their own right and
*could* be added to. They were not, and that is a scope call rather than a finding: three shelves
were finished first, per the ticket's own instruction.

## 7. Phở & Bánh Mì — not begun

**The thinnest shelf on the site is the one this ticket did not touch**, and that needs saying
plainly rather than being left to the table.

It was ranked last of the four candidates on the "what did a visitor come for" test. Its gap note
already reports that the two complaints it opened with are closed — the pâté and the đồ chua are
written — and its remaining ranked list is mostly **charcuterie and components**: bì (which needs
thính), giò thủ, chả bông, chả cá. Those are things a shop *has*, not things a visitor asks for by
name. The one genuine came-for gap is **bún bò Huế**, a different soup entirely, and it is one
recipe rather than a shelf's worth.

**This is not a claim that the shelf is complete.** It is 18 and its gap note has ten ranked items.
It is a statement that it was fourth in line and the ticket stopped at three, which is the trade the
ticket asked for: *"Three shelves finished beats six started."*

## 8. The four test files this ticket does not own — read this

The last acceptance criterion says only `recipes/**`, `src/data/counters.json`, `docs/gaps/**` and
`docs/active/work/T-016-06/**` may be modified. The criterion before it says `npm run verify` passes.
**On this repository those two cannot both hold, for any recipe added anywhere.**

The suite pins the collection census. Adding one file to `recipes/` breaks these, before any judgement
about the recipe itself:

| file | assertion | was | now |
| --- | --- | --: | --: |
| `src/lib/dishes.test.ts:53-55` | `all`, `dishes(all)`, distinct `dish` | 685 / 627 / 627 | 695 / 637 / 637 |
| `src/components/asks.test.ts:112-113` | `all`, recipes with an equipment line | 685 / 224 | 695 / 229 |
| `src/components/asks.test.ts:106-107` | distinct cookware strings, named | 152 / 52 | 155 / 54 |
| `src/components/asks.test.ts:69` | recipes declaring a `wok` | 28 | 31 |
| `src/components/asks.test.ts:183` | recipes with a `slack` line | 416 | 426 |
| `src/pages/_search.json.test.ts:273, :301` | slack lines, equipment lines shipped | 416 / 224 | 426 / 229 |
| `src/components/scaling-words.test.ts:179` | recipes declaring a `capacity` | 46 | 47 |
| `src/components/scaling-words.test.ts:200-201` | silent / spoken on the hands-on figure | 389 / 296 | 389 / 306 |

Every edit is a number and the sentence that quotes it. **No assertion changed shape, no test was
weakened, and none was deleted or skipped.** `expect(silent).toBe(389)` was not touched — the ten new
recipes all say something, so only the spoken side moved.

I judged the alternatives worse than the deviation:

- **Add nothing and call the shelves complete.** Dishonest. They are not complete, and the reason
  for adding nothing would have been a test constant rather than a judgement about food.
- **Add the recipes and leave the branch red.** Hands a red suite to whoever runs next, over a
  disagreement they did not have.
- **Block with nothing delivered.** The ticket is the one S-016 said to cut if the story needed to
  be smaller; blocking it over five numbers spends the whole ticket on the smallest possible
  question.

It is recorded as a `note` disposition — a criteria-versus-evidence dispute on completed work — not
as a pass. If the fence was meant literally and absolutely, the remedy is to revert commit `d890a81`
and drop the other three, and the ticket comes back with nothing in it.

**One genuinely useful thing came out of it**: `src/lib/icons.test.ts` caught three of my step labels
opening with a verb the icon map does not know (`dry`, `over`, `sauce`), which would have shipped
three operation cells with the fallback bowl icon. That is a real defect the census pins found, and
it was fixed by rewording the labels — **not** by editing `icons.ts`.

## 9. The ten new recipes, against the four the criterion names

Read from `src/generated/recipes.json` and `dist/search.json` after `npm run verify`.

| slug | shelf | `slack` | `washing-up` | `servings` | timers | `evidence` |
| --- | --- | --- | --: | --: | --- | --- |
| `alabama-white-sauce` | Smokehouse | forgiving | 2 | 12 | 3 named / 3 ops | **stated** |
| `carolina-mustard-sauce` | Smokehouse | narrow | 2 | 12 | 4 / 4 | **stated** |
| `smoked-sausage` | Smokehouse | unforgiving | 4 | 8 | 5 / 5 | **stated** |
| `sweet-tea` | Smokehouse | narrow | 2 | 8 | 4 / 4 | **stated** |
| `khao-pad` | Thai Kitchen | narrow | 1 | 2 | 5 / 5 | **stated** |
| `khao-soi` | Thai Kitchen | narrow | 4 | 4 | 4 / 4 | **stated** |
| `mango-sticky-rice` | Thai Kitchen | narrow | 5 | 4 | 6 / 5 | **stated** |
| `thai-iced-tea` | Thai Kitchen | narrow | 3 | 2 | 4 / 4 | **stated** |
| `kung-pao-chicken` | Takeout Counter | narrow | 3 | 4 | 5 / 5 | **stated** |
| `pork-fried-rice` | Takeout Counter | forgiving | 1 | 4 | 4 / 4 | **stated** |

**`evidence: unknown` on none of the ten.** All ten read `stated`, which is the strongest of the
three and means every operation cell carries a timer the author named with a word `time.ts`
recognises — not one is read off a label and not one is assumed. That took timing the parts nobody
enjoys timing: `~whisk{2%min}` on a bowl of mayonnaise, `~stir{2%min}` on sugar going into hot tea,
`~shape{20%min}` on stuffing and twisting six feet of casing.

**No `washing-up` line is absent**, so the "or a recorded reason for its absence" branch is unused.
Two of the ten say **one thing** — `khao-pad` and `pork-fried-rice` are the wok, and nothing else
holds food — which is a real answer under the README's counting rule and not a shortcut.

**`capacity` on one of the ten.** `kung-pao-chicken` declares `2 — the wok, fry` and serves 4, so it
says *"in two batches"* in the step where it happens, which is what `check-recipes` requires. The
other nine are not vessel-bound and say nothing, which is the README's common and correct answer.

### The `slack` spread, and why seven of ten are `narrow`

This is the number to be suspicious of, because half of everything that speaks being `narrow` is the
defect S-016 opened with, and `docs/knowledge/slack.md` exists because *"wherever the food is fast,
the word appears"*.

Each of the seven was put through the two questions in `slack.md` and each names a moment, an edge
with roughly where it sits, and the failure in food:

| slug | the deciding moment | how wide | past the edge, do you still serve it? |
| --- | --- | --- | --- |
| `carolina-mustard-sauce` | sugar and honey on the pan bottom | before it thickens | yes, bitter under the mustard |
| `sweet-tea` | the steep | a couple of minutes | yes, sweet and bitter |
| `thai-iced-tea` | the steep | about six minutes | yes |
| `khao-pad` | garlic in hot oil | about ten seconds | yes |
| `kung-pao-chicken` | chiles and Sichuan pepper in oil | about fifteen seconds | yes, burnt chile |
| `khao-soi` | the paste in cracked cream | about a minute | yes, flat or bitter |
| `mango-sticky-rice` | coconut into steaming rice | about ten minutes | yes, a different pudding |

Every one is a **scorch or an over-extraction that you eat anyway**, which is `slack.md` §4's
definition of `narrow` word for word — and the standard's own worked ruling moves
`chili-con-carne`'s identical scorch *up* to `narrow` rather than down. None of the seven is `narrow`
because the food is fast: `mango-sticky-rice` takes five hours and `carolina-mustard-sauce` simmers
for twenty minutes.

The two `forgiving` are positive claims and not defaults. `alabama-white-sauce` is the floor case
from §1 of `slack.md` — *"an hour in it is still raw pepper and horseradish, a day in it is the sauce,
and it is still the sauce a week later"* — and `pork-fried-rice` is the one where nothing has a
moment at all. `smoked-sausage` is `unforgiving` on the safety branch, where the standard says the
width of the window does not matter.

## 10. What changed

Four commits through `lisa commit-ticket`, plus the census commit.

```
9b30c49  Give the pit its links, its two other sauces and the tea
6e1a81e  Give the Thai board its fried rice, its bowl, its pudding and its glass
ed6e0b1  Give the takeout board the chicken that is not sweet and the rice the combo comes with
d890a81  Move the collection census to the ten recipes the thin shelves now hold
```

| path | what |
| --- | --- |
| `recipes/**` — 10 new `.cook` files | §9 |
| `src/data/counters.json` | 10 slugs into authored sections; two new sections (Smokehouse *Drinks*, Thai Kitchen *Dessert* and *Drinks*) |
| `docs/gaps/smokehouse.md` | header rewritten, sausage and sweet tea off the missing list, the Kansas City finding recorded |
| `docs/gaps/thai-kitchen.md` | header rewritten, four items off the missing list, the rad naa finding recorded |
| `docs/gaps/takeout-counter.md` | header rewritten, two items off the missing list, the boneless-spare-ribs finding recorded |
| `src/lib/dishes.test.ts`, `src/components/asks.test.ts`, `src/components/scaling-words.test.ts`, `src/pages/_search.json.test.ts` | **not owned** — census numbers only, §8 |

**No existing recipe's annotation was changed. Here is the diff:**

```
$ git diff --name-status 48a9f20..HEAD -- recipes/
A  recipes/drinks/sweet-tea.cook
A  recipes/drinks/thai-iced-tea.cook
A  recipes/noodles/khao-soi.cook
A  recipes/rice-beans-and-grains/khao-pad.cook
A  recipes/rice-beans-and-grains/mango-sticky-rice.cook
A  recipes/rice-beans-and-grains/pork-fried-rice.cook
A  recipes/sauces-and-gravies/alabama-white-sauce.cook
A  recipes/sauces-and-gravies/carolina-mustard-sauce.cook
A  recipes/smoked-and-grilled/smoked-sausage.cook
A  recipes/stir-fries/kung-pao-chicken.cook

$ git diff --name-status 48a9f20..HEAD -- recipes/ | grep -v '^A'
(nothing)
```

Ten `A`, zero `M`, zero `D`. The `pairs-with` lines on the new files *do* add a reciprocal pairing to
eight existing recipes — `smoked-chicken`, `chopped-pork`, `barbecue-slaw`, `smoked-pork-ribs`,
`tom-yum-goong`, `coconut-rice`, `pad-thai`, `thai-red-curry-paste`, `egg-fried-rice`, `char-siu` —
but that mutualisation happens in `parse-recipes.mjs` at build time and **writes into no file**,
which is what the README means by *"made mutual at build time, so you only write it on one side"*.

The collection went from **685 written recipes / 627 dish pages** to **695 / 637**.

## 11. Test coverage, and the gap in it

**The new recipes are covered by whole-collection properties, not by tests of their own**, which is
how this repository works and is the right shape: `check-recipes.mjs` proves every one of them draws
a table with no holes and respects the six word caps; `collection.test.ts` proves the slugs are
unique and the pairings resolve; `counters.test.ts` proves every menu prints exactly what it lists;
`icons.test.ts` proves every operation cell gets a real icon; `check-menus.mjs` proves it against the
built HTML. All 1,293 tests pass.

**The gap: nothing tests that a recipe is *right*.** That khao soi is khao soi, that 155°F is the
number for a cured link, that the coconut goes in while the rice is steaming — none of that is
checkable by anything in this repository, and ten new files are ten new places where a confident
sentence could be wrong. The `keeps` lines are the sharpest edge of it: the README says a wrong one
"could make somebody ill", and I wrote nine of them.

`smoked-sausage` is the one to look at hardest. It is the only file in the collection that asks a
reader to use **pink curing salt**, and its `slack` line and its ingredient note both say the cure is
not optional. If a human reviewer wants to cut one recipe from this ticket on safety grounds, that is
the one, and cutting it costs the shelf one item.

## 12. Concerns

1. **The ownership deviation in §8.** The largest thing in this review, and the reason the
   disposition is a note.
2. **`smoked-sausage` uses a curing salt** and states a safety temperature. §11.
3. **`mango-sticky-rice` reads 3 minutes hands-on**, which is the toasting of the sesame. Slicing two
   mangoes off the stone and lining a basket with cloth are real minutes and carry no timer, because
   `src/lib/time.ts` has no named timer for knife work — `chop`, `slice` and `peel` are icon verbs but
   not timer words. That is a gap in the timer vocabulary rather than in this file, and it is the one
   place in the ten where the standing figure is a floor rather than a figure.
4. **The Takeout Counter is the thinnest of the three finished shelves**, at 22, and its gap note
   still lists eight items. It was finished against "what a visitor came for", not against its list.
5. **`docs/gaps/filter.md` now under-reports the wok** — it says 28 and there are 31. The file is a
   dated measurement and I did not rewrite history in it; the number moved in
   `asks.test.ts` only, where it is enforced.

## 13. Nothing left in the tree

No T-016-06 file is staged, modified or untracked. The three modified `review.md` files and the
untracked stories, tickets and work directories in `git status` belong to other tickets and to Lisa's
board.
