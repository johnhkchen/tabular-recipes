# T-016-03 — Design

Research found working code on the branch, four numbers in a header that no longer describe the
collection, one failing test nobody is allowed to fix, and a gate that has never been green. This
decides what to do about each, and re-argues the two judgements the ticket asks to be argued on
measured grounds rather than taste.

## D1 — The payload shape: ship the whole reason

Re-measured on one `build:isolated` at this session's HEAD, 685 recipes:

| shape | raw | gzipped | gzip delta |
| --- | --: | --: | --: |
| no slack, no needs (before) | 345,131 | 70,007 | — |
| **the whole reason (ships)** | **413,535** | **93,119** | **+23,112 (+33.0%)** |
| the level, fetch the reason | 358,186 | 71,941 | +1,934 |
| the reason only where it changes a decision | 404,499 | 89,841 | +19,834 |

**Chosen: ship the whole reason.** The three shapes, argued against the codebase rather than
against a preference:

**Rejected — ship the level, fetch the reason.** It is a tenth of the cost and it is the wrong
shape for this page. `index.astro` fetches `search.json` once, on the first keystroke, and every
question the finder can be asked is answered from that one response; that is the design note the
endpoint's header opens with. Sixty cards means sixty requests or a second bulk file that is the
first file again. And in the window between the card drawing and the reason arriving, the card
prints `Narrow` and nothing else — which is precisely the artefact `src/lib/slack.ts` refuses to
record. Making it appear only briefly does not make it a reading.

**Rejected — ship the reason only where it changes a decision.** This is the defensible one and it
is why it needs numbers. The rule would be "hide the reason where the level is `forgiving`," and it
now buys back **+19,834 against +23,112 — 14%, not the 23% the same rule bought when generation 2
measured it.** T-016-01's re-read moved 45 recipes off `forgiving`; a saving that moves by a third
because an author changed a word is not a saving, it is a hostage. And the sentence it hides is
*"an extra hour in the pot changes little"* — the one that tells a tired person they can start this
and answer the door. `filter.md`'s whole argument is that this is the sentence a tired person most
needs. A rule that hides a sentence has to justify hiding it, and this one cannot.

**Accepted — the whole reason, on every recipe that has one.** 33% gzipped is real and is being
reported rather than softened. Two things make it the better trade. First, where it rides: the
47 KB the header says was removed sat in `data-` attributes on 241 cards on **every visit**,
searched or not; this sits on a file fetched on the first keystroke, so a reader who never searches
pays nothing. Second, the reason text is 48,277 bytes — the same order as that 47 KB — so the
endpoint is spending back roughly what it saved, on the field the collection's own gap document
says is the most valuable thing in it.

Two keys rather than one packed string: packing saves ~7,500 raw and a few hundred gzipped, because
gzip already eats 416 repetitions of a key name, and it would hand the browser a line `readSlack()`
has already parsed. Same rule the costs above follow — write down what the module said; do not make
the page work it out again.

## D2 — The equipment rule: an exclusion list, boundary at the Dutch oven

The card names **everything a recipe asks for that a kitchen does not come with**. The list that is
written down is the ordinary kitchen, not the specialist kit.

The alternative — a curated list of things worth naming — was rejected on failure direction. A
curated list **fails closed**: the 153rd cookware string anybody writes gets no line, no card
changes, and nobody finds out. An exclusion list **fails open**: an unknown string is named, and the
worst case is one redundant line on one card. The failure that costs a reader an evening is silence.

Sizes and materials are not equipment, so `8-in`, `heavy`, `cast-iron` and `nonstick` come off the
front of a name before it is looked up — otherwise `8-in nonstick skillet` is a stranger while
`skillet` is not, and the same pan prints for one reader in three. A name that is a container with
something in front of it (`ramen bowl`, `half-gallon jar`, `spice sachet`) is that container.

**Where the boundary sits: the Dutch oven — 40 files, the most-named thing in the collection a
kitchen plausibly lacks — is EXCLUDED.** The collection settles it rather than taste: the same
recipes also write `heavy pot` (15 files) for the same job, so the authors treat the two as
interchangeable. Naming it would print a purchase the recipe does not require, and this line's whole
value is that it names what you genuinely cannot proceed without. The boundary runs both ways on
purpose: a `loaf tin` is out and a `springform pan` is in (the shape is the dish); a bare `grill` is
out and a `charcoal grill` is in (a fire in a garden is not an oven setting); a `wok`, a `comal`, a
`tawa` and a `baking steel` are in, because the shape of the metal is the technique.

Re-measured: **52 of the 152 lowercased distinct strings are named, 224 of 685 recipes get a line,
a median of one item and never more than two.** `oven` (112), `skillet` (90), `saucepan` (75) and
`bowl` (33) are dropped. Unchanged from generation 2, which is the point of a rule that reads
vocabulary rather than counts.

## D3 — Refresh the header's measurements, and name the build

An acceptance criterion puts the before-and-after bytes in `search.json.ts`'s header. They are
there and four of them are stale, along with the sentence *"hiding the 115 `forgiving` sentences"*
— now 70. **This is the substantive source change this generation owes.**

Options considered:

- **Leave them, pinned to `c6c18c1` as the header says.** Rejected. A figure with a commit next to
  it is honest about *when*, but the criterion asks for the payload measured, and a reader comparing
  the header against the file they just built would find neither number matches. The rejection
  argument for shape C is the one that actually rots: it counts a level word that an author moved.
- **Delete the figures and describe the trade in words.** Rejected outright — the criterion asks for
  numbers, and "roughly a third" is the kind of sentence this whole ticket exists to replace.
- **Re-measure, restate, and say plainly which build.** Chosen. Both figures come off one build, at
  a named commit, with the command that produced them written next to them so the next person can
  reproduce it in two lines. Where a number moved since generation 2 measured it, the header says so
  and says why — because the drift is itself the argument against shape C.

## D4 — The orphaned assertion

`src/pages/_search.json.test.ts:226` asserts `blondies` has no washing-up count. `dcd8ac6` gave
`blondies` a washing-up line. The test fails, `npm run verify` fails, and `npm run verify` passing
is an acceptance criterion of this ticket.

**T-016-02, which wrote the annotation, cannot repair it** — its own criteria confine it to
`recipes/**`, `docs/gaps/filter.md` and its work directory. Its gate will fail on this too. The
assertion is orphaned between two tickets and the only live thread that can reach the file is this
one, which has already had to edit it (below).

Options:

- **Leave it and block.** Rejected. A block whose remedy no ticket on the board is permitted to
  perform is a deadlock, not a handoff, and the work this ticket owns is finished.
- **Re-pin it to another named slug.** Rejected. T-016-02 is mid-Implement over 508 recipes; any
  slug named today is a slug that may be annotated tomorrow, and this failure would simply move.
- **Derive the subject from the corpus.** Chosen. The assertion's *meaning* is "a recipe that never
  declared one carries null, not zero" — which is a statement about the endpoint, not about
  `blondies`. Taking the subject from the collection at test time keeps exactly that meaning and
  stops encoding a peer's in-flight annotation state in `src/pages/`. The neighbouring assertion
  (`agrees with every declaration in the collection`) already works this way.

The fix is one expression. It does not weaken the test: it strengthens it from one slug to whichever
slug is currently unannotated, and it keeps the real-zero case (`memphis-dry-rub`) untouched, which
is the assertion that actually distinguishes absent from zero.

## D5 — The whole-collection counts stay pinned

`asks.test.ts` asserts 152 / 52 / 224 / 685 / 416 / 269, and `_search.json.test.ts` asserts 416 and
224. These are the same *shape* of assertion as the one that broke in D4: a fact about `recipes/`
written down in another directory, while two tickets are live in `recipes/`.

**They stay.** The file's own header says why, and the ticket asks for the same thing: the rule is a
judgement, and a judgement that drifts quietly is the failure this ticket is built to prevent.
`expect(distinct.filter(worthNaming)).toHaveLength(52)` is the tripwire that makes a change to the
boundary loud. Softening it to a range would buy immunity from a peer's edit by giving up the only
mechanical record of where the boundary sits.

The difference from D4 is who owns the number. 52-of-152 is a claim **this ticket** makes and must
defend; `blondies` having no sink line is a claim about **another ticket's** annotation that this
ticket merely inherited. Pinning your own judgement is a tripwire; pinning someone else's work in
progress is a trap. The fragility is real and is carried into Review as a named concern, not fixed
by weakening the deliverable.

## D6 — The card: the full sentence, no clamp

Both lines land on a results card at the width S-004 fixed, and `dials.ts:128` draws up to 60 of
them. A 115-character sentence is three or four lines at 375px, and generation 2 measured the
60-result page growing 48%.

Clamping the reason to two lines with an ellipsis would recover most of that and is **rejected**: a
truncated sentence is the exact artefact this ticket exists to stop shipping, and the half that
survives a clamp is the front half, which is usually the setup rather than the failure. Hiding the
lines behind a disclosure was rejected for the same reason one directory over — a reader choosing
between sixty cards does not open sixty disclosures, and a line you have to ask for has not reached
the card.

The kit line sits **above** the sentence because it is a gate: you own an ice-cream machine or you
do not, and no sentence about custard matters until that is settled. Neither line is coloured by
level. Green on `Forgiving` and red on `Unforgiving` would be a legend nobody was given, read by
someone who may not see colour, over a sentence that already says the thing in words.

Both lines return `''` when the author said nothing, and `card()` already skips an empty line — so
a recipe that declared neither draws byte-identically the card it drew before.

## D7 — The mobile gate

`npm run verify:mobile` is an acceptance criterion, must be run **after** the card change, and its
exit code must come from the command rather than from a pipeline. Generation 2 ran it eight times
and got exit 2 — *could not look* — every time, because peers rebuild the shared `dist/` inside the
sweep's window.

Two things changed since. T-015-03 landed `4c86890` (read before sleeping) and `3956ace` (ask the
build guard every hundred pages instead of only at the end), so the sweep is faster and a poisoned
run now aborts early rather than after thirteen minutes. Neither closes the race; both shorten the
exposure and make a retry cheap.

**Plan: run the real command, repeatedly, capturing `$?` each time, and record every attempt with
its exit code and its abort message.** Exit 0 is the criterion met. Exit 1 is a genuine fault this
ticket must fix. Exit 2 is no evidence in either direction, and the honest response to a run that
produced no evidence is another run, not a softer claim.

`verify:mobile:isolated` is run as well, as corroboration rather than as a substitute:
`package.json`'s own note calls plain `verify:mobile` the pre-merge run and the isolated one the
same two sweeps at the same widths against a build nobody else is writing. If the real command
never clears, the isolated result is what is known, the note says exactly that, and the disposition
follows what the evidence supports rather than what would be convenient.

**What neither sweep can see** is recorded here so Review does not have to discover it: the results
list is client-rendered, `dist/index.html` ships it empty, and neither script types in the search
box. A green sweep is evidence about 710 built pages and says nothing about the card this ticket
grew. That surface is measured directly instead, by driving Chrome from a throwaway rig, and the
permanent fix belongs to S-015 — `scripts/**` is outside this ticket's path list.

## D8 — What is not built

- **No stop in `dials.ts`, no control in `situation.ts`.** Criterion, and S-016, `filter.md:422` and
  T-010-02 each reached it independently: a control could only gate on the level, which strips the
  reason. What was missing was never a knob.
- **Nothing derived.** `slack` and `slackReason` are `readSlack()`'s own output; `needs` filters the
  recipe's own `#cookware{}` list and prints the survivors in the author's words. No timer, step
  count or ingredient count is read anywhere in `asks.ts`.
- **Nothing under `recipes/`.** An annotation gap — `beef-rendang` naming `pot, skillet` and no wok,
  which is the ticket's own example — is T-016-01's and T-016-02's to close, and is asserted in
  `asks.test.ts` so it reads as a known fact rather than a bug in the rule.
- **`find` is left alone.** A reader still cannot type *wok*. Adding cookware to the search string
  would cost almost nothing, and it changes search behaviour, which this ticket was not asked to do.
