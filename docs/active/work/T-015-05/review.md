# T-015-05 — say which gate a ticket owes

## What changed

Two new files, both created, nothing else touched.

| File | Lines | What it is |
| --- | --: | --- |
| `docs/knowledge/which-gate-a-ticket-owes.md` | 146 | The page. Three gates with their measured costs, three exception classes with the exact command each owes, what the cheap gate cannot see and where each of those is caught instead, and a closing table naming which of the three disagreeing sources is authoritative. |
| `CLAUDE.md` | 12 (8 non-blank) | The pointer. Names the page and the default gate; no table, nothing about Lisa. |

Committed as one unit through `lisa commit-ticket --ticket-id T-015-05 --include CLAUDE.md --include docs/knowledge/which-gate-a-ticket-owes.md` → `9b6f20f`. `git status --porcelain` shows neither file afterwards, so nothing ticket-owned is left staged, modified or untracked.

## Where the numbers came from

Every cost on the page is read from §13 of `docs/knowledge/what-the-checks-cost.md` — T-017-01's survey of **9 August 2026** — and not from S-015 and not from the 7 August survey above it. Specifically:

- `npm run verify` **3.2s**, with the one 4.75s run in fourteen named as the gate's worst case — §13.2, §13.3, §13.8.
- `npm run verify:mobile` **146.84s**, measured whole over three runs that all exited 0 — §13.3, §13.8. Written as "about two and a half minutes" in prose.
- `verify:mobile:isolated`'s two sweeps at 73.56s and 72.57s — §13.3.
- `check-menus` **0.02s** — §13.3.
- 24 test files — §13.5, and confirmed by this ticket's own `npm run verify` run (`Test Files 24 passed (24)`).
- 18 sweeps out of 18 finishing, and §13.7's own refusal to read that as a repair.

The disagreements are called out in the page's last section, in a table, with **§13 named as authoritative** and the reason (it is the newest, and it was taken with load recorded per stage). It also warns the reader that `what-the-checks-cost.md`'s opening paragraph still says *thirteen minutes* and is deliberately not overwritten, so a reader who lands at the top of that page gets a stale figure unless they scroll to §13.

## Four things I had to decide, and what I did

**1. The ticket's two counts are both low. Re-counted, as asked.** The ticket says fifty tickets name `npm run verify` and nineteen name `verify:mobile`. On the board today:

```
$ grep -rlE 'npm run verify([^:a-z]|$)' docs/active/tickets/ | wc -l
      53
$ grep -rl 'verify:mobile' docs/active/tickets/ | wc -l
      22
$ ls docs/active/tickets/*.md | wc -l
      66
```

The page carries 53 and 22, against a total of 66, because the ratio is the argument for the page existing.

**2. §13 does not re-measure `verify:quick`, so the cheap gate's cost is the one soft number on the page — and the page says so.** T-017-01 re-timed `verify` and `verify:mobile` as whole pipelines and did not time the quick gate at all. The only pipeline reading for it is §11's **2.9s**, taken by T-015-02 at load 11.4 before T-015-03 landed. What §13 *does* give is the two stages that gate is nearly all of: `npm run build:isolated` at **1.03s** warm and a full `vitest run` at **1.52s**, against §11's 1.74s and 5.58s for the same two. So the page states "about 3 seconds", then says plainly that 2.9s is a ceiling rather than a reading and why. I did not invent a measurement to close the gap, and I did not quote a stale figure without dating it.

**3. The ticket says `check-menus` is 0.07s. No section of the cost page says that.** §2 (7 August) says 0.04s; §13.3 (9 August) says **0.02s**. The instruction was to read T-017-01's dated section, so the page carries 0.02s.

**4. The ticket says "the same three blind spots"; the script comment lists four.** `package.json`'s `//verify:quick — what it cannot see` key and §11 both name four: cross-recipe invariants, whether a `.cook` edit changed what renders, `check-menus`, and anything only a rendered page shows. The page gives all four with a "caught instead by" column against each, because dropping one from a list whose whole purpose is completeness would reproduce the failure the section is written against.

## What I did not run, and why

**`npm run verify:mobile` was not run.** This ticket changes two markdown files and nothing the sweep measures, and the sweep is the second exception class on the page precisely because it costs two and a half minutes and CI runs it on every pull request anyway. Its figures on the page are quoted from §13, not re-measured here.

**`docs/knowledge/lisa-workflow.md` was not edited**, and the reason is the ticket's own: Lisa injects that file, so a local edit to it is overwritten on the next run and the guidance would silently disappear. `git status --porcelain -- docs/knowledge/lisa-workflow.md` is empty. Nothing about Lisa's workflow was restated in `CLAUDE.md` either — that is the mistake the file 0.5.0 deleted made, and it is why the pointer is eight non-blank lines about this project and nothing else.

## The two Lisa checks

Both run after `CLAUDE.md` existed, and again after it was committed. **Neither proposes to remove it.**

`lisa clean` — a bare run lists and changes nothing:

```
$ lisa clean
5 files and 6 folders to remove: retired workflow notes, finished attempt folders. Lisa wrote all of it. 4 things left alone, each listed below with the reason.

Planned actions:
  remove  docs/active/work/T-016-02/design.md (T-016-02 is done, and the workflow that wrote this stopped running in 0.5.0)
  remove  docs/active/work/T-016-02/plan.md (T-016-02 is done, and the workflow that wrote this stopped running in 0.5.0)
  remove  docs/active/work/T-016-02/progress.md (T-016-02 is done, and the workflow that wrote this stopped running in 0.5.0)
  remove  docs/active/work/T-016-02/research.md (T-016-02 is done, and the workflow that wrote this stopped running in 0.5.0)
  remove  docs/active/work/T-016-02/structure.md (T-016-02 is done, and the workflow that wrote this stopped running in 0.5.0)
  remove  .lisa/attempts/T-015-06/ (Lisa's own working files from the panes that ran T-015-06, which is done)
  remove  .lisa/attempts/T-016-02/ (Lisa's own working files from the panes that ran T-016-02, which is done)
  remove  .lisa/attempts/T-016-04/ (Lisa's own working files from the panes that ran T-016-04, which is done)
  remove  .lisa/attempts/T-016-05/ (Lisa's own working files from the panes that ran T-016-05, which is done)
  remove  .lisa/attempts/T-016-06/ (Lisa's own working files from the panes that ran T-016-06, which is done)
  remove  .lisa/attempts/T-017-01/ (Lisa's own working files from the panes that ran T-017-01, which is done)
  skip    .lisa/attempts/T-015-04 (preserved: your board records T-015-04 as blocked, so this is live work)
  skip    .lisa/attempts/T-015-05 (preserved: your board records T-015-05 as open, so this is live work)
  skip    .lisa/attempts/T-017-02 (preserved: your board records T-017-02 as open, so this is live work)
  skip    docs/active/work/T-015-04 (preserved: your board records T-015-04 as blocked, so this is live work)

Never a candidate: your board (docs/active/tickets/, docs/active/stories/), your settings, and anything Lisa did not write.

Dry run complete. No changes made. Add --remove to carry this list out.
```

`CLAUDE.md` appears nowhere in that list, and the closing line is the reason it never will: **"anything Lisa did not write"** is never a candidate. A project-authored `CLAUDE.md` is a different file from the boilerplate 0.5.0 removed, and `lisa clean` distinguishes them by authorship rather than by name. That was established rather than assumed — it is why the command was run twice, once before the commit and once after, with identical output.

`lisa doctor`:

```
$ lisa doctor
Driving Claude — both agents are installed; claude is the default.

Checking dependencies...

  zellij       mode system, version 0.44.3, supported >= 0.43.0, path /opt/homebrew/Cellar/zellij/0.44.3/bin/zellij OK
  git          git version 2.55.0 OK
  claude       2.1.226 (Claude Code) OK
  claude unattended one-time confirmation accepted OK
  embedded WASM plugin embedded OK
  wasm target  skipped (rustup not found)

All dependencies satisfied.

Checking project...

  project version 0.5.0-rc.2     OK

Checking project currency...

  This project is current with Lisa 0.5.0-rc.2.

Checking completion...

  completion seal: commit-sealed — finished work lands as history

Checking Zellij plugin cache...

  Cleaned 2 cached lisa-plugin entries
```

Doctor checks tools and project version and proposes no file removals at all. The pointer stays in `CLAUDE.md`; no fallback location was needed.

## Tests and gates

`npm run verify` — **exit 0**.

```
Test Files  24 passed (24)
     Tests  1293 passed (1293)
...
22 counter(s): 940 slug(s) listed, 940 printed.
every listed slug prints under the heading it was listed under.
```

There is no automated test of a markdown page, and I did not add one. What can be checked mechanically about this work is that the commands the page tells a reader to run exist and mean what it says: all five (`verify:quick`, `verify`, `verify:mobile`, `verify:mobile:isolated`, `node scripts/check-menus.mjs`) are in `package.json` or `scripts/`, and the `sweep` job with `timeout-minutes: 30` is at `.github/workflows/ci.yml`. Those were read, not remembered.

## Ownership — the one criterion that does not come back empty as written

The ticket asks that `git status --porcelain` limited to `docs/active/tickets/` come back empty. **It does not, and none of it is mine.**

```
$ git status --porcelain -- docs/active/tickets/
?? docs/active/tickets/T-015-04-check-it-where-it-can-act.md
?? docs/active/tickets/T-015-05-say-which-gate-a-ticket-owes.md
?? docs/active/tickets/T-015-06-the-two-seconds-in-the-test-suite.md
?? docs/active/tickets/T-017-02-one-pass-two-questions.md
?? docs/active/tickets/T-017-03-a-hang-is-not-a-result.md
```

All five are **untracked, pre-existing board files that Lisa wrote**, and all five were already in that state in this session's opening git snapshot, before I touched anything — including this ticket's own file. The check the criterion is actually reaching for is whether any ticket was *modified*, and that one is empty:

```
$ git status --porcelain --untracked-files=no -- docs/active/tickets/
$
```

No ticket file was opened for writing at any point. Flagging it rather than quietly reporting the criterion as met.

Only `CLAUDE.md`, `docs/knowledge/which-gate-a-ticket-owes.md` and this attempt's work directory were written by this ticket. The three `M` entries under `docs/active/work/` in `git status` (`T-015-02`, `T-015-03`, `T-016-03`) were also present in the opening snapshot and are not this ticket's.

## Open concerns

1. **The cheap gate's cost is inherited, not re-measured** — see decision 2 above. The page marks it as a ceiling and gives the two stage figures behind it, which is the honest version, but a reader who wants a pipeline reading for `verify:quick` will not find one anywhere. Re-timing it is one command and about ten seconds, and it is not this ticket's to add a measurement section to the cost page.
2. **The page will go stale the way its sources did.** It quotes §13, and §13 is dated because §2 went stale in two days. Nothing enforces that the page's figures still match `what-the-checks-cost.md`; a future re-measurement has to remember to update two files. I did not add a check for this — a test that greps a prose page for numbers is worse than the drift it prevents — but it is the obvious next failure.
3. **`CLAUDE.md` is now load-bearing for a file `lisa clean` classifies by authorship.** Today it is safe because the command never touches what Lisa did not write, and that was confirmed twice. If a future Lisa release reintroduces a generated `CLAUDE.md`, the two would collide by name. Worth knowing; nothing to do about it now.
4. **The three exception classes are as the ticket states them, and they are not machine-checkable.** Nothing stops a ticket that edits `src/layouts/` from skipping `verify:mobile:isolated`. CI's `sweep` job catches the failure before merge, so the cost of ignoring the page is a late signal rather than a missed one — which is the design, but it means the page is advice and not a gate.
