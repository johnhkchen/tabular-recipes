# T-016-02 — Plan

Thirteen steps. Steps 3–9 are the annotation batches and each ends in its own commit, so a run cut
off anywhere leaves committed, verified, complete shelves behind it.

Every acceptance criterion is mapped to a step in §3.

---

## 1. The steps

### Step 0 — Pin the tree, the pool, and the base

- `git status --porcelain recipes/ docs/gaps/` → must be empty. Record `HEAD`.
- `find recipes -name '*.cook' | wc -l` → 685.
- `grep -rl 'washing-up' recipes/ | wc -l` → 177.
- Write `scratchpad/targets.json`: the 154 slugs + paths on Bakery · Panadería · Cha Chaan Teng.
- **Verify:** the three counts above match research; `targets.json` has 154 entries, all with
  `washingUp === null`.

*Done in Research; re-run bare at the top of Implement so the numbers are the ones the edit
actually started from.*

### Step 1 — The stop gate: read the 139 and write the standard paragraph

- Dump all 177 existing lines and read them.
- Write the one-paragraph standard statement plus the conventions table into `progress.md` §1.
- **Gate:** if the 139 contradict each other, **stop**: write `findings.md` with the contradiction,
  annotate nothing, and set the disposition to `block` with the contradiction as the reason.
- **Verify:** the paragraph cites `README.md:97-127` and names at least one existing line as the
  anchor for every convention in the table.

*Research ran this: the 139 conform. The gate stays in the plan because a batch could still turn up
a systematic contradiction, and the response would be the same.*

### Step 2 — Build the two throwaway tools

- `scratchpad/dump.mjs` — prints, for a list of paths: the full metadata block, then every
  `>> step:` label and its prose with `@ingredient{qty}`, `#cookware{}` and `~timer{}` markup
  flattened to plain words. **No truncation, no summarising.**
- `scratchpad/annotate.mjs` — takes `{slug: line}`, refuses a slug not in `targets.json`, refuses a
  file that already has a `washing-up` line, inserts one line after the last `>>` of the metadata
  block, writes nothing else.
- **Verify:** run `dump.mjs` on `recipes/breads/challah.cook` and check every one of its six steps
  is present. Run `annotate.mjs` in dry-run on one file and confirm the diff is exactly one added
  line.

### Steps 3–9 — The seven annotation batches

Same shape every time. Batch order and contents are fixed in `structure.md` §4.

| step | batch | files |
| --: | --- | --: |
| 3 | `breads/` | 25 |
| 4 | `cookies/` | 25 |
| 5 | `bars-and-brownies/` | 22 |
| 6 | `cakes-and-loaves/` | 21 |
| 7 | `custards-and-puddings/` | 16 |
| 8 | `pastry-and-doughs/` + `flatbreads-and-pancakes/` | 16 |
| 9 | the tail (9 directories) | 29 |

Per batch:

1. **Dump** the batch in sub-groups of ~10 files.
2. **Read** each file to the end. For each, decide the vessels from the *steps*, not the
   `#cookware{}` list.
3. **Author** the line, or decide it is blank/`nothing` and record the reason.
4. **Insert** with `annotate.mjs`.
5. **Check:** `node scripts/check-recipes.mjs <batch paths>` run **bare**, exit code read from
   `$?` on its own line. Never through a pipe. Fix any failure before continuing.
6. **Record** in `progress.md`: the batch's count distribution, every row where the reading
   disagreed with what the file names, and every blank with its reason.
7. **Commit:** `lisa commit-ticket --ticket-id T-016-02 --message "<message>" --include <paths…>`,
   paths taken from `targets.json`, never typed by hand and never `-A`.

**Verify per batch:** `check-recipes` exit 0; `git status --porcelain recipes/` clean of this
ticket's files after the commit; the commit's diff is N added lines all matching `^\+>> washing-up:`
and 0 removed lines.

### Step 10 — Re-measure

- `npm run recipes` (rewrites the gitignored `src/generated/recipes.json`).
- `scratchpad/measure.mjs` → per-shelf before/after for all 22 counters, the new
  `washingUpCount` distribution, and the pass-counts at stops 1/3/5 and at candidate stops.
- **Verify:** Bakery, Panadería and Cha Chaan Teng each read 100% **or** the shortfall equals the
  blanks list exactly, slug for slug. A mismatch here means a file was missed, not that a blank was
  intended.

### Step 11 — `docs/gaps/filter.md`

- Append the dated section per `structure.md` §1. Do not edit the 7 August table.
- **Verify:** `git diff docs/gaps/filter.md` shows additions only, and every number in the addition
  is reproducible from `measure.mjs`.
- Commit through `lisa commit-ticket --include docs/gaps/filter.md`.

### Step 12 — The full gate and the diff audit

- `npm run verify` — **bare, exit code read from `$?`**, not piped.
- `git diff <base>..HEAD --stat` → only `recipes/**` and `docs/gaps/filter.md`.
- `git diff <base>..HEAD -- recipes/ | grep '^-'` → **must be empty apart from the `---` file
  headers.** This is the evidence for criterion 8: no `slack`, `keeps`, `capacity` or timer line
  was removed or rewritten.
- `git diff <base>..HEAD -- recipes/ | grep -c '^+>> washing-up:'` → equals the number annotated;
  `grep '^+' | grep -v '^+++' | grep -vc '^+>> washing-up:'` → **0**.
- `git diff <base>..HEAD -- src/` → **empty**, which is criterion 7 for `dials.ts`.
- **Verify:** all five above, each exit code read from its own command.

### Step 13 — Findings, review, disposition

- `findings.md`: the re-measured table, the standard paragraph, the blanks list with reasons, the
  before/after coverage, the new distribution, the stops recommendation, the diff audit.
- `review.md`: the handoff, restating the key conclusions inline so it stands alone.
- `review-disposition.json`.
- `lisa check-disposition T-016-02`; correct anything it reports.

## 2. Testing strategy

**No code changes, so no new tests.** The verification is data-shaped, and it is layered:

| layer | what it catches | when it runs |
| --- | --- | --- |
| `check-recipes.mjs <batch>` | malformed line, stray `nothing`, number claim, plural entry, unaccounted cookware | after every batch |
| `git diff` of the batch commit | anything changed that is not the one line | after every commit |
| `npm run recipes` | cross-recipe invariants; throws on a washing-up problem | step 10 |
| `washing-up.test.ts` collection test | `count !== items.length` anywhere | inside `npm run verify` |
| `npm run verify` | the whole build: check, parse, 1000+ tests, astro build, menus | step 12 |
| the diff audit | criteria 6, 7, 8, 10 | step 12 |

**Two things no check can see, and both are stated rather than mitigated:**

1. **A line that forgets a bowl the file never names.** Invisible to every tool in the repository.
   This is the reason the field is authored. The only defence on offer is that the reading was done
   file-by-file and its disagreements recorded per-slug in `progress.md`, so a reviewer can
   disagree with a specific line instead of with a total.
2. **`unaccountedCookware` is weak on this pool.** Most bakery files name no `#cookware{}` at all,
   so the advisory that fired 7 times across S-008's 145 files will fire on almost nothing here.
   The number it fires is itself reported.

**On the gate's exit code.** Every gate command in this plan is run bare with `echo "exit:$?"` on
the following line, or under `set -o pipefail`. `npm run check | tee log` reports `tee`'s status
and would report success on a failing gate. This is acceptance criterion 9 and it applies to every
run, not just the last one.

## 3. Acceptance criteria → step

| # | criterion | step | evidence |
| --: | --- | --- | --- |
| 1 | four-shelf table re-measured and restated **before annotation** | 0 | `research.md` §3, restated `findings.md` §1 |
| 2 | the 139 read first; standard stated in one paragraph, or the inconsistency named and stop | 1 | `findings.md` §2 + conventions table |
| 3 | Bakery/Panadería/Cha Chaan Teng at 100% **or** the exact blank list | 3–9, 10 | `findings.md` §4 |
| 4 | every deliberate blank listed with its reason | 3–9 | `findings.md` §4, per-slug |
| 5 | per-shelf before/after coverage, re-measured | 10 | `findings.md` §5 |
| 6 | nothing derived; the reading was file-by-file | 2, 3–9 | `progress.md` per-batch disagreement rows |
| 7 | `dials.ts` unchanged; distribution + stops recommendation in `filter.md` | 11, 12 | `git diff -- src/` empty |
| 8 | no `slack`/`keeps`/`capacity`/timer change — diff and show it | 12 | removed-lines grep empty |
| 9 | gate's exit code from the command, not a pipeline | 3–9, 12 | every run bare with `$?` |
| 10 | only `recipes/**`, `docs/gaps/filter.md`, `docs/active/work/T-016-02/**` modified | 12 | `git diff --stat` |

## 4. Risks and how each is handled

**Volume.** 154 files is the largest annotation job in the story. Handled by the batch structure:
each batch commits independently, so partial completion is still whole shelves' worth of trustable
data plus an honest record of what remains. If the run is cut short, `progress.md` says exactly
where it stopped and criterion 3's blank list becomes a remaining-work list, stated as such rather
than dressed up as intent.

**Inflation.** The pool's dominant risk. 154 lines that all read *bowl, tin, rack* would satisfy
every check in the repository and destroy the field's ability to compare. Handled by the same-bowl
convention being decided in batch 1 and applied consistently, and by the distribution being
reported: if the bakery mean lands far above the collection's current 2.13 with no reason a reader
can see, that is a flag the artifact must raise about its own work rather than hide.

**Comma in a purpose clause.** Silently becomes two entries and inflates the count by one.
`check-recipes` will not catch it — it is a legal line. Handled by keeping purpose clauses
comma-free (all 177 existing lines are) and by eyeballing the parsed counts in step 10 against the
authored intent.

**Collision in `recipes/`.** S-016 serialises the four `recipes/`-writing tickets for this reason.
Handled by exact `--include` paths from the pinned list and by never using the ordinary index.

**Scope creep into the tail.** 508 recipes are blank and only 154 are this ticket's. Handled by
`targets.json` being the ownership boundary and by `annotate.mjs` refusing anything outside it.

**The stretch.** Japanese Home Cooking (35 blank files) is a fourth clean shelf and is attempted
**only** if steps 3–12 are complete and verified. It is not planned work; if it is not reached, the
before/after table shows it unchanged at 3/38 and nothing claims otherwise.
