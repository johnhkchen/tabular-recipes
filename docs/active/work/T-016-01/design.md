# Design — T-016-01

Two decisions are needed: **what the standard says**, and **how 416 files are judged against it
without inventing a quota**. They are separable, and the second is the one that decides whether
the re-read is auditable.

---

## A. What the standard says

### A1. The one sentence the rest hangs off

> **`slack` asks what it costs to be late. It never asks how hard you have to concentrate.**

Concentration is already measured, twice, on the same panel: `handsOnMinutes` from
`buildSchedule()` and the *needs you* line it prints. `slack.ts:26-28` says the word `narrow`
was chosen over `fussy` for exactly this reason and the collection then drifted anyway —
**sixty of the 208 `narrow` recipes have `handsOnMinutes === 0`**, which is the two panels
contradicting each other on the same page.

This single sentence is what the four questions in the ticket's §1 are answered *from*.

### A2. Options for the "who holds the timer" question

The ticket requires the standard to decide whether a closed vessel that beeps is different from a
roux, and if so, which field carries the difference.

**Option 1 — the clock carries it; slack ignores the vessel.**
Slack states the window in minutes; the reader combines it with *needs you* themselves.
*Rejected.* It is the status quo, and the status quo produced `air-fryer-chips` = `narrow` and
`air-fryer-frozen-chips` = `forgiving` for the same basket. A reader is not going to do that
join; the sentence has to be right on its own.

**Option 2 — the vessel always widens the window.**
Anything with a timer on the front is at most `forgiving`.
*Rejected on the collection's own evidence.* `chili-con-carne-instant-pot` says "the lid means
nobody sees it happen"; `pot-roast-instant-pot` says "a roast cannot be judged through a locked
lid"; `boston-baked-beans-instant-pot` says "under the lid you cannot taste one". These are
appliances **removing** room. A rule that only moves one way would flatten them and lose the best
observations in the field.

**Option 3 (chosen) — the vessel is not the question; visibility is.**
What a timer buys you is not time, it is a **second look**. The rule is:

> A window you can re-enter is not narrow. The size of a window is the size of the miss you
> cannot correct.

- **Cook-held** (open pan, live fire, a whisk in your hand): the window is the clock window, and
  its size is its size.
- **Vessel-held and you can look** (basket, oven, tray, a lid you are allowed to lift): the dish
  tells you it is not there yet and three more minutes fixes it. The only exposure left is walking
  away past the beep, which is a different failure from a narrow window. → wide.
- **Vessel-held and blind** (a locked lid, a sealed pot, a loaf, a dumpling, a cake): the whole
  decision is made in advance and cannot be revised. → the vessel *costs* room.

With one guard, which is what stops Option 3 collapsing into Option 2:

> **The second look only counts when the tell arrives before the failure.** Where you learn you
> have overshot only by seeing the damage — albumin already squeezed white, crust already dark,
> the chickpea already chewy — there was never a second look to take.

This is decided *in this field*, not by the clock. The clock says whether you stand there; slack
says whether standing there would have helped.

### A3. What makes a `narrow` an `unforgiving`

`slack.ts:33-36` draws it at **still dinner** versus **gone**. Tested against ten real files
(§C of `structure.md` carries the working; the verdicts are in the work artifact):

- It **held** on `hollandaise`, `mole-poblano`, `carne-asada`, `gumbo`.
- It **failed** on `seven-minute-eggs` (`unforgiving`; a chalky-ringed egg is edible — "still
  dinner" would demote it), on `air-fryer-halloumi` (`unforgiving`; rubbery halloumi is eaten),
  on `beef-stroganoff` (`narrow`; a split sour-cream sauce "does not come back" — that is gone),
  and on `buri-teriyaki` (`narrow`; burnt sugar, "no scraping it back").

**The line is not wrong, it is under-specified: "still dinner" is being read as "the evening is
not ruined", and almost nothing ruins an evening.** The sharpening the standard adopts:

> **Is it still the dish you set out to make?** Worse, and still that dish, and you serve it →
> `narrow`. Not that dish any more, or thrown out, or unsafe → `unforgiving`.

A dry mackerel is still saba shioyaki. A broken hollandaise is not hollandaise. A seven-minute egg
whose yolk has set is not a seven-minute egg — the yolk *is* the dish. This sharpening changes
the answer in both directions, which is the sign it is a real test rather than a lever.

**Safety is always `unforgiving`**, with no second question. It is the one place where the cost is
not a texture.

### A4. Why absent is right

A recipe earns a level when it can name **both**: something that moves — with the clock or with a
slip — and what going past it costs. Missing either, the honest line is no line.
`slack.ts:18-20` already says absent is legitimate and that most of the collection is absent.

Three shapes that look like an answer and are not, all present in the 416 today:

- a **shelf-life** fact (`whitefish-salad`, `crispy-chickpeas`) — that is `keeps`;
- a **shopping or prep** fact (`air-fryer-broccoli`: "decided by how evenly it was cut");
- an **attention** fact (`polenta`: "catches the moment it is left") — that is the clock.

This ticket does not delete lines: removing 20-odd would move the 416 and mix a second change
into the diff. The standard states the bar; the pages that fail it are named in the work artifact
and in `docs/gaps/slack.md`.

---

## B. How the 416 are judged

### B1. Rejected: re-judge each dish from the food

Read the whole file, decide from the cooking. *Rejected.* It is unfalsifiable at this scale — a
reviewer cannot check 416 re-cooks — and it invites exactly the drift being fixed, one annotator's
feel replacing another's.

### B2. Rejected: a mechanical shelf rule

"Every air-fryer recipe is `forgiving`." *Rejected.* It is a quota with a rationale attached, and
the ticket forbids one. It would also be wrong: `air-fryer-salmon`'s tell arrives after the
failure, and its `narrow` is correct.

### B3. Chosen: the reason is the evidence, the level is the claim

**A level moves only when the reason its own author wrote, read literally against the standard,
contradicts it.** Every change is then checkable in one line by a reviewer who never opens the
recipe, and the before/after table is the whole argument.

Four question in order, per file:

1. **What moves?** Name the observable. If nothing moves with time or with a slip, note it and
   fall through to (4) on whatever the file does say.
2. **Who holds the timer, and can you look?** → is the window re-enterable (A2, with the guard)?
3. **How wide, in units a cook acts in?** Re-enterable, or wide enough that a plausible lateness
   costs nothing → `forgiving`.
4. **Worse, or not the dish?** (A3) → `narrow` or `unforgiving`.

A verdict of `held` needs no edit. A verdict of `changed` rewrites **both halves of the line** —
`slack.ts:42`, a level whose reason no longer matches it is the same failure one step later.

### B4. The reference case, decided

`air-fryer-saba-shioyaki`: kit `Air Fryer`, `~air fry{11%min}` read `unattended`, **0 hands-on
minutes of 31**, one layer, no turning of the fillets, and the step preamble already carries the
correction *"From cold, add three minutes."* The reason itself concedes the grace: "fat enough to
forgive a minute". Vessel-held; the basket opens; an underdone fillet goes back and comes right;
the failure at the far end is cottony flesh — still saba shioyaki, and it takes walking away well
past the beep to get there.

**`narrow` → `forgiving`.** The rewritten reason says what is actually true of the basket rather
than restating the doneness window, which is the clock's answer, not this field's.

---

## C. Scope decisions

- **Vocabulary frozen.** Three words. The evidence that the field is carrying two questions at
  once — *how wide* and *can it be re-entered* — is real, and it goes in `docs/gaps/slack.md` as
  a recorded case for a fourth level or a split field, not into `SLACK_LEVELS`.
- **Header comment.** `slack.ts:23-37` gains one line pointing at `docs/knowledge/slack.md`.
  `readSlack()` and `slackWord()` are not touched.
- **No line added, no line removed.** 269 silent recipes before, 269 after.
- **Changes are applied to `.cook` files** by a script that matches the exact existing line and
  refuses on a mismatch, so a stale verdict cannot silently write the wrong file. The script is
  scratch, not a deliverable; `recipes.json` follows from `npm run recipes`.
- **Gate:** `npm run verify`, exit code read from the command on the next line, never through a
  pipeline (`what-the-checks-cost.md` §2 — a pipeline reports its last stage, which is how an
  aborted sweep was once certified green).

## D. What this design is not doing

- Not touching `washing-up`, `keeps`, `capacity`, or the clock, even where a `slack` reason is
  plainly one of theirs. Named, not moved.
- Not reconciling the two air-fryer chickpea recipes' identical prose (`crispy-chickpeas`,
  `air-fryer-chickpeas`) beyond levelling them the same way.
- Not making `slack` reach the front page. That is S-016's other tickets.
