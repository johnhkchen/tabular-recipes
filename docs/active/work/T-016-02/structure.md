# T-016-02 — Structure

The blueprint. Which files change, in what shape, in what order. No code changes at all in this
ticket — the shape here is one added metadata line per recipe file, one new section in one prose
document, and the work artifacts.

---

## 1. Files, by what happens to them

### Modified — `recipes/**/*.cook`, up to 154 files

**One line added per file. Nothing else in the file is touched.** Every diff hunk in this ticket is
a single `+>> washing-up: …` line.

Placement: immediately after the **last `>>` line of the metadata block**, before the blank line
that separates metadata from steps.

```
 >> title: Challah
 >> category: Breads
 >> tags: bread, jewish, eggs, honey, braided
 >> counters: Bakery, Deli
 >> aka: challa, hallah, egg bread, braided egg bread
 >> pairs-with: chicken-noodle-soup
 >> servings: 12
 >> time: 4 hr
 >> slack: narrow — proof only until the braid holds a fingerprint slowly; …
+>> washing-up: the mixing bowl, the sheet pan, a small bowl for the egg wash
 
 >> step: stir, stand 10 min
```

The 154 are pinned by slug and path in `scratchpad/targets.json`, generated once from
`src/generated/recipes.json` at `HEAD = ed6e86d` before any edit. **The pinned list is the
ticket's ownership boundary**: every `--include` path passed to `lisa commit-ticket` comes from it,
and no file outside it is opened for writing.

Distribution of the 154 across directories (all under `recipes/`):

| directory | files | directory | files |
| --- | --: | --- | --: |
| `breads/` | 25 | `noodles/` | 4 |
| `cookies/` | 25 | `rice-beans-and-grains/` | 4 |
| `bars-and-brownies/` | 22 | `sandwiches-and-rolls/` | 4 |
| `cakes-and-loaves/` | 21 | `soups/` | 3 |
| `custards-and-puddings/` | 16 | `stews-and-braises/` | 3 |
| `pastry-and-doughs/` | 10 | `dressings-and-dips/` | 2 |
| `drinks/` | 6 | `sauces-and-gravies/` | 1 |
| `flatbreads-and-pancakes/` | 6 | `spice-blends-and-marinades/` | 1 |
| | | `toppings-and-pickles/` | 1 |

Three of those directories — `soups/`, `stews-and-braises/`, `rice-beans-and-grains/` — already
hold heavily-annotated files from S-008. The 10 files this ticket touches there are the blank ones
only, and the pinned list is what keeps them apart.

### Modified — `docs/gaps/filter.md`

**One new section appended, existing text untouched.** Nothing in the 7 August measurement is
edited, including the coverage table at lines 25-33 that states `washing-up` at 177 / 25.8%.

Insertion point: **after the closing "What would close each of these, ranked" list** (currently
ends at line 424, the paragraph beginning *"Not on this list, deliberately"*). The new section is
the last thing on the page, so the page still reads as *the 7 August survey, then what changed
since*.

Section shape:

```markdown
---

## The sink dial after T-016-02 — measured on 8 August 2026

<one paragraph: what the dial answered for before, what it answers for now, and the correction
that the story's 164 and 287 were sums of overlapping shelves>

### Coverage, before and after
<per-shelf table, all 22 counters, n / before / after>

### The new `washingUpCount` distribution
<count 0..n table over the whole answering population>

### What the stops should become
<the recommendation, with the pass-counts at the current 1/3/5 and at the proposed values,
and an explicit statement that this ticket does not change dials.ts and why>
```

**Every number in the new section carries the 8 August date in the heading**, so no reader can
mistake it for part of the earlier survey. This is Design decision 6.

### Created — `docs/active/work/T-016-02/`

Written to `.lisa/attempts/T-016-02/2/work/` and published by Lisa.

| artifact | contains |
| --- | --- |
| `research.md` | ✅ written — the re-measured table, the standard, the pool |
| `design.md` | ✅ written — scope, method, conventions, verification |
| `structure.md` | this file |
| `plan.md` | the ordered steps and the verification gates between them |
| `progress.md` | per-batch record: what was read, where the reading disagreed with the file |
| `findings.md` | the acceptance-criteria reports: the re-measured table, the standard paragraph, the blanks list, the before/after coverage, the distribution, the stops recommendation, the diff audit |
| `review.md` | the handoff |
| `review-disposition.json` | `{"disposition":"pass","reason":null}` or a block |

**`findings.md` is a deliberate addition and it is the direct lesson of the research.** Seven of
this ticket's ten acceptance criteria are *reports*, not code. S-008 put the same reports in a
`findings.md` and **that file was never published** — `docs/active/work/T-008-03/` holds only the
seven RDSPI artifacts, and `review.md` there cites a "rule 7" and a "rule 15" a reader cannot
follow. Writing the reports into `review.md` instead would make the handoff unreadable; writing
them into a file nobody publishes repeats the S-008 hole. So `findings.md` is written **and** its
key conclusions are restated inline in `review.md`, so the handoff stands alone if only the seven
standard artifacts survive.

### Not touched — and the diff must prove it

| path | why it might have been | why it is not |
| --- | --- | --- |
| `src/components/dials.ts` | the stops are wrong for the new pool | criterion 7: the right stops cannot be chosen until the data exists. Recommendation goes in `filter.md`. |
| `src/lib/washing-up.ts` | the model | it is correct and this ticket found nothing against it |
| `scripts/check-recipes.mjs` | the advisory is weak on this pool | that is a finding, not a change |
| `README.md` | the standard lives there | it is already right; the ticket adds no rule README lacks |
| existing `>> slack:` / `>> keeps:` / `>> capacity:` / `~timer{}` lines | adjacency | criterion 8; T-016-01 owns `slack` |
| the 139 already-annotated files | they are the precedent | re-reading them is not this ticket |
| `src/generated/recipes.json` | regenerated by every measurement | `src/generated/` is gitignored |

## 2. The interfaces this ticket writes against

No new interfaces. Two existing ones bound the work.

**The line grammar** (`src/lib/washing-up.ts:90`): comma-separated, trimmed, empties dropped.
Consequences the annotation must respect:

- **A comma inside an entry splits it.** `a bowl to mix, prove and knock back in` becomes three
  entries and three things. Purpose clauses must be comma-free — the 177 existing lines all are.
- `nothing` / `none` is the whole line or a hard error.
- No entry may be a bare number or `3 items`.
- An entry beginning `two`/`three`/a digit trips the plural advisory.

**The counting contract** (`README.md:105-118`): count what holds food; do not count what every
recipe would list. The conventions table in `design.md` §2 is the pool-specific application, and it
is reproduced in `findings.md` as the standard paragraph the acceptance criteria ask for.

## 3. The scratchpad tooling — not part of the deliverable

Three throwaway scripts under the session scratchpad. **None is committed; `scripts/` is not this
ticket's, and none of them decides anything.**

| script | job | what it may not do |
| --- | --- | --- |
| `measure.mjs` | coverage counts per shelf, distribution, before/after | already written; reads only, proposes nothing |
| `dump.mjs` | print N files: metadata block + every step label and its prose, Cooklang markup flattened | **prints every step of every file — never summarises, samples or truncates** |
| `annotate.mjs` | take a `slug → line` map and insert it after the last `>>` line | refuses a file that already declares; refuses a slug not in the pinned list; writes exactly one line |

`annotate.mjs` is the one that touches recipe files, so it is deliberately dumb: it does not read
steps, does not know what a bowl is, and cannot produce a line. **Everything between reading the
prose and typing the entry is a person's judgement**, which is the whole point of the field.

## 4. Ordering — what must happen before what

```
pin the tree and the pool  (targets.json, git status clean, HEAD recorded)
        │
        ├─► read the 139  ─►  the standard paragraph  ─►  [STOP GATE]
        │                     if inconsistent: stop and report, annotate nothing
        │
        └─► batch 1..7 : dump ─► read ─► author ─► insert ─► `npm run check` on the batch
                │                                             (exit code read bare)
                ▼
            after every batch: commit through lisa commit-ticket with pinned --include paths
                │
                ▼
        re-measure  ─►  before/after table, distribution, blanks list
                │
                ▼
        docs/gaps/filter.md section  ─►  commit
                │
                ▼
        full `npm run verify`  ─►  diff audit  ─►  findings.md, review.md, disposition
```

**The stop gate is real and it is first.** The ticket says: *"If the existing 139 turn out to be
inconsistent with each other, say so and stop, rather than inventing a third standard on top of
two."* Research already ran that gate and it passed — the 139 conform to `README.md:97-127`. The
structure records it as a gate anyway, because if any batch turns up a systematic contradiction
with the 139, the correct action is still to stop and report rather than to widen the standard.

**Batches are ordered by size of silent block, largest first**, which is the ticket's own
instruction: *"Order the work by what the dial can act on."*

| batch | files | why here |
| --: | --- | --- |
| 1 | `breads/` 25 | the largest block, and the case that defines the same-bowl convention |
| 2 | `cookies/` 25 | the largest block that defines the dry-bowl/wet-bowl convention |
| 3 | `bars-and-brownies/` 22 | one pan, mostly; fast once 1 and 2 fix the conventions |
| 4 | `cakes-and-loaves/` 21 | tins and racks |
| 5 | `custards-and-puddings/` 16 | saucepans, sieves, ramekins, water baths |
| 6 | `pastry-and-doughs/` 10 + `flatbreads-and-pancakes/` 6 | doughs that rest |
| 7 | the tail 29 — `drinks/` 6, `noodles/` 4, `rice-beans-and-grains/` 4, `sandwiches-and-rolls/` 4, `soups/` 3, `stews-and-braises/` 3, `dressings-and-dips/` 2, and one each from `sauces-and-gravies/`, `spice-blends-and-marinades/`, `toppings-and-pickles/` | where `nothing` and the honest blanks live |

Batch 7 is last on purpose: it holds the files most likely to be blank or `nothing`, and those are
the calls best made after 125 files of calibration.

## 5. Failure and recovery

**If the run is cut off mid-way**, the state is recoverable without re-reading: committed batches
are in the history, `progress.md` names which batch was last committed, and `targets.json` pins the
remainder. A resumed run re-dumps only the uncommitted batches.

**If a shelf cannot reach 100%**, criterion 3 governs: the artifact names *exactly which recipes*
were left blank and why, by slug. A count is explicitly not enough. That list goes in
`findings.md` and is restated in `review.md`.

**If `npm run check` fails on a batch**, the batch is not committed. The failure modes are
mechanical — a comma inside a purpose clause, a stray `nothing`, a number — and each is fixed in
the offending line before the batch moves on.

**If `unaccountedCookware` warns**, it is read and either the line is fixed or the warning is
overruled in writing, per-slug, in `progress.md`. It is advisory by design, and on this pool it
will be nearly silent because most bakery files name no cookware — which is itself a finding.
