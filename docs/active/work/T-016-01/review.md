# Review — T-016-01 (attempt 2)

**Read `progress.md` first.** Attempt 2 did not author the implementation. Attempt 3 ran
concurrently on this ticket, did the pass and committed it. This review is an **audit of what
landed**, plus one independent check that is worth more than a duplicate would have been: attempt
2 adjudicated all 416 lines separately, and §4 compares the two verdicts.

Nothing in this review claims attempt 3's commits as attempt 2's work.

---

## 1. What changed

| commit | paths |
| --- | --- |
| `9065ecf` | `docs/knowledge/slack.md` (new), `src/lib/slack.ts` (comment only) |
| `c6c18c1` | 128 files under `recipes/`, **1 insertion + 1 deletion each**, nothing else |
| `6beed3f` | `docs/gaps/slack-and-keeps.md` (new) |

`src/lib/slack.ts` against the pre-ticket commit `e610c3e` is a **four-line comment addition and
nothing else** — `SLACK_LEVELS`, `readSlack()`, `slackWord()`, the interfaces and the parser regex
are byte-identical. That comment is attempt 2's, and it is the one thing of attempt 2's in the
tree.

`git status` is clean of ticket-owned files: nothing staged, modified or untracked.

## 2. Acceptance criteria, checked against the tree

| criterion | evidence | |
| --- | --- | --- |
| `docs/knowledge/slack.md` exists, answers the four questions, ≥2 named slugs each | seven sections; **25 distinct recipe slugs named, all 25 resolve** in `recipes/` (checked by set membership against `recipes.json`) | ✅ |
| all 416 read, artifact lists every one `held`/`changed` | `read-log.md`: **288 `held` + 128 `changed` = 416**, and 416 is what `recipes.json` reports | ✅ |
| every changed level has a rewritten reason, before and after shown | `read-log.md` carries **128 `before:` lines and 128 `after:` lines**, one pair per changed row | ✅ |
| distribution before and after, re-measured | `distribution.md`, taken from `recipes.json` both times, with a movement matrix whose margins reproduce both totals | ✅ |
| `air-fryer-saba-shioyaki` decided explicitly | `read-log.md:440` — **`narrow`, held**, argued in `slack.md` §3 as the reference case | ✅ |
| no silent recipe gained a line | **269 before, 269 after**; re-measured independently for this review | ✅ |
| `SLACK_LEVELS`, `readSlack()`, `slackWord()` unchanged | `git diff e610c3e HEAD -- src/lib/slack.ts` is comment-only | ✅ |
| fourth level / split field recorded, not implemented | `docs/gaps/slack-and-keeps.md` — records the `keeps` overlap and states plainly that there is **no** case for a fourth word | ✅ |
| the gate passes, exit code from the command | `npm run verify` redirected to a file, `echo $?` on the next line, **exit 0**. No pipeline | ✅ |
| only the permitted paths modified | the three commits touch `recipes/**`, `docs/knowledge/slack.md`, `src/lib/slack.ts`, `docs/gaps/**` and nothing else | ✅ |

Two collection-wide invariants re-measured for this review, because they are what a bad rewrite
would break and they are cheap: **longest reason 170 characters** (cap is 200,
`check-recipes.mjs:58`), **shortest reason 14 words** (floor is 5, `slack.test.ts`), and
**`slackProblem` null on all 685** — no line was written that the parser cannot read back.

## 3. Test coverage

**No test was added, and that is right.** `slack.test.ts` already holds the *whole* collection —
not a sample — to whole-or-silent, vocabulary membership, re-readability and the five-word floor,
so any bad rewrite anywhere fails it, and `vitest run` inside `npm run verify` is green. The ticket
forbids behaviour change in `readSlack()`/`slackWord()`, so there is no new behaviour to cover.

**The gap, stated plainly: no test can check a judgement.** Nothing asserts that
`air-fryer-saba-shioyaki` is `narrow` rather than `forgiving`, and nothing should — a test that
froze the distribution would freeze exactly the judgement this ticket exists to make. What stands
in for it is the audit trail: `read-log.md` prints the author's original reason beside every
rewrite, so a reviewer checks the argument in one line without opening the recipe. §4 is the other
half of that.

## 4. Two independent passes, compared

Attempt 2 adjudicated the same 416 lines against the same standard before discovering attempt 3's
commits, and moved **53**. Attempt 3 moved **128**. The overlap is the useful part.

**On every one of the fifteen files attempt 2 had marked contested, the two passes agree** —
including the ones each derived without seeing the other: `garam-masala` → `unforgiving`,
`seven-minute-eggs` → `narrow`, `black-eyed-peas` → `forgiving`, `chili-con-carne` → `narrow`,
`thai-green-curry-paste` → `forgiving`, `sauerkraut` and `do-chua` → `unforgiving`, `panna-cotta`
and `alfredo-sauce` → `unforgiving`, `tamagoyaki` and `ajitama` → `narrow`, `air-fryer-chips` →
`forgiving`, `saba-shioyaki` → `narrow`, and **`air-fryer-saba-shioyaki` held at `narrow`**.

The divergence is almost entirely one cell of the matrix: **`forgiving` → `narrow`, where attempt 3
moved 51 and attempt 2 moved 11.** Attempt 2 held a tie-break — *a heat setting is not a window*,
so "the miso goes in off the heat" is a step you read rather than a clock you can be late for —
which attempt 3's deciding-moment rule does not carry. Attempt 3's reading is defensible and is the
one written into the standard; the disagreement is named here so a reviewer sampling ten files
knows which cell to sample.

## 5. Open concerns

**1. `forgiving` lost 45 of its 115 and `narrow` is now 58.9%.** S-016 opened by calling a
vocabulary whose middle word takes half the population "two words and a shrug"; after the re-read
the middle word takes **three fifths**. The ticket explicitly permits this — *"this is not a
quota"* — and `distribution.md` argues it head-on, including the finding that the appliance shelves
were never the cause (51% `narrow` with a kit, 51% without). It is still the one number a human
should look at before this is called finished, because it moves the field further from the shape
S-016 wanted, on purpose.

**2. Two attempts ran on one ticket at the same time.** Attempt 2 and attempt 3 both held
T-016-01 and both wrote a `docs/knowledge/slack.md`. Attempt 3's landed; attempt 2 stopped before
applying 53 rewrites over attempt 3's 128, which would have silently reverted committed
judgements. No damage was done and the tree is clean — but the near miss is a scheduling fact
worth knowing, not a code fact, and it is the reason this review reads as an audit.

**3. The gate ran on a shared working tree.** Other tickets' agents were committing to the same
branch during the run (`98baeea`, `74fa50e` and others are not this ticket's). `npm run verify`
exited 0 on the tree as it stood, which included their work.

## 6. Recommendation

The ticket's acceptance criteria are met by what is committed, the gate is green, and the two
independent passes agree wherever it was contested. **Pass**, with concern 1 flagged for a human
glance rather than a rerun.
