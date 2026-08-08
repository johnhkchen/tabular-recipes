# T-016-01 — Review

## What changed

| path | change |
| --- | --- |
| `docs/knowledge/slack.md` | **new**, ~215 lines — the standard, in the shape of `counters.md` and `scaling.md` |
| `docs/gaps/slack-and-keeps.md` | **new** — two findings recorded and deliberately not implemented |
| `docs/gaps/README.md` | one pointer paragraph, in the file's existing "not a counter page" idiom |
| `src/lib/slack.ts` | **4 comment lines**, inside the `SLACK_LEVELS` doc block, pointing at the new doc |
| `recipes/**/*.cook` | **128 files**, one `>> slack:` line each, level and reason rewritten together |

Four commits, all through `lisa commit-ticket` with exact repository-relative `--include` paths:
`9065ecf` (standard + pointer), `c6c18c1` (the 128 recipes), `6beed3f` (the gap), `a137779` (two
examples in the standard brought into line with the applied verdicts).

Nothing else is committed. `src/pages/index.astro` and `src/styles/site.css` are modified in the
working tree by the thread running beside this one — S-016's code-only ticket, T-016-03 — and were
excluded from every `--include` list.

## The result, stated plainly

| level | before | after |
| --- | --: | --: |
| `forgiving` | 115 (27.6%) | **70 (16.8%)** |
| `narrow` | 208 (50.0%) | **245 (58.9%)** |
| `unforgiving` | 93 (22.4%) | **101 (24.3%)** |
| answering / silent | 416 / 269 | **416 / 269** |

**288 held, 128 changed.** Both halves measured from `src/generated/recipes.json`.

**`narrow` went up, and a reviewer should read that as the finding rather than as a miss.** The
ticket asked whether the 208 were right; the answer is that **169 of them were**, and that the level
which had actually drifted was `forgiving` — 59 of its 115 moved, a 51% error rate against
`narrow`'s 19%. The mechanism is in the data: 36 of the 115 `forgiving` reasons carried permanence
language in their own sentence (`chili-con-carne`, *"turns the whole pot bitter for good"*), which
is a level meaning *late costs little* attached to a reason saying the opposite. Those annotators
were reading the shape of the cooking — a braise, a smoker, a crock — instead of the moment that
decides it.

**S-016's hypothesis about the air fryer is rejected on measurement**, and this is the most
load-bearing conclusion in the ticket. By `kit`, `narrow` ran 51% with a kit and 51% without.
`src/lib/time.ts:76` has had `airfry` in its unattended set since before any timer used it, and
`time.ts:101` pulled `dry`/`press`/`boil` out precisely because they were reading a spice pan as
walk-away time. **The site was never telling a reader to stand at the machine.** So `slack.md` §3
rules that this field does not carry who holds the timer, and the block that actually was
over-`narrow` is the spice pan — 18 of 21 in *Spice Blends & Marinades* — which `time.ts:92` had
already caught lying about the other field.

### `air-fryer-saba-shioyaki`, decided explicitly

**Held at `narrow`, reason unchanged.** Question 1: the window is about two minutes, so being late
is not cheap. Question 2: cottony mackerel goes on the plate with grated daikon and gets eaten.
That is `narrow` by `slack.ts:34` word for word, and the timer on the front of the basket changes
neither answer — it changes `needs you`, which is a different figure two lines up the same panel.

The controlled comparison moved instead: **`saba-shioyaki`**, the same fish under a broiler, was
`unforgiving` and is now `narrow`. Dry saba is supper. The two files now agree, which they should,
because the fish does not know what it is under.

## Test coverage

`npm run verify` → **exit=0**, exit code read from the command and not from a pipeline. 22 test
files, **1250 tests**, 685 recipes parsed, all pages built, 22 counters and 930 slugs printing under
the headings they were listed under. S-015 has not landed a cheaper gate (`T-015-02` is at
`phase: research`), so this is the gate the ticket names.

**No new tests were written, and that is a decision.** Everything this ticket changes is authored
prose. The invariants that matter are already enforced:

| what could break | what catches it |
| --- | --- |
| a level outside the vocabulary | `readSlack()` → `slackProblem` → `check-recipes.mjs` exits non-zero |
| a level with an empty reason | same path, `slack.ts:87–95` |
| a `>> slack:` line malformed enough to vanish | the 416 count moves |
| a line added to one of the 269 | the 416 count moves the other way |
| `readSlack`/`slackWord` behaviour drift | the existing vitest suite |

A test asserting *which* level a given recipe carries would be a test of an authored judgement, and
`slack.ts:10` — *authored, never derived* — is the reason not to write one.

Structural checks run by hand and passing: 416 read-log rows (`grep -c`); slug set before ≡ slug set
after, empty difference both directions; `git status --porcelain recipes/` listed exactly 128 files;
`slackProblem` count 0; movement matrix sums to 416 with diagonal 288 and off-diagonal 128;
`git diff main -- src/lib/slack.ts` shows four added comment lines and nothing else.

## Open concerns

**1. Nothing checks that a reason matches its level.** This is the gap the ticket cares most about
and no code can close it. `read-log.md` prints the before and after reason for all 128 changes side
by side precisely so a human can audit it in one pass. If a reviewer disagrees with a call, the
argument is in that file and the fix is one line in one recipe.

**2. `narrow` at 58.9% does not solve S-016's complaint** — *"a vocabulary with two words and a
shrug"* — and this ticket made it larger. The real cause is recorded, not fixed:
**114 of the 245 `narrow` readings name no number, temperature or duration at all**, and a large
share of those are instructions rather than windows — *"the egg goes in off the boil"*, *"cold rice
fries and warm rice steams"*. Follow the recipe and there is nothing ticking. Under `slack.md` §5
those recipes have not earned a level and the honest edit is to remove the line, which would take
the answering count below 416 and is out of scope in both directions here. `docs/gaps/slack-and-keeps.md`
argues that `slack` at 45% coverage that answers the question beats 60% that does not.

**3. Two judgement calls carry more files than any other.** Both are stated in the standard rather
than applied silently, so they can be overruled in one place:
- **the component test** — a spice jar is `unforgiving` where the same scorch in a pot is `narrow`,
  because a jar is thrown out and a pot is eaten. **16 files.**
- **a floor is not a window** — when only stopping early can hurt you and more time costs nothing,
  that is `forgiving`. **6 files**, including `smoked-brisket` and `black-eyed-peas`.

**4. `focaccia` and `smoked-bologna` sit on either side of a thin line.** Both reasons say "the only
part that burns"; `focaccia` held at `forgiving` because it limits the damage in its own sentence
(*"at the oil rather than the crumb"*) and `smoked-bologna` moved to `narrow` because burnt sugar is
the eating surface. Defensible, and the thinnest call in the set.

**5. 33 reasons are answering `keeps`.** Recorded with the eight clearest named. Moving a sentence
from one field to another is a change to a second field and the ticket's own rule against mixing two
changes in one diff applies.

## Acceptance criteria

| criterion | evidence |
| --- | --- |
| `slack.md` answers all four §1 questions, ≥2 slugs each | §2 five measures × 2 slugs · §3 four slugs · §4 ten-file table · §5 two slugs. Every slug checked to exist |
| all 416 read, artifact lists every one with a verdict | `read-log.md`, 416 rows, `grep -c` = 416, matches `recipes.json` |
| every changed level has a rewritten reason, before and after shown | `read-log.md` prints both for all 128 |
| distribution before and after as a table, re-measured | `distribution.md`, both halves from `src/generated/recipes.json` |
| `air-fryer-saba-shioyaki` decided explicitly with reasoning | above, and `slack.md` §3 |
| no silent recipe gained a line; 269 before and after | `distribution.md`; slug-set difference empty both ways |
| `SLACK_LEVELS`, `readSlack()`, `slackWord()` unchanged | `git diff main -- src/lib/slack.ts` = 4 comment lines |
| a case for a fourth level written to `docs/gaps/` and not implemented | `docs/gaps/slack-and-keeps.md` — and it argues **against** a fourth level |
| the gate passes, exit code from the command | `npm run verify ; echo "exit=$?"` → `exit=0` |
| only the five allowed paths modified | `git status --porcelain` clean of anything else |
