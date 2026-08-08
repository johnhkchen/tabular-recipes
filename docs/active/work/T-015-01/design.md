# T-015-01 — Design

Five measurement questions, each with more than one way to answer it. The choice matters more
than usual here because five downstream tickets are planned against the answers.

## Decision 1 — How "cold" and "warm" are defined

**Options.**

1. *Cold = first run after a reboot.* Truest to the words. Unreproducible, needs the operator, and
   the OS page cache is warm again after one stage anyway.
2. *Cold = what a fresh clone has.* Remove the four gitignored derived paths — `dist/`, `.astro/`,
   `node_modules/.vite`, `src/generated/` — then run. Warm = run again immediately with all four
   present.
3. *Cold = no cache clearing at all, "cold" just means the first of two runs.* Cheapest, and
   measures almost nothing: `astro build` with a warm `.astro/` is a different program.

**Chosen: option 2.** It is reproducible by anyone from one `rm -rf` line, every path removed is
gitignored so the ownership criterion stays satisfied, and it is the state CI actually runs in
(`npm ci` on a fresh checkout). Option 1 cannot be repeated by a reader; option 3 would hide the
one stage where cold/warm is a real difference.

**Consequence that has to be stated, not hidden.** Within one cold pass, `verify` builds at stage
4 and `verify:mobile` builds again at stage 6, so stage 6 would be warm by construction. So the
derived paths are cleared **twice** in the cold pass — once before stage 1, once before stage 6 —
and the page says so. The alternative, reporting a warm build as cold, is the kind of quietly
wrong number this whole ticket exists to stop.

## Decision 2 — How the exit code is captured

**Options.**

1. `cmd 2>&1 | tee log; echo $?` — reports `tee`'s status. This is the T-010-03 bug.
2. `cmd > log 2>&1; rc=$?` — the command's own status, read on the next line.
3. `set -o pipefail` and keep the pipe. Correct, but it makes correctness a property of a shell
   option set somewhere else in the file rather than of the line a reader is looking at.

**Chosen: option 2**, in a `run()` helper so every one of the eight stages is measured by the same
three lines. `run` also records the load average immediately before and immediately after each
stage, because on this machine that is the largest source of variance and a number without its
load is not reproducible.

Timing uses zsh's `$EPOCHREALTIME`, not `date` or `python3` — a subprocess per timestamp would add
20–40ms to every stage, which is most of `check-menus`.

## Decision 3 — How the sleep share is measured

The ticket forbids `4263 × 120ms`. Three ways to obey it:

1. **Instrument a scratch copy of `browser.mjs`** — wrap the sleep, count calls, sum measured
   elapsed time inside each sleep, and count `go()` calls and their `tries` distribution. Report
   sleep time as a fraction of the instrumented run's own wall clock.
2. **Sample with a profiler.** `node --cpu-prof` will not see it: the sleep is idle time, not CPU
   time, so a CPU profile shows the sleep as nothing at all. Wrong instrument for this question.
3. **Run once with the sleep removed and diff the wall clock.** This measures the *saving*, which
   is what T-015-03 wants — but it is a different question, and a sweep with the settle loop
   changed may not be a sweep that still holds its viewport. Measuring a fix is not this ticket's
   job.

**Chosen: option 1**, with a note that the honest ceiling for T-015-03 is the measured sleep total
and not necessarily the achievable saving, because removing the sleep changes what the loop does.

The instrumented copy runs against the **real `dist/`** via `--root`, read-only. `check-overflow`
and `check-touch` both take `--root` and `resolve()` handles an absolute path. So no second build
is needed and the repository is never written to.

Two counters the instrumentation must keep separate, because they answer different questions:

- `go()` calls — the true navigation count, which is the denominator every per-load figure needs.
- sleeps — `go()` calls plus one for every extra `tries` iteration. If these two are equal, every
  page settles on the first attempt and the arithmetic S-015 did is right.

## Decision 4 — How the false green is established

**Options.**

1. Reason from the source. `vitest --changed` uses git; `.cook` is not imported; therefore it
   cannot select. Correct reasoning, zero evidence, and the ticket exists because reasoning of
   exactly this shape produced 227 and one width.
2. **Break something in a scratch clone and run both commands.** `git clone --local` (hardlinks,
   under a second), symlink `node_modules` in, edit one timer, reparse, run both, record both exit
   codes and both outputs.
3. Break something here and revert. Forbidden by the ticket and by common sense — a poisoned tree
   under a concurrent sweep is exactly the failure `watchBuild` exists to report.

**Chosen: option 2.** Already executed; it reproduces. Recorded alongside it, because both are
cheap and both bear on whether selection is salvageable at all:

- `vitest related recipes/soups/avgolemono.cook --run` — does the graph see a `.cook` at all?
- `vitest related src/generated/recipes.json --run` — does the one real edge select correctly?
- `git check-ignore -v src/generated/recipes.json` — is that edge reachable from git?

## Decision 5 — What the page is, and what goes in `docs/gaps/README.md`

**Options for the cost page.**

1. A raw log dump. Complete and unreadable; nobody re-derives a decision from it.
2. **A knowledge page in the house shape** — the claim first, then the cost table, then a section
   per question with its evidence and its disagreement with S-015 called out by name.
3. A table only. Loses the per-unit figures, the load counts and the machine, which are the parts
   that travel to another machine.

**Chosen: option 2.** `docs/knowledge/counters.md` and `docs/gaps/README.md` are both written this
way — a bolded claim, then the evidence under it, with every dated measurement saying when and
against what it was taken. The raw outputs stay in the work artifact, where the acceptance
criterion asks for them; the page carries the figures and points at them.

**Ratios are the durable part.** Seconds on an M5 under load 1.5 are not seconds on a CI runner.
So the page states hardware and load average at the top, and every figure that can be expressed
per-unit is — per recipe, per page, per test, per load — because a ratio survives the move to
another machine and a wall clock does not.

**For `docs/gaps/README.md`:** only the levers this story will *not* attempt, each with its
ceiling and the reason. The house rule on that page is that an entry says why it was not done, and
S-015's own rule is that a saving nobody measured is not a saving. So each entry carries either a
measured ceiling or an explicit "unmeasured" label — never an estimate dressed as a figure.

## What this design deliberately does not do

- **No fix.** Not the sleep, not the leaked listener, not the late build-moved check, not the
  `--width` default. Five tickets own those and they are planned against these numbers.
- **No second opinion on the sweeps' correctness.** Whether `check-touch`'s claims are the right
  claims is not in scope; only what they cost.
- **No estimate of what T-015-03 will save.** The measured sleep total is a ceiling on it. Saying
  more would be the exact thing S-015's conventions section forbids.

## Risks

| risk | why it is real | what the design does |
| --- | --- | --- |
| A concurrent agent rebuilds `dist/` mid-sweep | T-014-03 is live on this branch; five other agent processes are on the machine | `watchBuild` reports it as exit 2; every attempt is counted and the count is reported |
| Load average moves between stages | It was 4.57 at the start of this ticket and 1.53 six minutes later | Load recorded before and after every stage; the page reports the range |
| Stage times do not sum to the pipeline totals | npm and shell startup per stage; the pipeline pays it once per `&&` too | Both pipelines are also measured whole; the gap is reported rather than reconciled away |
| The measured figures disagree with S-015 | They already do — cold `verify` came in at half S-015's figure | Ticket rule: the measured number wins and the disagreement is named |
