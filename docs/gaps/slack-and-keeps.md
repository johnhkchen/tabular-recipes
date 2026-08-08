# What the slack re-read found and did not fix

**This is a record, not a plan.** T-016-01 wrote `docs/knowledge/slack.md` and read all 416 recipes
that carry a `slack` line against it. Two things came out of that read that the ticket was right to
keep out of its own diff, and both are written down here rather than implemented.

Neither of them is a case for a fourth level. **`SLACK_LEVELS` is unchanged and should stay
unchanged** — there are three words, all 416 recipes fell out of the standard's two questions
without needing a fourth, and adding one invalidates every existing annotation in a single commit.

Measured 8 August 2026 against `src/generated/recipes.json`, 685 recipes, 416 answering.

## 1. A large share of `narrow` lines are instructions, not readings

This is the real reason `narrow` is half of everything that speaks, and it is not the reason S-016
supposed.

`slack` asks *how much room does this leave you*. A reading names a moment, an edge and what is
past it (`slack.md` §5). But a large group of lines name **a branch instead of a window** — an
instruction you either follow or do not:

> `egg-drop-soup` — *the egg goes in off the boil; a pot still at a rolling boil scrambles it into
> lumps instead of ribbons*
>
> `chahan` — *cold rice fries and warm rice steams, and a pan of steamed rice does not come back*
>
> `gyoza` — *the cabbage is wrung until almost nothing more comes*
>
> `sancocho` — *the order is the recipe*

Follow the recipe and **there is no window to miss.** Nothing is ticking. The line is a good
cooking note in the wrong field, and it prints under a heading that promises a different fact.

**114 of the 245 `narrow` readings name no number, temperature or duration at all** — not proof
that all 114 are branches, but the shape of the group. Under `slack.md` §5 a recipe that cannot
name a moment, an edge and what is past it has not earned a level, and the honest edit is to remove
the line and let the page stay quiet.

**T-016-01 could not make that edit in either direction.** Its acceptance criteria fix the
answering count at 416 before and after, so a removal is as out of scope as an addition. Removing
these would be the single largest change available to the `slack` field and it wants its own ticket,
its own before/after count and its own argument — the argument being that **`slack` at 60% coverage
with a third of it not answering the question is worse than `slack` at 45% coverage that does.**

## 2. `slack` and `keeps` are answering each other's question

Two fields, one boundary, and the boundary was never written down until `slack.md` §2 drew it:

- **holding** — how long the *finished dish stays itself on the table*. That is a window and it
  belongs to `slack`. `chinese-chicken-salad`: *"the wonton strips are crisp for about twenty
  minutes after the dressing hits them."*
- **keeping** — how long it lasts in the fridge. That is a duration and it belongs to `keeps`.

**33 of the 416 `slack` reasons use shelf-life language**, and a dozen of them are answering
`keeps` outright while their own `keeps:` line is absent:

| recipe | its `slack` reason | its `keeps` line |
| --- | --- | --- |
| `hijiki-no-nimono` | *three or four days in the fridge and two or three in summer* | none |
| `asazuke` | *past three days it goes soft and starts to smell of the fridge* | none |
| `kiriboshi-daikon` | *left wet it sours on the third day* | none |
| `chikuzenni` | *left wet it keeps two days instead of four* | none |
| `chopped-liver` | *cooked liver is a two-day item in the fridge* | none |
| `whitefish-salad` | *it is better on the second day than the first and holds three in the fridge* | none |
| `thai-green-curry-paste` | *the green is bright for about a week in the fridge* | none |
| `ginger-garlic-paste` | *a fridge item with a two-week life* | none |

And 110 of the 416 carry both fields, so some recipes are answering the same question twice in two
places with no rule saying which wins.

**Not fixed here for the reason the ticket gives**: moving a sentence out of `slack` and into
`keeps` is a change to a second field, and *"adding coverage while re-reading the standard mixes two
changes in one diff"* applies just as hard to moving it. Each of these needs its `keeps` line
written properly, which is a `keeps` job.

## 3. What was decided and is not open

Recorded so the next ticket does not reopen it:

- **The air fryer does not get its own treatment.** `slack.md` §3 rules that this field does not
  carry who is holding the timer — `src/lib/time.ts:103` already does, and `airfry` has been in its
  unattended set since `time.ts:76`. `air-fryer-saba-shioyaki` stays `narrow`, and the measured
  split by `kit` was 51% `narrow` with a kit against 51% without.
- **No level is derived from anything.** `slack.ts:10` binds. Every one of the 128 changed levels
  came out of the sentence a cook had already written.
