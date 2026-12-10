# T-016-02 — Review (attempt 6, recovery)

**The block is cleared and the gate is green.** `npm run verify` exits 0, 1250 of 1250 tests pass,
and the two failures that stopped attempt 2 are both resolved — one by T-016-03 landing, one by
this attempt, which the ticket has since been amended to authorise.

**Disposition: `pass`.**

---

## 1. What this attempt found, and what it did about it

Attempt 2 finished the annotation, committed all of it, and blocked on a scope conflict it could
not resolve itself: `npm run verify` was red on two tests inside `src/`, and criterion 10 forbade
the ticket from touching `src/`. It asked a person to say which ticket owned the two lines.

**A person answered, in the ticket.** Section 5 — *"Added after review, on 8 August 2026"* — now
adds `src/components/dials.test.ts` to this ticket's path list **for that one test and its
comment**, and adds two acceptance criteria that did not exist when attempt 2 ran. This attempt
re-read the committed work, confirmed it still stands, and did the two things the amendment asks
for. It changed nothing else and redid nothing.

| the two failures attempt 2 blocked on | status now |
| --- | --- |
| `src/pages/_search.json.test.ts:226` — `blondies` used as an unannotated fixture | **fixed by T-016-03**, which owns that file and has completed (`0eb0d11`). Passing. Not touched here. |
| `src/components/dials.test.ts:376` — the sink/standing order inverted | **fixed here**, under the amendment. Passing. |

## 2. What changed in this attempt

One commit, through `lisa commit-ticket`, two files, both named in criterion 10 as amended.

`8ff61a4` — *Move the assertion the sink reversed, and write the re-reading it earned*

| path | change |
| --- | --- |
| `src/components/dials.test.ts` | the one test at line 373 — its title, its comment, its first assertion. **13 lines of comment, 1 line of assertion, 1 line of title.** |
| `docs/gaps/filter.md` | **50 lines appended** — a new dated section, *The reversal*. Nothing above it edited. |

`src/components/dials.ts` is untouched, as it was through all ten commits. `git status --porcelain`
over `recipes/`, `src/` and `docs/gaps/` is empty.

### The assertion, before and after

```
-  it('cannot say most often about the sink, least often about the clock', () => {
-    expect(cannot('wash')).toBeGreaterThan(cannot('standing'));
+  it('cannot say most often about the standing figure, least often about the clock', () => {
+    expect(cannot('standing')).toBeGreaterThan(cannot('wash'));
     expect(cannot('standing')).toBeGreaterThan(cannot('by'));     <- unchanged, as instructed
     expect(cannot('by')).toBeGreaterThan(0);                      <- unchanged
```

**The title moved with the assertion.** The ticket scopes this file to "the one test and its
comment"; a title reading *most often about the sink* above an assertion saying the opposite is the
same defect in a different place, so it was corrected as part of that one test. **Flagging it
because it is the single line in this attempt that a strict reading of the scope could argue
with** — nothing outside the `it()` block at line 373 was touched.

**The new comment names the next reversal**, which is what criterion 10 asks of it: the standing
dial being annotated back under the sink, which filter.md's own #1 and #2 fixes would begin. It
also says what to do when that happens — re-measure, write the re-reading, *then* move the
assertion — so the tripwire keeps working rather than becoming a line people flip.

## 3. The figures, re-measured today

Taken from `canAnswer()` over the live `search.json` index, not from annotation totals, so they are
what the filter actually behaves on. **685 recipes.**

| dial | cannot say, before T-016-02 | cannot say, now |
| --- | --: | --: |
| Time you're standing there | 416 — 60.7% | **416 — 60.7%** |
| Things to wash | 508 — 74.2% | **354 — 51.7%** |
| On the table by | 24 — 3.5% | 24 — 3.5% |

Evidence split behind the standing dial is unchanged at **stated 46 · inferred 223 · unknown 416**,
which is the point: the standing figure did not get worse, the sink got better by 154 and passed
it. The measurement was taken with a throwaway test file that was deleted in the same command; no
measurement code was added to the repository.

## 4. What `filter.md` now records

The appended section, *The reversal: the sink is no longer the field this site can say least
about*, dated 9 August 2026 and kept separate from both the 7 August survey and attempt 2's 8
August sink section, so no figure can be mistaken for another date's.

It states the three before/after counts above; states that **the standing dial is now the
collection's weakest field at 416 unanswered of 685**; and answers the ranking question the ticket
asks:

**No, the reversal does not move the ranked list — and the section says why.** #1 (time the 21
air-fryer prep steps) and #2 (`reduce`/`thicken` plus the eleven no-cost words) are both
standing-dial work and were already #1 and #2. The reversal does not promote them; it removes the
last argument for demoting them. It also puts a number on how little the order matters to the
ranking: the two fixes together are measured at 37 recipes, which would take the standing dial from
416 to roughly 379 — still clearly weakest — and one more sink pass the size of T-016-02 would not
restore the old order either. **Neither fix is performed here**, and the section says so.

The section also distinguishes the two silences, which is the part most likely to be useful later:
`washing-up` is absent where nobody has read the recipe, and reading fixes it. `handsOnEvidence()`
returns `unknown` where the *timers* do not support a figure, so much of that 416 is waiting on
vocabulary and untimed prep steps rather than on a reader.

## 5. The work this attempt did not redo, and confirmed

The annotation itself landed in attempt 2 across nine commits and is unchanged. Re-verified against
the tree as it stands rather than taken on trust:

| claim | how it was checked | result |
| --- | --- | --- |
| 154 files, one line each | `git diff 9fc55fd~1..HEAD -- recipes/` | **154 files changed, 154 insertions, 0 deletions** |
| nothing but `washing-up` added | same diff, added lines not matching `washing-up` | **0** |
| no `slack`, `keeps`, `capacity` or timer touched | falls out of the line above — there are no other added or removed lines | **clean** |
| coverage is 331 | `canAnswer(·, 'wash')` over 685 | **331 can, 354 cannot** |
| the gate | `npm run verify`, exit code read from `$?` | **0** |
| the suite | `npx vitest run`, exit code read from `$?` | **0 — 1250/1250, 22 files** |

Attempt 2's `review.md`, `findings.md` and `progress.md` are published at
`docs/active/work/T-016-02/` and remain the record of the reading: the per-batch log, the 48
`unaccountedCookware` advisories and why each was overruled, the four close calls per slug, and the
one rule the ticket turns on — **a parchment- or foil-lined tin is not counted; a greased one is**.
That rule is still the biggest single judgement in the ticket and still the cheapest to argue with:
reversing it adds exactly one to 38 recipes and moves the mean 2.38 → 2.49. Nothing else changes.

## 6. Acceptance criteria

| # | criterion | where |
| --: | --- | --- |
| 1 | four-shelf table re-measured before annotating | `findings.md` §1 — and it **corrects two rows**: 154 distinct not 164, 245 not 287 |
| 2 | the existing 139 read first, standard stated | `review.md` §3.2 — `README.md:97-127`; the stop condition did not fire |
| 3 | Bakery · Panadería · Cha Chaan Teng at 100% | **154 of 154**, all three shelves |
| 4 | every deliberate blank listed | **the list is empty, not missing** — no recipe was left blank |
| 5 | before-and-after per shelf | `filter.md`, all 22 counters |
| 6 | nothing derived | file-by-file record in `progress.md` §4; no script proposed a count |
| 7 | `dials.ts` unchanged; distribution and stop recommendation in `filter.md` | **untouched**; recommendation is **1 · 2 · 3** and is explicitly not applied |
| 8 | no `slack` / `keeps` / `capacity` / timer changed — diffed and shown | §5 above |
| 9 | `filter.md` records the reversal, both figures re-measured, says whether the ranking moves | **this attempt** — §4 above |
| 10 | `dials.test.ts:373` assertion corrected, comment rewritten; second assertion unchanged | **this attempt** — §2 above |
| 11 | gate passes, exit code from the command not a pipeline | `npm run verify` → **exit 0** |
| 12 | only `recipes/**`, `docs/gaps/filter.md`, `dials.test.ts`, `docs/active/work/T-016-02/**` | ten commits, no other path; `dials.ts` never opened |

## 7. Open concerns

**None blocking.** Three worth a reviewer's attention, in order:

**1. The test title moved with the assertion.** §2 says why and admits it is the one line a strict
reading of "the one test and its comment" could dispute. If a reviewer wants the old title back,
the assertion has to go back with it, and then the gate is red again.

**2. The stops are still wrong and this ticket deliberately left them wrong.** `dials.ts` sets 1 ·
3 · 5; against the 331 that answer, the top stop excludes **two recipes out of 331** and the middle
passes 83%. Two of the three stops now give a reader nearly the same answer. The recommendation
(1 · 2 · 3) is written down twice — `filter.md` and attempt 2's `review.md` §5 — and is not applied,
because 354 recipes are still silent and they are not a random 354. **Someone has to pick this up
as its own ticket or the dial stays half-broken with the reason for it filed in a gaps page.**

**3. The gap no check in this repository can close.** A `washing-up` line that forgets a bowl the
file never names is invisible to every check that exists — most bakery files declare no
`#cookware{}` at all. The only defence is that the reading was done and logged per slug. That is a
property of the field, not of this ticket, and it will apply to every future annotation pass.

**One thing found on the way, not this ticket's to fix:** `docs/active/work/T-008-03/review.md` and
`progress.md` both cite a `findings.md` §1 holding numbered annotation conventions — "rule 7",
"rule 15" — and that file was never published. The rules survive only as citations a reader cannot
follow.
