# What measuring costs

**Read this before you write a ticket that says "measure it before and after".** T-017-02 changed
three scripts in about fifteen minutes. In its first hour of wall clock, **44 minutes were timed
sweeps and about six more were untimed ones — roughly 50 of 60 minutes was a browser loading pages
that had already been checked.** Nothing went wrong. The criteria were reasonable and the work was
done once.

That gap is not a scheduling accident. It is arithmetic, and it is predictable at the moment a
criterion is written — which is the only moment it is cheap to change.

Written 9 August 2026 from T-017-02's own logs. Every run quoted here is in
`docs/active/work/T-017-02/logs/index.tsv` with its exit code and the one-minute load either side.

---

## 1. The arithmetic

A sweep of this site is **2,334 page loads**. On a quiet machine that is about **72 seconds**; on a
busy one it is about **130**. Nothing a checker does per page is material — the probe is under a
millisecond of a 31ms load — so the cost of a run is very close to a constant times the number of
runs, and the number of runs comes from the acceptance criteria rather than from the code.

T-017-02's criteria asked for:

| criterion | runs it costs |
| --- | --: |
| "re-measured **before** the change, three consecutive runs **each**" | 6 |
| "and again after, the same way" | 6 |
| the merged pass, three consecutive runs | 3 |
| "the page-load count is **counted, not derived**" — instrumented copies | 3 |
| `npm run verify:mobile` passes, exit code from the command | 2 |
| `npm run verify:mobile:isolated` completes at exit 0 | 1 |

**That is 21 whole-site sweeps before anything goes wrong**, or between 25 and 45 minutes of pure
Chrome depending on the hour. T-017-02 actually ran **31**, because of §3.

The demonstrations — exit 1 on a real fault, exit 2 on a missing browser, `--shots`, the
build-moved guard — cost almost nothing by comparison, because every one of them was run on a
single route. That is the shape to copy, not the exception.

---

## 2. The measuring is not the slow part; the *comparing* is

One run of a thing tells you what it costs. A criterion that says *before and after* asks for two
populations, and a criterion that says *three consecutive runs each* asks for six.

The three-runs rule is right — S-017's single runs were 3% off, and §13.2 of
`what-the-checks-cost.md` exists because one run cannot tell a real change from a busy minute. But
notice what it multiplies. Every arrangement you want to compare costs three runs, and every
arrangement you *add* costs three more. T-017-02 compared three arrangements — overflow alone,
touch alone, the two together — so the honest minimum was nine.

**Before adding an arrangement to a criterion, price it: three runs of whatever the gate costs.**
Sometimes the answer is that two arrangements are enough.

---

## 3. A machine that drifts makes you pay twice

T-017-02's first before-set and after-set were each measured as a block: six runs of the old
arrangement, then nine of the new. Halfway through the afternoon the same command against a
**byte-identical build** went from 76s to 134s — `diff -r` between the two build directories was
empty, and the desktop browser was sitting at 100% of a core. The machine had got slower, and every
figure taken after that moment was incomparable with every figure taken before it.

The whole set had to be run again, with the old scripts pulled out of git at the commit the ticket
started from. **That is the single largest avoidable cost in this ticket** — nine more sweeps,
about twenty minutes, buying no new information.

**Interleave arrangements instead of blocking them.** One round is one run of each arrangement, and
you run three rounds:

```
round 1:  old-A   old-B   new
round 2:  old-A   old-B   new
round 3:  old-A   old-B   new
```

It costs exactly the same as blocking and it survives drift, because whatever the machine is doing
during round 2 it is doing to all three. T-017-02's re-measurement was interleaved and its ratio
came out the same on a machine 75% slower than the one the first set was taken on — **49.7% saved
against 47.3%** — which is the property you actually wanted to report. Blocked, that agreement
would have read as a contradiction.

Two rules fall out of it:

1. **Read the load average before and after every run and record it**, which §13.1 already asks
   for. It is what let this ticket recognise drift as drift rather than as a result.
2. **Report the ratio, not only the seconds.** Seconds are a property of the afternoon. The ratio
   between two arrangements measured in the same round is a property of the change.

---

## 4. What the wall clock is actually spent on

T-017-02's first hour, from `logs/index.tsv` and the session's own timestamps:

| | time |
| --- | --- |
| reading the two checkers, the shared plumbing and the ticket | ~10 min |
| writing the merged walk and both question objects | ~15 min |
| the demonstrations — exit codes, guard, shots, each on one route | ~5 min |
| **28 timed sweeps** | **44.1 min** |
| 3 untimed instrumented sweeps, for the load count | ~6 min |
| writing the review | ~15 min |

The rows overlap — the code was written while the first six sweeps ran — and that overlap is
narrower than it looks. **An agent watching a sweep cannot edit the files it is measuring**, because
an edit mid-run invalidates the run. What it can do is write documents and prepare the next
command, which is real but is not the ticket's critical path.

---

## 5. What to do about it, in the order worth doing

1. **Run the demonstrations on one route.** Exit codes, guard behaviour, flag handling and output
   vocabulary are logic, not timing. A whole-site run proves nothing about them that `/aioli/`
   does not, and it costs 778 times as much.
2. **Interleave, and record the load.** §3. Free, and it is the difference between one measuring
   session and two.
3. **Reuse the last measurement instead of retaking it, when the criterion allows.**
   `what-the-checks-cost.md` §13 exists for exactly this, and T-017-02 leaned on it for the units,
   the per-load cost and the pipeline figure rather than re-deriving them.
4. **Ask whether the criterion needs the whole site.** A per-load change shows up on 100 routes as
   clearly as on 778, in an eighth of the time. Keep **one** whole-run confirmation for the
   headline number and take the comparison on the subset — and say in the artifact which is which.
   T-017-02 did not do this, and the criterion as written did not allow it.
5. **Price the criterion in the ticket.** One line — *this is six sweeps, about half an hour* —
   next to the criterion that asks for them. The person writing it is the only one who can trade
   it down, and they can only do that if the number is in front of them.

---

## 6. What not to trade away

Everything above is about spending less time to learn the same thing. None of it licenses these,
all of which this repository has been bitten by:

- **Do not take one run and call it a measurement.** §13.2.
- **Do not read an exit code out of a pipeline.** `cmd | tail` reports tail's status, which is how
  T-010-03 certified an aborted sweep as passing.
- **Do not shorten a sweep to make the number nicer.** The printed page-view count is what a
  before-and-after comparison rests on; a run that visits fewer pages is not a faster run of the
  same thing.
- **Do not compare across a rebuild without saying so.** If the collection moved, the number moved
  with it, and the honest response is to re-measure both sides rather than to explain the gap.
