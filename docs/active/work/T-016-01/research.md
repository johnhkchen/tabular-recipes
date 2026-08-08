# Research — T-016-01, what `narrow` was supposed to mean

Every figure below was re-measured on **8 August 2026** against `src/generated/recipes.json`
rebuilt from the working tree, not quoted from S-016 or from the ticket.

---

## 1. The field, end to end

| Where | What it does |
| --- | --- |
| `recipes/**/*.cook` | `>> slack: <level> — <reason>` on one line, in the metadata block at the top |
| `scripts/normalise.mjs:255` | calls `readSlack(metadata.slack)`; emits `slack` and `slackProblem` |
| `src/lib/slack.ts:30` | `SLACK_LEVELS = ['forgiving', 'narrow', 'unforgiving']`, declaration order = most room to least |
| `src/lib/slack.ts:64` | `readSlack()` — first run of letters is the level, one separator, rest is the reason |
| `src/lib/slack.ts:97` | `slackWord()` — capitalises for print, nothing else |
| `scripts/check-recipes.mjs:119` | caps the reason at **200 characters**; `:236` surfaces `slackProblem` |
| `src/components/Timeline.astro:327-331` | the only render: `<dl class="slack" data-level=…>` on the recipe page |
| `src/lib/slack.test.ts` | 11 tests: parser behaviour, plus five collection-wide invariants |

The value enters in exactly one place — a line a cook wrote — and `slack.ts:10-13` says so as a
rule. Nothing derives it from a timer or a step count.

### The collection invariants the tests already enforce

`slack.test.ts:66-140` is what any re-read has to keep true:

- no half-declared recipe (level present, reason blank);
- every declared level is in `SLACK_LEVELS`;
- every declared line re-reads through `readSlack()` without a problem;
- all three levels are in use, and at least 8 recipes declare one;
- **every reason is at least 5 words** — "gives reasons that name a failure rather than
  restating the level";
- `check-recipes.mjs` caps a reason at 200 characters.

No test asserts a distribution, a per-recipe level, or a count. Re-levelling cannot break a test;
writing a four-word reason, a 201-character reason, or an unknown word can.

---

## 2. The measurement, re-taken

685 recipes in `src/generated/recipes.json`. **416 carry a `slack` line, 269 do not.**
`slackProblem` is null on all 685 — there is no malformed line in the collection today.

| level | recipes | share of the 416 |
| --- | ---: | ---: |
| `narrow` | **208** | **50.0%** |
| `forgiving` | 115 | 27.6% |
| `unforgiving` | 93 | 22.4% |

All four of the ticket's figures reproduce exactly. So do its three shelf figures: the Air Fryer
& the Pot is **11 of 21** `narrow` (21 answering, 0 absent), Cha Chaan Teng **14 of 17** that
answer, the Takeout Counter **10 of 11** that answer.

### Where `narrow` concentrates

Counters, sorted by `narrow` as a share of the whole shelf:

| shelf | recipes | narrow | forgiving | unforgiving | absent |
| --- | ---: | ---: | ---: | ---: | ---: |
| The Air Fryer & the Pot | 21 | 11 | 9 | 1 | 0 |
| Cha Chaan Teng | 27 | 14 | 2 | 1 | 10 |
| Takeout Counter | 20 | 10 | 0 | 1 | 9 |
| Dim Sum Counter | 30 | 14 | 3 | 8 | 5 |
| Japanese Home Cooking | 38 | 17 | 14 | 7 | 0 |
| Instant Pot | 25 | 11 | 9 | 5 | 0 |
| The Slow Cooker | 20 | 6 | 13 | 1 | 0 |
| Smokehouse | 21 | 3 | 7 | 3 | 8 |

By category the sharpest concentration is **Spice Blends & Marinades: 18 of the 21 that answer are
`narrow`** — a shelf where nothing is served, everything is a jar, and the failure named is almost
always a scorched seed.

---

## 3. What the clock already knows, per recipe

`buildSchedule()` in `src/lib/schedule.ts:127` and `handsOnEvidence()` at `:364` give the figure
the header comment points at — the panel's *needs you* line. Run over the 416:

- **160 of the 416 have `handsOnMinutes === 0`.** Sixty of those 160 are `narrow`.
- Every air-fryer recipe reads 0 hands-on. `air-fryer-saba-shioyaki` is `0/31m`, evidence
  `unknown` (untimed steps), and its `~air fry{11%min}` timer is read `unattended`.

So the two panels genuinely disagree today: the clock says *you never stand there* and the slack
line says *narrow* on the same page, sixty times.

`src/lib/time.ts:128-200` is where the attention reading is made: a recognised timer name is the
author's own word (`stated`), the operation label is a fallback (`inferred`), and an unnamed timer
in an unrecognised operation defaults to `hands-on` because promising a cook they can leave when
they cannot is the worse error.

---

## 4. What the 416 lines actually say

All 416 were dumped with slug, category, counters, kit, cookware, hands-on/total minutes, level
and reason, and read in full. Five recurring shapes, none of which the current vocabulary
distinguishes:

**(a) A clock window the cook holds.** An open pan, live fire, a whisk. `hollandaise` — "about a
minute between thickened and scrambled". `buri-teriyaki` — "twenty seconds". These are what the
word was built for.

**(b) A clock window a vessel holds, where you can look.** `air-fryer-cauliflower` (`forgiving`):
"a floret that is not brown yet goes back for three minutes". `air-fryer-chips` (`narrow`): "best
in the first five minutes and merely good after fifteen". **Same shelf, same basket, same
mechanism, opposite levels** — and `air-fryer-frozen-chips` is `forgiving` for a window it
describes as *four minutes to good, good for ten*, which is narrower prose than the `narrow` one.

**(c) A window a vessel holds where you cannot look.** `chili-con-carne-instant-pot`
(`narrow`): "the ground chile scorches against a sealed base and the lid means nobody sees it
happen" — against `chili-con-carne` (`forgiving`) and `chili-con-carne-slow-cooker`
(`forgiving`) for the same scorching chile in a pan you can see. `pot-roast-instant-pot`: "a roast
cannot be judged through a locked lid". `boston-baked-beans-instant-pot`: "under the lid you
cannot taste one to find out". Here the appliance *removes* room rather than adding it.

**(d) A one-way instruction, not a window.** "The cheese goes in off the heat"
(`alfredo-sauce`, `narrow`). "The filling goes in cold" (`egg-rolls`, `narrow`). "Wrung until
almost nothing more comes" (`gyoza`, `narrow`). Nothing here moves with the clock; the failure is
a step you either follow or do not, decided before the pan is hot.

**(e) A shelf-life fact, which is `keeps`.** `whitefish-salad` (`narrow`): "a three-day item in
the fridge and not a counter one". `crispy-chickpeas` and `air-fryer-chickpeas` (both `narrow`,
identical prose): "glass-crisp for about an hour and chewy by morning".
`thai-green-curry-paste` (`narrow`): "bright for about a week in the fridge". `src/lib/keeps.ts:4`
names this boundary from the other side.

### The severity line is crossed in both directions

`slack.ts:33-36` puts `narrow` at *still dinner* and `unforgiving` at *gone*. Read against the
files, dozens of `narrow` reasons end in the vocabulary of *gone*: "never comes back" (`beef-
stroganoff`), "no scraping it back" (`buri-teriyaki`), "bitter through every slice"
(`adobo-para-al-pastor`), "for good" (`soy-sauce-pan-fried-noodles`). Meanwhile several
`unforgiving` lines describe a dish that is plainly still served: `air-fryer-halloumi` — "sets to
squeaking rubber"; `smoked-turkey-breast` — "ten degrees past that is dry".

---

## 5. The reference case

`recipes/smoked-and-grilled/air-fryer-saba-shioyaki.cook:10`, `narrow`, with the file around it:

- `>> kit: Air Fryer`, `>> counters: The Air Fryer & the Pot`, `>> time: 40 min`
- the cook is `~air fry{11%min}` in a preheated basket, one layer, skin up, **no turning of the
  fillets** — the turn at eight is the basket, not the fish;
- the step preamble already carries a correction: *"From cold, add three minutes."*
- schedule: **0 hands-on minutes of 31.**

The reason — "fat enough to forgive a minute, and two minutes past that … cottony" — describes a
doneness window. The panel two lines up already says nobody is standing there.

---

## 6. Where an authored standard goes

`docs/knowledge/` holds this collection's authored models: `scaling.md`, `counters.md`,
`occasions.md`, `cooks.md`, `voice.md`, `what-the-checks-cost.md`. They open with a
**"Read this before you…"** line, carry re-measured tables, name real slugs, and state their
boundary once (`scaling.md`: the model is O(·) here and never on a page a cook reads). They are
injected into agent context; `src/lib/slack.ts` is not.

`docs/gaps/` is the record of what could not be done. It is mostly one page per counter and
`## What it has` blocks are machine-read by `scripts/menu-sections.mjs`, but the directory already
holds four non-counter pages — `filter.md`, `voice.md`, `two-that-invert.md`,
`what-the-shelf-offers.md` — which the script never touches, because it walks the counter list in
`src/data/counters.json` rather than the directory.

---

## 7. Constraints this ticket works inside

- **`src/generated/` is gitignored.** `recipes.json` is rebuilt by `npm run recipes`; it is
  measured, never committed.
- **The gate is `npm run verify`** — `npm run check`, `npm run recipes`, `vitest run`,
  `astro build`, `check-menus.mjs`. `docs/knowledge/what-the-checks-cost.md` measures it at
  **6.55s warm**, with its exit code taken from the command. S-015's cheaper gate
  (T-015-02) is not on the board yet, so `verify` is the gate available here.
- **Reason limits:** ≥ 5 words (`slack.test.ts`), ≤ 200 characters (`check-recipes.mjs:58`).
- **Vocabulary frozen.** `SLACK_LEVELS`, `readSlack()`, `slackWord()` unchanged; only the header
  comment at `slack.ts:23-37` may move.
- **269 silent recipes stay silent.** Adding coverage is a different ticket.
- A rewritten line is edited **in the `.cook` file**; `recipes.json` follows from a rebuild.

## 8. Assumptions carried into Design

1. The line as authored is the evidence. A level can be judged against the reason its own author
   wrote without re-cooking the dish, and where the two disagree the level is what moves.
2. The clock's hands-on figure is authoritative for *whether you stand there*; slack must not
   re-answer it.
3. `narrow` at 50% is a symptom, not a target. No quota, in either direction.
