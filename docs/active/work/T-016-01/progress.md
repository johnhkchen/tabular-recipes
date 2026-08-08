# Progress — T-016-01 (attempt 2)

## What happened

**Attempt 2 did not author the implementation. Attempt 3 did, concurrently, and it is committed.**
This file records the whole sequence rather than presenting attempt 3's commits as attempt 2's
work.

| when | what |
| --- | --- |
| — | attempt 2 wrote `research.md`, `design.md`, `structure.md`, `plan.md` |
| — | attempt 2 wrote a first `docs/knowledge/slack.md` and added the pointer comment to `src/lib/slack.ts:29-33` |
| mid-pass | `docs/knowledge/slack.md` was replaced in the working tree by a fuller standard, and the replacement contradicted attempt 2's draft on the load-bearing question |
| — | attempt 2 re-adjudicated all 416 lines against the replacement standard and rewrote `design.md` §A2/§A3/§B4 and `structure.md` §B/§C to match it |
| before applying | the collection was checked and found already re-levelled: `9065ecf`, `c6c18c1` and `6beed3f` were on the branch, from attempt 3 |
| — | attempt 2 stopped rather than rewriting 53 lines that attempt 3 had already decided differently, and audited the landed work instead |

Attempt 2's uncommitted footprint on the tree at the end of this is **nothing**. `git status`
reports no modified or untracked file owned by this ticket.

## The three deviations from `plan.md`, and why

**1. Step 1 (the standard) was overtaken.** `plan.md` had attempt 2 writing
`docs/knowledge/slack.md`. The committed standard is attempt 3's, and it is a better document than
the draft it replaced: it anchors question 1 on the **deciding moment** (walk the recipe backwards
to the last step a later step could fix), which the draft did not have, and it settles the vessel
question the other way — see below.

**2. Attempt 2's central design decision was wrong and was withdrawn.** `design.md` originally
held that a timer on the front of an appliance buys you a second look and therefore widens the
window, which would have moved `air-fryer-saba-shioyaki` to `forgiving`. The committed standard
says the opposite and is right: `src/lib/time.ts` already sorts every timer into `hands-on` and
`unattended` — `airfry` is in the unattended set at `time.ts:76`, put there deliberately — so a
`slack` line that also reported the vessel would be a second, weaker copy of a figure the reader
has already seen two lines up. **`air-fryer-saba-shioyaki` is `narrow`, held.** `design.md` §A2 now
records the rejection rather than the claim.

**3. Steps 5-8 were not executed by this attempt.** Applying attempt 2's 53 rewrites over attempt
3's 128 would have silently reverted committed judgements. The apply script exists and was run only
in `--dry` mode; it never wrote a file.

## Step status

| step | state |
| --- | --- |
| 1 — write the standard | **done, by attempt 3** (`9065ecf`) |
| 2 — header comment | **done** — attempt 2 wrote it; it is in `9065ecf`, comment lines only |
| 3 — dump the 416 | done (attempt 2, scratch) |
| 4 — adjudicate all 416 | done twice: attempt 2 (53 moves, not applied) and attempt 3 (128 moves, applied) |
| 5 — apply to `recipes/**` | **done, by attempt 3** (`c6c18c1`, 128 files, 1 insertion + 1 deletion each) |
| 6 — re-measure | done — verified independently below |
| 7 — the work artifact | **done, by attempt 3** (`read-log.md`, `distribution.md`) |
| 8 — `docs/gaps/slack-and-keeps.md` | **done, by attempt 3** (`6beed3f`) |
| 9 — the gate | **run by attempt 2**: `npm run verify`, exit code read on the next line, **0** |

## Commits on the branch for this ticket

- `9065ecf` — `docs/knowledge/slack.md`, `src/lib/slack.ts`
- `c6c18c1` — 128 files under `recipes/`, nothing else
- `6beed3f` — `docs/gaps/slack-and-keeps.md`

No path outside `recipes/**`, `docs/knowledge/slack.md`, `src/lib/slack.ts` and `docs/gaps/**`
appears in any of the three.
