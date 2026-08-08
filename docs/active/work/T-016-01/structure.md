# Structure — T-016-01

## A. Files

### Created

| Path | What it is |
| --- | --- |
| `docs/knowledge/slack.md` | the standard. Injected into agent context; the thing a code comment could not be |
| `docs/gaps/slack.md` | the recorded case for a fourth level / a split field, and the lines that should not have earned one |
| `docs/active/work/T-016-01/research.md` `design.md` `structure.md` `plan.md` `progress.md` `review.md` `review-disposition.json` | RDSPI |
| `docs/active/work/T-016-01/re-read.md` | **the work artifact**: 416 verdicts, before/after distribution, every changed line's before and after, the 269 count both ways, the saba decision |

### Modified

| Path | Change |
| --- | --- |
| `recipes/**/*.cook` | one line each — `>> slack: …` — on the recipes whose verdict is `changed`. Nothing else in the file moves |
| `src/lib/slack.ts` | header comment only: one pointer to `docs/knowledge/slack.md` in the block at `:23-37`. `SLACK_LEVELS`, `readSlack()`, `slackWord()`, the interfaces and the parser regex are untouched |

### Not touched

`scripts/normalise.mjs`, `scripts/check-recipes.mjs`, `src/components/Timeline.astro`,
`src/lib/slack.test.ts`, `src/lib/keeps.ts`, `src/generated/` (gitignored, rebuilt), the 269
silent recipes, and every `>> keeps:` / `>> washing-up:` / `>> capacity:` line in the collection.

---

## B. `docs/knowledge/slack.md` — shape

Follows the house form of `scaling.md` and `what-the-checks-cost.md`: a **"Read this before…"**
opener, its boundary stated once, re-measured tables, real slugs throughout, no abstraction that
is not immediately cashed out in a file you can open.

```
# Slack
  opener: read this before you write or change a `>> slack:` line
  the measurement, 8 August 2026: 685 / 416 / 269, and the three-way split
1. The one sentence           — what it costs to be late; never how hard you concentrate
2. What the window is measured on  — doneness · temperature · texture and set · safety
                                     (≥2 named slugs each)
3. Who is holding the timer   — cook-held / vessel-held-and-lookable / vessel-held-and-blind
                                the second-look rule and its guard; which field carries it
4. Worse, or not the dish     — the sharpening of slack.ts:33-36, tested on ten files (§C below)
5. Why absent is right        — what a recipe must be able to name; the three impostors
6. Writing the line           — the sentence shape, the two limits (5 words, 200 chars)
7. What this standard does not settle — pointer to docs/gaps/slack.md
```

Every one of §2-§5 carries **at least two named recipe slugs** as worked examples, per the
acceptance criteria, and every slug named is one that exists in `recipes/`.

---

## C. The ten files `slack.ts:33-36` was tested against

The order is fixed here so the doc, the work artifact and this blueprint agree.

| # | slug | level today | what the reason says | *still dinner / gone* verdict |
| --- | --- | --- | --- | --- |
| 1 | `hollandaise` | unforgiving | a minute between thickened and scrambled, no straining it back | **held** |
| 2 | `mole-poblano` | unforgiving | a chile taken to smoke is bitter through the whole pot | **held** |
| 3 | `gumbo` | unforgiving | scorched flour and a pot to start again | **held** |
| 4 | `carne-asada` | narrow | "still a taco, just a chewy one" | **held** — it says the words |
| 5 | `seven-minute-eggs` | unforgiving | running yolk or chalky ring, no way back | **failed** — chalky is edible |
| 6 | `air-fryer-halloumi` | unforgiving | sets to squeaking rubber on a cold plate | **failed** — it is eaten |
| 7 | `smoked-turkey-breast` | unforgiving | ten degrees past and it is dry | **failed** — dry turkey is served |
| 8 | `beef-stroganoff` | narrow | sour cream splits and does not come back | **failed** — that is gone |
| 9 | `buri-teriyaki` | narrow | syrup to burnt sugar in twenty seconds, no scraping it back | **failed** — gone |
| 10 | `adobo-para-al-pastor` | narrow | a guajillo past thirty seconds is bitter through every slice | **failed** — the jar is binned |

**Four held, six failed.** The failures split evenly — three levels too high, three too low —
which is why the fix is a sharper question rather than a shift. The sharpening (`design.md` A3):
*is it still the dish you set out to make?* re-decides all six the way the files read, and leaves
the four alone.

---

## D. The judgement pass — internal organisation

Not code shipped; the shape the work takes.

1. **Dump** — `src/generated/recipes.json` → one line per declaring recipe: slug, category,
   counters, kit, cookware, `handsOnMinutes/totalMinutes` + evidence, level, reason.
   Sorted by path so the artifact's order is the repository's order and is reproducible.
2. **Adjudicate** — every line read against §B3 of `design.md`, in blocks, producing one record
   per recipe: `slug · verdict · level-before · level-after · reason-after`.
   The verdict file is the single source for both the edits and the artifact table.
3. **Apply** — a scratch script reads the verdict file and rewrites `>> slack:` in each changed
   `.cook`. It **matches the exact line it expects** and aborts the whole run on any mismatch,
   count drift, or a level outside `SLACK_LEVELS`. No regex rewriting across the collection.
4. **Re-measure** — `npm run recipes`, then re-derive the distribution and the absent count from
   the rebuilt `recipes.json` rather than from the verdict file, so the artifact's after-table is
   evidence and not bookkeeping.
5. **Render** — the artifact is generated from (2) + (4), so the 416 rows cannot drift from the
   files.

### Invariants the apply step enforces

- 416 records in, 416 records out; every slug unique and present in the collection.
- `level-after ∈ SLACK_LEVELS`; changed reasons **≥ 5 words** and **≤ 200 characters** (the two
  limits `slack.test.ts` and `check-recipes.mjs:58` already hold the collection to).
- Exactly one `>> slack:` line touched per changed file, and no other byte of the file differs.
- Recipes with no `>> slack:` line are never opened.

---

## E. Ordering

The order matters in two places and nowhere else.

1. **`docs/knowledge/slack.md` is written before the pass.** The standard is what the pass
   applies; writing it afterwards would make it a description of what was done.
2. **Every `.cook` edit lands before `npm run recipes` and the gate.** The after-distribution is
   only evidence if it is measured on the rebuilt file.

`docs/gaps/slack.md` is written last, because it records what the pass turned up.

## F. Commit units

| # | Message | `--include` |
| --- | --- | --- |
| 1 | the standard, written down where an annotator reads it | `docs/knowledge/slack.md` |
| 2 | point the header at the standard | `src/lib/slack.ts` |
| 3 | re-read the 416 against the standard | every changed `recipes/**/*.cook`, listed exactly |
| 4 | record what the re-read could not settle | `docs/gaps/slack.md` |

Work artifacts under `docs/active/work/T-016-01/` are published by Lisa from the attempt
directory; they are not passed to `commit-ticket` here.
