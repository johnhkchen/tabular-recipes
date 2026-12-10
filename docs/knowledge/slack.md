# Slack

**Read this before you write a `>> slack:` line, and read it again before you change one.** It
settles which of three words a recipe gets, what the reason after the word is for, and — the part
that had never been written down and cost the collection two hundred judgements — what to do when
the food is fast but nobody is standing over it.

The rules in `src/lib/slack.ts` still bind and are not repeated here in full. Two of them decide
everything below:

1. **It is authored, never derived.** No level comes from a timer, a step count or an ingredient
   count. It enters the system in one place: a line a cook wrote.
2. **The value is in the reason.** A level with nothing after it is not a reading, and a level
   whose reason describes some other failure is the same fault one step later.

---

## The whole standard, in two questions

Ask them in this order. The order is the standard; asking them in the other order is how the
collection ended up with `narrow` on half of everything that speaks.

> **1. At the moment that decides this dish, is being late cheap?**
> Because the window is wide, or because what it costs is small → **`forgiving`**, and stop.
>
> **2. If not — past the edge, do you still put it on the table?**
> You serve it, apologising → **`narrow`**.
> You make it again, or you would not serve it at all → **`unforgiving`**.

Question 1 is about **cost**. Question 2 is about **consequence**. Neither one can do the other's
job: `creme-anglaise` and `carne-asada` both have a window about a minute wide, and one is a
scrambled sauce you pour down the sink and one is a chewy taco you eat.

Two corollaries fall out of question 1, and both were needed to read the collection:

**A floor is not a window.** When the only way to get it wrong is to stop early, and more time
costs nothing, the recipe is `forgiving` — that is *late costs little*, exactly. `smoked-brisket`
— *"203°F and a probe that slides through the flat, not the clock"* — has no upper edge at all, and
neither does `black-eyed-peas`: *"a bean still firm wants more time, not more heat."* Both read as
tight and neither is.

**A component is judged by whether you would build on it.** A spice jar, a tare, a paste or a stock
never reaches the table, so question 2 asks the equivalent question: would you cook the next dish
out of this jar? `garam-masala` with one scorched seed is `unforgiving` — the jar is thrown out —
where `chili-con-carne` with the same scorch is `narrow`, because that pot is dinner tonight and it
gets eaten.

## Contents

| § | | |
| --- | --- | --- |
| [1](#1-the-deciding-moment) | **The deciding moment** | which of a recipe's windows the level answers |
| [2](#2-what-the-window-is-measured-on) | **What the window is measured on** | doneness · temperature · structure · safety · holding |
| [3](#3-who-is-holding-the-timer) | **Who is holding the timer** | and why this field is not the one that says |
| [4](#4-worse-or-gone) | **Worse, or gone** | the `narrow`/`unforgiving` line, tested |
| [5](#5-why-absent-is-right) | **Why absent is right** | what a recipe must name before it earns a level |
| [6](#6-the-three-words-side-by-side) | **The three words, side by side** | the table to read first |
| [7](#7-what-this-does-not-settle) | **What this does not settle** | |

---

## 1. The deciding moment

A recipe does not have *a* window. It has a dozen, and the level is one word, so the first thing
the standard has to say is **which window the word is about.**

**It is the deciding moment: the point past which the outcome is fixed and no later step gets it
back.** Not the longest leg, and not the tightest tick.

The test that makes it findable: **walk the recipe backwards and find the last step that a later
step could still fix.** The moment after that one is the deciding moment.

Two files that were making opposite calls about the same hazard, which is what happens when nobody
has answered this:

- **`hungarian-goulash`** was `narrow` — *"the paprika scorches about thirty seconds after it goes
  in, and nothing in the two and a half hours after takes it back."*
- **`chili-con-carne`** was `forgiving` — *"the ground chile scorches in seconds against a hot pan
  and turns the whole pot bitter for good."*

Same pan, same spice, same thirty seconds, same permanence — and two different words, because one
annotator felt the spice and the other felt the braise. Walk either recipe backwards: reducing a
loose sauce fixes a watery pot, and nothing fixes a bitter one. **Both are decided at the spice.**

The braise itself is genuinely wide, and saying so would be true and useless — you cannot ruin
`braised-short-ribs` by being an hour late to the oven, and you can ruin it in the first four
minutes. The reason names the deciding moment, or the level is guesswork with a sentence attached.

## 2. What the window is measured on

Every reason has to name what the edge is made of. There are five, and a reason that names none of
them is not describing a window.

| measured on | the edge is | worked examples |
| --- | --- | --- |
| **doneness** | a state of the food you can see or feel | `fish-taco-bowl` — *"cod is done as the flakes part"*; `smoked-brisket` — *"203°F and a probe that slides through the flat, not the clock"* |
| **temperature** | a number, and it is the number that matters | `creme-anglaise` — *"past 82°C the yolks scramble"*; `lemon-curd` — *"170°F is a narrow number: below it the curd never thickens, above it the eggs scramble"* |
| **structure** | air, emulsion or gluten, held or lost | `chiffon-cake` — *"work the whites past the point the batter is even and the air is gone"*; `mayonnaise` — *"a broken emulsion does not re-form by whisking harder"* |
| **safety** | a temperature or a time that is not a preference | `belly-lox` — *"three days in salt is what makes raw salmon safe to eat"*; `smoked-chicken` — *"the temperature here is a safety number and not a preference"* |
| **holding** | how long the finished dish stays itself on the table | `chinese-chicken-salad` — *"the wonton strips are crisp for about twenty minutes after the dressing hits them"*; `air-fryer-halloumi` — *"halloumi is only itself hot"* |

**Safety overrides.** A safety edge is `unforgiving` whatever its width, because question 2's answer
is never *serve it anyway*. `smoked-chicken`'s window is wide in minutes and the word is still
`unforgiving`.

**Holding is a window and shelf life is not.** `chinese-chicken-salad` is a window: it opens when
the dressing goes on and it is twenty minutes long. *"Keeps three days in the fridge"* is not a
window, it is the `keeps` line, and §7 says what to do about the ones that got written here.

## 3. Who is holding the timer

**This field does not say.** The clock does, two lines further up the same panel, and it said so
first.

`src/lib/time.ts:103` sorts every timer in the collection into `hands-on` or `unattended`.
`airfry` is in the unattended set at `time.ts:76`, put there deliberately and ahead of any timer
that used it. `dry`, `press` and `boil` were pulled out into `NOT_A_VERB_IN_A_SENTENCE` at
`time.ts:101` because they were reading nine spice blends and a comal as time you could walk away
from — the comment at `time.ts:92` is one sentence long: *"Spices burn in seconds."*

So the site already tells a reader that the basket is time they can leave and the comal is not. If
`slack` says it too, it is a second, weaker copy of a figure the reader has already seen, and it
crowds out the thing only this field can say.

**The rule: a closed vessel with a timer and a pan you have to watch get the same slack for the
same window.** The appliance changes who has to stand there. It does not widen the doneness window
by one second.

### The reference case, decided

`air-fryer-saba-shioyaki` reads:

> `slack: narrow — mackerel is fat enough to forgive a minute, and two minutes past that the flesh
> has gone from silky to cottony`

**It stays `narrow`, and the reason is right as written.** Question 1: the window is about two
minutes, which is not wide. Question 2: cottony mackerel goes on the plate with grated daikon and
is eaten. That is `narrow` by the definition, and the timer on the front of the machine changes
neither answer.

The controlled comparison is in the collection already. **`saba-shioyaki`** — the same fish under a
broiler, nobody's timer, your eyes — reads *"the gap between done and dry under a broiler is about
a minute wide."* It was `unforgiving` while the basket version was `narrow`; **both read `narrow`
now, because the fish does not know what it is under.** What differs between those two files is
`needs you`, and `needs you` is a different figure.

Where the basket genuinely does change the answer, it changes it through cost and not through
vigilance: **`air-fryer-chips`** — *"best in the first five minutes and merely good after
fifteen"* — was ten minutes of room written under the word `narrow`, and it reads `forgiving` now.
Question 1 answers that one on its own.

And the block that actually was over-`narrow` is not the appliance shelf at all. It is the spice
pan — 18 of the 21 files in *Spice Blends & Marinades*, `garam-masala` among them — which is the
same block `time.ts:92` had already caught lying about a different field, from the other side.

## 4. Worse, or gone

`slack.ts:33–36` drew this line at *still dinner* against *gone*. Tested against ten real files,
**the line held and it was not being applied** — six of the ten failed, in four different
directions:

| file | was | what its own reason says happens | verdict |
| --- | --- | --- | --- |
| `carne-asada` | narrow | *"still a taco, just a chewy one"* | **held** — the definition word for word |
| `creme-anglaise` | unforgiving | *"the sauce will not come back"* | **held** |
| `belly-lox` | unforgiving | *"raw fish that only looks cured"* | **held** — safety |
| `air-fryer-saba-shioyaki` | narrow | *"silky to cottony"* | **held** |
| `panna-cotta` | narrow | *"cannot be re-set"* | **failed** — a pudding that will not stand is not served |
| `alfredo-sauce` | narrow | *"oil and grit that no whisking gathers back"* | **failed** — a split sauce is poured away |
| `chili-con-carne` | forgiving | *"turns the whole pot bitter for good"* | **failed** — that is not *late costs little* |
| `sauerkraut` | forgiving | *"what is exposed goes mouldy"* | **failed** — mould is the safety branch |
| `tamagoyaki` | unforgiving | *"the stripes show through the finished roll"* | **failed** — a striped roll is eaten |
| `ajitama` | unforgiving | *"a set yolk is a different topping"* | **failed** — a jammy egg is eaten |

So the line needed one sharpening to be usable, because *still dinner* is a judgement and *gone* is
a feeling.

> **The serving test.** Past the edge, do you still put it on the table?

That is what moves `tamagoyaki` and `ajitama` down out of `unforgiving` — both get eaten — and what
moves `panna-cotta` and `alfredo-sauce` up into it, because neither does.

**Hold the `unforgiving` bar high.** *You can taste the mistake* is not gone; it is exactly the case
`narrow` exists for. Only four things clear the bar:

- **broken** — an emulsion, a foam or a custard that will not come back (`mayonnaise`, `hollandaise`)
- **inedible** — you would not ask anyone to eat it (`do-chua` with the salt left in)
- **unsafe** — a cure, a core temperature, a mould line (`belly-lox`, `sauerkraut`)
- **not the dish** — what you have is structurally a different thing (`panna-cotta` that never
  stood is a cup of sweet cream)

A pot you can taste the scorch in, a bit of dry chicken, a chewy taco, a cottony fillet: those are
all `narrow`, and `narrow` is not a consolation prize. It is the most useful thing this field says.

## 5. Why absent is right

269 of 685 recipes have no `slack` line and that is the honest majority, not a backlog.
`slack.ts:18–20` already says a recipe that cannot name its real failure has not earned a rating.
What it did not say is what *earning* it looks like.

**A recipe earns a level when a cook can name three things:**

1. **a moment** — where in the recipe the dish is decided;
2. **an edge** — what it is measured on (§2) and roughly where it sits;
3. **what is past it** — the actual failure, in food, not an adjective.

`no-knead-bread` names all three and the room is wide: *"an overnight rise that does not mind when
you get up; only a dough left days past its time goes slack and sour"* — the moment is the rise,
the edge is days rather than hours, the failure is slack and sour. `roasted-beet-salad` likewise:
*"beets left an extra twenty minutes in the oven only get sweeter, and every part of this keeps
three days apart."*

**`forgiving` is a positive claim, not a default.** It says *I know where this dish is decided and
there is room there*. If nothing comes to mind, the answer is not `forgiving` — it is no line at
all, and the recipe page simply does not print the sentence. A fabricated `forgiving` is worse than
a silence, because a silence does not print.

**Do not add a line to a recipe that has none in order to improve a count.** Coverage is a separate
job with a separate shape.

## 6. The three words, side by side

| | `forgiving` | `narrow` | `unforgiving` |
| --- | --- | --- | --- |
| **the room** | wide — late barely registers | real, and you have to hit it | any width, including wide |
| **past the edge** | worse by a little, sometimes better | worse, and you serve it | you do not serve it |
| **what the reader hears** | *this evening will wait for me* | *there is one moment; be there for it* | *get this wrong and start again* |
| **the test** | question 1 alone | question 2 says *yes, serve it* | question 2 says *no* |
| **example** | `no-knead-bread` | `carne-asada` | `creme-anglaise` |

Three words a cook says, not a scale. `narrow` rather than `fussy` because a fussy recipe is a
fiddly one, and that is `needs you` — the size of the job, not the size of the window.

**A reason is one sentence, lower case, no full stop, and it names the food.** *"Forgiving"* on its
own is a vibe. *"An extra hour in the pot changes little"* is something you can plan an evening
around.

## 7. What this does not settle

**The `keeps` boundary.** Roughly 37 of the 416 reasons are shelf-life statements — *"a three-day
item in the fridge"* (`whitefish-salad`), *"three or four days in the fridge and two or three in
summer"* (`hijiki-no-nimono`) — and 110 of the 416 carry a `keeps` line as well, so some recipes
are answering the same question twice in two fields. §2 draws the line at **holding** (the finished
dish on the table, a window) against **keeping** (the fridge, a duration), and that line is new
here. It is written up in [`docs/gaps/slack-and-keeps.md`](../gaps/slack-and-keeps.md) and it is
recorded rather than fixed.

**A fourth word.** There is no case for one. All 416 fell out of the two questions, and adding a
level would invalidate every existing annotation in a single commit. If a future re-read finds one,
the place for it is `docs/gaps/`, not `SLACK_LEVELS`.

**Whether the sentence reaches the reader.** Today `slack` prints on the recipe page only, which
is after the choosing. That is T-016-03's problem, not this document's.
