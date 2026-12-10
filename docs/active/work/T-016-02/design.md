# T-016-02 — Design

Research found the standard already written down (`README.md:97-127`), the 139 conforming to it,
and a target pool of **154 distinct recipes** rather than the ticket's 164. The design questions
left are: *which pool*, *how the reading is done*, *where the blank line falls*, and *what goes in
`filter.md`*.

---

## Decision 1 — Scope: the three shelves, all 154, and nothing else

### Options

**A. The ticket's literal pool: Bakery · Panadería · Cha Chaan Teng (154 distinct).**

**B. All 508 unannotated recipes.** The story's framing is "the other five hundred", and the
ticket's title says so.

**C. The 154 plus the cheapest of the tail** — Japanese Home Cooking is 35 blank files and would
take a fourth shelf to 100%.

### Chosen: A, with C as an explicit stretch that is only started if A is complete and verified

The ticket settles this itself, twice, and both statements point the same way:

> If the ticket runs out of room, having finished three shelves completely beats having
> half-finished nine — a shelf at 100% is a shelf a reader can trust, and a shelf at 50% is the
> exact failure this ticket exists to fix.

and the acceptance criterion is scoped to *"Bakery, Panadería and Cha Chaan Teng reach 100%"*. B is
rejected not because 508 is impossible but because it is the failure mode the ticket names: a sweep
that stops at 60% leaves nine shelves each half-trustworthy, which is worse than the status quo
because a partly-annotated shelf *looks* like an answer.

C is kept as a stretch rather than a plan. It is a separate shelf, so starting it cannot damage A,
and it is a clean 100% if reached. It is not promised, and the before/after table will show it as
untouched if it is not reached.

**Rejected: treating the pool as 164.** The ten double-shelved recipes are ten files, not twenty.
Writing the artifact against 164 would make the "100%" claim unverifiable against
`recipes.json`. The artifact restates the table with distinct counts and says why it differs.

## Decision 2 — The standard: adopt `README.md` verbatim, do not restate it as a new one

### Options

**A. Reconstruct the missing `findings.md` numbered rules and publish them as the standard.**
**B. Cite `README.md:97-127` as the standard, and publish only the *new* judgements this pool
forces — the ones README does not decide.**
**C. Write a fresh bakery-specific standard.**

### Chosen: B

C is the third standard the ticket forbids. A is tempting — the missing `findings.md` is a real
hole in the record — but reconstructing rules by number from citations invites getting a number
wrong, and the numbers were never the authority: `README.md` was. What A would add over B is a
renumbering, not a rule.

So the work artifact states in one paragraph that the 139 follow `README.md`, quotes the four
operative rules, and then adds a short **conventions table for the calls README does not make**.
Those calls are the genuinely new content, and every one is anchored to an existing line among the
139 rather than invented:

| the call | ruling | anchored on |
| --- | --- | --- |
| one bowl used four times | **one entry** | `challah` reads as one bowl; README's "one entry is one thing" |
| dry bowl + wet bowl | **two entries** | `country-fried-steak`: flour dish and egg-wash bowl are separate |
| the egg/milk wash | **one entry** (`a small bowl for the wash`) | `seared-halloumi`: `a small bowl for the hot honey` |
| the tin/tray the thing bakes in | **one entry** | `crispy-chickpeas`: `the sheet pan` |
| a cooling rack | **one entry, only when the recipe's steps put food on it** | `french-fries`: `a rack to rest them on`; `air-fryer-salmon` names a plate it was pressed on |
| the storage tin/jar | **one entry, only when a step puts the food into it** | `soy-sauce-chicken`: `a jar to keep it in` |
| the proving bowl vs the mixing bowl | **one entry if the dough rises where it was mixed** | the same-bowl reading above |
| a saucepan for syrup/custard/ganache | **one entry** | `roasted-brussels-sprouts`: `a small pan for the balsamic syrup` |
| a sieve to sift flour | **one entry** | `kitchari`: `a sieve to rinse the rice and dal in` |
| a rolling pin, brush, whisk, spatula, cutter, piping bag | **not counted** | 177 lines contain no utensil; S-008 overruled all 7 utensil warnings |
| the paper liner, parchment, cling film | **not counted** | disposable; nothing goes in the sink |
| the oven, hob, fridge, freezer, microwave | **not counted** | `NEVER_WASHED` in `washing-up.ts:45-49` |
| a stand mixer bowl | **one entry**, called `the mixer bowl` | it holds food; README counts "machine parts" |
| the glass you drink it out of | **not counted** | README: "do not count the plate you eat off" |

The piping bag is the closest call on that list. It holds food, which argues for counting it; it is
also usually disposable and, for the pool at hand, appears in a handful of files. It is excluded
and the exclusion is recorded here so a reviewer can disagree with a rule rather than with 154
lines.

## Decision 3 — How the reading is done: batched condensed dumps, one file at a time

### Options

**A. `Read` each of the 154 files individually.** 154 tool calls.
**B. Condensed dumps of ~12 files at a time** — full metadata block plus every step label and its
prose, markup flattened — then author 12 lines.
**C. Grep for vessel words and fill in the gaps.**

### Chosen: B

C is derivation with extra steps and is forbidden outright by the ticket's §3 and by
`washing-up.ts:1`. It is also the approach that provably fails: `challah` names no vessel at all
and is three things to wash.

A and B read exactly the same bytes — the dump is `cat` with the Cooklang `@ingredient{}` /
`#cookware{}` / `~timer{}` markup flattened so the prose is legible. B is chosen because 154
individual reads is 154 chances to lose the thread, and S-008 used the same method for 145 files
with a measured outcome (0 plural warnings, 7 utensil warnings all correct). The dump prints
**every step of every file** — nothing is summarised, sampled or truncated — which is what makes
this a file-by-file reading rather than a survey.

The evidence that it *was* file-by-file goes in `progress.md` as a per-batch table of the rows
where the reading disagreed with what the file names, which is the shape S-008 used and the only
shape that shows work rather than asserting it.

**The insertion is mechanical and the reading is not.** A small scratchpad script takes a
`slug → line` map and inserts the line into the metadata block. It proposes nothing; it refuses a
file that already declares; it is not committed, because `scripts/` is not this ticket's.

## Decision 4 — Where the line goes in the file

`washing-up` renders under `slack` and beside the clock. Across the existing 177, the line sits
inside the `>>` metadata block, after `slack` where a `slack` line exists. The three target shelves
have `slack` on some files and not others.

**Chosen:** insert immediately **after the last `>>` line of the metadata block**, before the blank
line that starts the steps. That is what S-008's inserter did, it keeps the diff to one added line
per file, and it means the reader of a diff sees `+>> washing-up:` and nothing else.

**Rejected:** insert after `slack` specifically. It would put the line in two different places
depending on whether `keeps` follows, for no gain — the parser is order-independent.

## Decision 5 — What counts as "blank on purpose", and how many are expected

The ticket and the story both insist absent is a real answer:

> Leaving those blank and saying how many is success, not a shortfall.

The design commits to a **stated test** rather than a quota, because a quota would invent blanks:

> Leave the line blank when the recipe's steps do not determine the vessels — when two cooks
> reading the same file would honestly put different things in the sink, and not merely a
> different number of them.

Expected shapes in this pool: drinks assembled in the glass they are served in (the boundary case
is whether a shaker or a pot exists); a few `Dressings & Dips` that may genuinely be `nothing`; and
anything whose steps are written at a level of abstraction that names no operation at all.

**`nothing` is available and will be used where earned** — it is currently used exactly once in the
whole collection, and a dry-shake dressing is the same case as `memphis-dry-rub`. `nothing` is not
a blank: it is a positive answer of zero, and it is the one that most changes what the dial does at
its lowest stop, so it gets used only where a step could not put food in any vessel.

Every blank is listed by slug with its reason. A count alone is explicitly not enough.

## Decision 6 — `filter.md`: a new dated section, and no edit to the existing coverage table

### Options

**A. Update the coverage table at `filter.md:25-33` in place** (177 → new figure).
**B. Add a new dated section and leave the 7 August table alone.**
**C. Both.**

### Chosen: B

`filter.md`'s header says *"Measured on 7 August 2026, against 685 recipes"* and the page's whole
credibility rests on every number in it being from that one measurement. Editing 177 to a new value
in place would leave a table dated 7 August carrying an 8 August figure, and the next reader could
not tell which other cells had moved. A is rejected for that reason; C is A plus B and inherits A's
problem.

The new section carries its own date line, states the before and after, gives the full
`washingUpCount` distribution over the newly enlarged answering population, and makes the stops
recommendation. It also has to say plainly that the stops recommendation is **not acted on here**
and name the ticket-shaped thing that would act on it.

**The stops question, framed rather than answered.** The current stops are 1/3/5 and pass 56/154/175
of 177. What the recommendation needs is the same three numbers against the new distribution, plus
the observation that the top stop's job is to exclude and it currently excludes two recipes. The
recommendation itself is written after the annotation, from the measurement, not before it.

**`dials.ts` is not opened.** Not read-and-restored, not touched. The `git diff` at Review shows it.

## Decision 7 — Verification strategy

No code changes, so there are no new tests. What stands in:

| risk | check | why it is the right check |
| --- | --- | --- |
| a malformed line | `npm run check` — hard error by design | `check-recipes.mjs:239` |
| a number written into a line | hard error by design | `readWashingUp` `isNumberClaim` |
| an entry that is secretly two things | `pluralEntries` advisory | fired 0 times on S-008's 145 |
| a line omitting a vessel the file names | `unaccountedCookware` advisory | **weak on this pool** — most files name no cookware |
| anything other than the line changed | `git diff` filtered to `+>>` lines | the acceptance criterion asks for it |
| `slack`/`keeps`/`capacity` disturbed | diff of removed lines must be empty | criterion 8 |
| `dials.ts` touched | `git diff --stat src/` empty | criterion 7 |
| count/list disagreement | `washing-up.test.ts` collection test | runs over all annotated |
| the build | `npm run verify` | full gate |

**The gate's exit code is read from the command, never through a pipe.** `npm run check` piped to
`tee` reports `tee`'s status. Runs are either bare with `echo "exit:$?"` on the next line, or under
`set -o pipefail`. This is criterion 9 and it is a one-line discipline.

**The gap no check closes** is the one the field exists for: a line that forgets a bowl the file
never names. Nothing in this repository can see it. The only defence is that the reading was done
and recorded, which is why `progress.md` carries the disagreement rows rather than a total.

## Decision 8 — Commit granularity

Five to seven commits, one per batch of roughly 25 files, each through
`lisa commit-ticket --ticket-id T-016-02 --include <exact paths>`, paths generated from the pinned
target list rather than typed. Batching by **category** rather than by shelf, because the reading
is category-shaped — 25 cookies read as one body of work and 25 breads as another, while "Bakery"
is 107 files spanning both.

Rejected: one commit at the end. 154 files in one commit is unreviewable, and a crash mid-run would
lose the whole reading.

Rejected: one commit per file. 154 serialised transactions against a shared branch, for no gain.

## What this design does not do

- It does not change `dials.ts`, `washing-up.ts`, `check-recipes.mjs`, or any test.
- It does not regenerate `src/generated/recipes.json` into a commit. Measurement runs regenerate it
  locally; the file is restored to its committed state before finishing, and the Review diff proves
  it. *(If it turns out that leaving it stale makes the final measurement unreadable, the fallback
  is to measure from the `.cook` files directly rather than to commit the build product.)*
- It does not re-read the existing 139. They conform; re-reading them is T-016-01's pattern for
  `slack`, and this ticket's equivalent finding is that the standard was already written down.
- It does not touch the seven-shelf tail, Japanese Home Cooking (unless the stretch is reached), or
  the 173 recipes on none of the named shelves. The before/after table shows them unchanged.
