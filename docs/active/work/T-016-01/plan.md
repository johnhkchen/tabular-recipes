# Plan — T-016-01

Nine steps. Steps 1-3 are independently checkable; 4-6 are the pass and must run in order; 7-9
close it. Each of 1, 5, 8 and 9 is a commit unit.

---

## 1. Write `docs/knowledge/slack.md`

The standard, to the outline in `structure.md` §B. Written **before** the pass, because the pass
applies it.

**Verify.** Every slug named in it resolves to a file under `recipes/`
(`for slug in …; do ls recipes/*/$slug.cook; done`, exit code read from the loop). §2-§5 each
carry ≥ 2 named slugs. The four questions of the ticket's §1 each have their own section.

*Commit 1: `docs/knowledge/slack.md`.*

## 2. Point the header comment at it

`src/lib/slack.ts:23-37`, comment text only. One sentence naming the doc.

**Verify.** `git diff` on the file shows comment lines only — no change inside `SLACK_LEVELS`,
`readSlack()`, `slackWord()`, or the interfaces. `vitest run src/lib/slack.test.ts` green
(behaviour unchanged is the claim; the parser tests are what test it).

*Deferred into commit 4 with the standard's other pointers, or committed alone — either way
`src/lib/slack.ts` is its own `--include` path.*

## 3. Dump the 416

From the rebuilt `src/generated/recipes.json`: slug, category, counters, kit, cookware,
`handsOnMinutes/totalMinutes` + `handsOnEvidence`, level, reason. Sorted by `path`.

**Verify.** The dump has exactly 416 rows and the row count equals
`recipes.filter(r => r.slack).length` from the same file. Absent count is 269.

## 4. Adjudicate all 416

Read every row against `design.md` §B3, in blocks of ~40, in repository order. One record per
recipe: `slug · verdict · before · after · reason-after`. No row skipped, no row sampled.

Rules that bound the pass, restated so the reviewer can hold them:
- a level moves only when the author's own reason contradicts it under the standard;
- a moved level gets a rewritten reason in the same line;
- nothing is added to the 269;
- no line is removed.

**Verify.** 416 records; slugs unique; every slug present in the dump; every `after` in
`SLACK_LEVELS`; `held` records carry no reason rewrite; `changed` records carry one.

## 5. Apply the changes to `recipes/**/*.cook`

Scratch script, per `structure.md` §D3: exact-line match, abort on any mismatch.

**Verify.**
- `git status --porcelain recipes/` lists exactly the changed slugs' files and nothing else;
- `git diff --stat recipes/` shows **1 insertion + 1 deletion per changed file** and no other
  hunks;
- `git diff recipes/ | grep '^[-+]' | grep -v '^[-+][-+]' | grep -cv 'slack:'` is **0**.

*Commit 3: every changed `.cook`, by exact path.*

## 6. Re-measure

`npm run recipes`, then from the rebuilt `recipes.json`: the three-way distribution, the declaring
count, the absent count.

**Verify — the acceptance criteria, directly.**
- declaring count is **416** before and after; absent is **269** before and after;
- the after-distribution sums to 416;
- `slackProblem` is null on all 685 (nothing malformed was written);
- every changed reason is ≥ 5 words and ≤ 200 characters;
- `SLACK_LEVELS` still has three members, in the same order.

## 7. Write the work artifact `re-read.md`

Generated from step 4's records plus step 6's measurement, not hand-typed: the before/after
distribution table, the 416 verdict rows, the before/after of every changed line, the 269 count
both ways, and the `air-fryer-saba-shioyaki` reasoning in full.

**Verify.** The artifact's row count is 416 and matches the count `src/generated/recipes.json`
reports; the change list length equals the number of `changed` verdicts; the distribution table
is the one printed in step 6.

## 8. Write `docs/gaps/slack.md`

What the pass could not settle: the case for a fourth level or a split field, stated with its
evidence and explicitly **not implemented**; the lines whose reason belongs to `keeps` or to the
clock rather than to this field; the two identical-prose chickpea recipes.

**Verify.** `node scripts/menu-sections.mjs` (dry run) reports exactly what it reported before —
the new page is not a counter page and must not appear.

*Commit 4: `docs/gaps/slack.md`.*

## 9. The gate

```
npm run verify > /tmp/verify.log 2>&1
echo $?
```

Exit code taken from the command on the next line, never from a pipeline
(`what-the-checks-cost.md` §2). Expected ~7s warm. A non-zero exit blocks Review.

**Verify.** Exit code 0, and `git status --porcelain` shows no ticket-owned file left staged,
modified or untracked after the commits.

---

## Testing strategy

**No new tests.** `slack.test.ts` already holds the collection to every invariant this ticket can
break — whole-or-silent, vocabulary membership, re-readability, the five-word floor — and it holds
them over the *whole* collection rather than a sample, so a bad rewrite anywhere fails it. The
ticket forbids changing `readSlack()`/`slackWord()` behaviour, so there is no new behaviour to
cover; adding a test that asserts a distribution would freeze exactly the judgement this ticket
says is a judgement.

What that leaves uncovered, stated plainly rather than papered over:

- **The judgements themselves are not machine-checkable.** No test can say `air-fryer-saba-shioyaki`
  is `forgiving`. The mitigation is the audit trail: every change carries the author's original
  reason beside it in `re-read.md`, so a reviewer checks the argument, not the dish.
- **The `.cook` rewrite is checked by diff, not by test** — step 5's three checks are what stand
  in for one, and they are stronger here: they prove no other byte moved.

## Rollback

Every step before 5 writes only new files. Step 5 is one line per file across a listed set;
`git checkout -- recipes/` undoes it whole. Nothing is deleted at any point.
