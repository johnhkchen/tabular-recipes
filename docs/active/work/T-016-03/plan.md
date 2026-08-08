# T-016-03 — Plan

Four commits of this ticket are already on the branch. This generation has two source steps, two
gates, and a measurement pass to make the numbers it writes down reproducible.

## Step 0 — Re-measure, before touching anything

Everything the header will claim gets measured first, off **one** build, so the before and the
after describe the same corpus. Two peers are editing `recipes/`; a before that moved is not a
before.

```
export LISA_TICKET_ID=T-016-03
npm run recipes && npm run build:isolated
node -e '<strip the three keys from the built file, gzip -9 both>'
```

Recorded: raw and gzipped for before and after; the two rejected shapes on the same build; the
slack level distribution; `52 of 152` and `224 of 685` from `worthNaming()` itself, not by hand.

**Verification:** the delta must reproduce generation 2's `+68,404 raw` exactly. The three keys cost
what they cost whatever words the authors chose, so a different delta means the measurement is
wrong, not the corpus.

Already done — figures in `research.md` §5 and `design.md` D1.

## Step 1 — Refresh the header block of `src/pages/search.json.ts`

**Change:** the measured figures in the header comment, and only those. No code in `GET()` moves.

- the before/after table → this session's four numbers, with the commit named
- the shape-B and shape-C deltas → +1,934 and +19,834
- *"hiding the 115 `forgiving` sentences"* → 70, **and one sentence saying it was 115 when it was
  first measured**, because that drift is the argument against shape C, not a footnote to it
- `152` distinct strings stays (lowercased, and it is still 152); `224 of 685` stays
- the reproduce-it-yourself command stays and is checked to be the command actually run

**Verification:** `npx vitest run` — no assertion reads the header, so this must not move a single
test. `git diff` must show comment lines only.

**Commit:** `lisa commit-ticket --ticket-id T-016-03 --include src/pages/search.json.ts`

## Step 2 — Un-orphan the `blondies` assertion

**Change:** one expression at `src/pages/_search.json.test.ts:226`. The assertion means "a recipe
that never declared a washing-up line carries null, not zero"; it takes its subject from the
collection at test time instead of naming a slug that a peer has since annotated.

The neighbouring real-zero case (`memphis-dry-rub`) is untouched — that is the assertion that
actually separates absent from zero, and it is about a recipe that genuinely washes nothing rather
than about one nobody has read yet.

A comment records why the subject is derived, naming `dcd8ac6` and the path-list conflict, so the
next reader does not restore a slug and re-break the gate.

**Verification:** `npx vitest run` goes from 1,249/1,250 to 1,250/1,250. The number of tests does
not change; no assertion is deleted.

**Commit:** `lisa commit-ticket --ticket-id T-016-03 --include src/pages/_search.json.test.ts`

## Step 3 — `npm run verify`, exit code from the command

```
npm run verify; echo "EXIT=$?"
```

`check-recipes` → `recipes` → `vitest run` → `astro build` → `check-menus`. The exit code is read
from `$?` on the command itself, never from a pipeline.

**Pass condition:** `EXIT=0` with all 1,250 tests green.

**Known hazard:** this step regenerates `src/generated/recipes.json` and writes the shared `dist/`.
Both are peer-visible. `src/generated/recipes.json` is not on this ticket's path list and is not
committed by this ticket; if `npm run recipes` leaves it modified, that is a peer's `recipes/` edit
being picked up, and it is left in the working tree for whoever owns it — not committed here, and
not reverted either, since reverting it would be editing another ticket's output.

**If it fails on something this ticket owns:** fix it and repeat from step 1's verification.
**If it fails on something a peer owns:** record the failing assertion, the commit that caused it,
and which ticket's path list contains the fix. A failure nobody on the board may repair is the one
case that becomes a `block` with a named owner rather than a silent pass.

## Step 4 — `npm run verify:mobile`, exit code from the command

```
npm run verify:mobile; echo "EXIT=$?"
```

Runs **after** the card change — trivially satisfied, the card landed in `ddd4a71`.

Exit codes, and what each obliges:

| exit | meaning | response |
| --: | --- | --- |
| 0 | swept clean at 375, 390 and 768 | criterion met, record it |
| 1 | a real fault — sideways scroll or a target under 44px | **fix it here**; the card is this ticket's |
| 2 | *could not look* — `dist/` moved mid-sweep | no evidence either way; **run it again** |

Exit 2 is not a result. Generation 2 got it eight times and the honest response to a run that
produced no evidence is another run. T-015-03's `3956ace` now asks the build guard every hundred
pages, so a poisoned run aborts in under a minute instead of after thirteen — retries are cheap
enough to keep taking.

**Every attempt is recorded** in `progress.md` with its exit code, its duration and its abort
message. A tally of attempts is evidence; "it passed eventually" is not.

**Corroboration, not substitute:** `npm run verify:mobile:isolated` runs the same two sweeps at the
same three widths against a build directory no peer writes. `package.json`'s own note calls plain
`verify:mobile` the pre-merge run. If the real command never clears, the isolated result is what is
known and Review says exactly that, in those words.

## Step 5 — Measure the surface the sweep cannot see

Neither sweep types in the search box, so the card this ticket grew is on no page either script
loads. Measured directly instead, driving Chrome through `scripts/browser.mjs` from a throwaway rig
in the session scratchpad — `scripts/**` is outside the path list, so nothing is added to the repo.

Measured at 375, 390 and 768px, over the full 60-card results list, with no dial set and with all
three dials and both controls set:

- body scrolls sideways: must be **no** at every width
- every card link's tap target: must be **≥44px**
- median and tallest card height, and total page height, with the two lines and without

The growth is reported as measured, not softened. If a fault appears here that the sweep cannot
see, it is still this ticket's fault and gets fixed here.

## Step 6 — Review artifacts

`review.md` and `review-disposition.json` in `.lisa/attempts/T-016-03/3/work/`, then
`lisa check-disposition T-016-03`, then correct anything it reports.

The disposition follows the evidence:

- **pass** — both gates at exit 0, every criterion met or its deviation named and defensible.
- **block** — a criterion fails for a reason a later attempt or a person can actually act on, with
  `remedy_owner`, a one-sentence `ask` addressed to someone who did not do the work, and a
  read-only `check`.
- **note** — a criterion is disputed against cited evidence and the work itself needs no change.
  Generation 2 closed this way on the mobile gate; closing the same way twice on the same criterion
  would be reporting the same non-result again, so a note is only correct here if step 4 produces
  genuinely new evidence about *why* the criterion cannot be met.

## Testing strategy

**Already covered, and re-run rather than re-written** (21 assertions across two files, in the four
commits on the branch):

- the rule over the whole collection — 52 of 152 strings named, 224 of 685 recipes given a line,
  never more than two items, and every item `filter.md` raised named at the count it measured
- the boundary by name in both directions — `dutch oven`, `heavy pot`, `loaf tin`, `grill`,
  `foil pan` excluded; `springform pan`, `charcoal grill`, `comal`, `maamoul mould` named
- the fail-open direction — an unseen string is named
- sizes and materials never changing the answer, asserted as equalities over pairs
- the endpoint carrying all 416 levels and reasons verbatim, never one without the other, and
  neither key present on the 269 silent files
- `needs` equal to `worthNaming()`'s answer on all 685, absent rather than empty
- both sentences, including the two-item join and `an` before `ice cream maker` and `8-in`
- the silent cases by name: `conchas` (neither), `bagels` (slack, no kit), `mashed-potatoes` (kit,
  no slack)

**Not covered, deliberately, and each is stated in Review rather than left to be discovered:**

- **the rendered card's layout** — no browser runs in `npm run verify`, by `check-overflow.mjs`'s
  own design decision. Measured by hand in step 5; the permanent fix is S-015's, since `scripts/**`
  is not on this path list.
- **that 33% is an acceptable payload** — a judgement, argued in the header with its numbers. A
  byte-count assertion would fail on the next recipe anybody writes.
- **that the boundary is in the right place** — the rule's answer for all 152 strings is pinned, so
  a change is loud; whether the Dutch oven belongs on the other side of it is a decision, not a
  fact, and the header states it plainly so it can be argued with.

## Rollback

Every step is one file and one commit. Step 1 is comment text; reverting it restores the `c6c18c1`
figures. Step 2 is one expression; reverting it restores a failing test. Neither touches `GET()`,
the card, the rule or the stylesheet, so no rollback here can change what a reader sees.
