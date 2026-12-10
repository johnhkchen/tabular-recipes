---
id: S-017
title: stop-paying-for-the-old-gate
type: story
status: open
priority: high
---

## Why

**The fifteen-minute gate is gone. Every page in this repository still says it is there, and
agents are still budgeting their afternoon around it.**

S-015 set out to make the checking cheap and it worked. T-015-03 reordered the settle loop in
`scripts/browser.mjs`, T-015-06 took the pretty-printing out of the corpus and gave the suite a
config, T-015-02 built an isolated gate an agent can run mid-edit. Nobody has re-measured the pair
since all three landed.

Measured on **9 August 2026**, on this machine, against an isolated build of the collection as it
now stands — **695 recipes, 720 built pages, 778 routes, 1,293 tests in 24 files**:

| gate | recorded in `what-the-checks-cost.md` | **measured today** | change |
| --- | ---: | ---: | ---: |
| `npm run verify` | 6.55s | **3.30s** | 2.0× |
| `check-overflow`, 3 widths | 393.89s | **70.70s** | 5.6× |
| `check-touch`, 3 widths | 396.53s | **71.35s** | 5.6× |
| **the sweep pair** | **792.77s** | **142.05s** | **5.6×** |

Per page load: **184.92 ms → 30.29 ms.** Both sweeps ran to completion at exit 0 on the first
attempt, 2,334 page views each.

**So the gate an agent waits on is about two and a half minutes, and the board says thirteen to
fifteen.** Nineteen tickets carry a criterion demanding `verify:mobile`; fifty name `npm run
verify`. Five knowledge and gaps pages quote the old figure. An agent reading any of them plans
around a number that is wrong by more than five times, which is its own cost — it is why the
expensive gate gets run once and hoped over rather than run whenever it would help.

**Every figure above is a single run on a quiet tree.** They are enough to say the old numbers are
stale and not enough to replace them. T-017-01 does the replacing, to the standard
`what-the-checks-cost.md` already set: each stage its own command, the exit code read from the
command rather than from a pipeline, three consecutive runs.

### What is still genuinely expensive, now that the sleep is gone

Two things, and they are structural rather than accidental.

**Every page is loaded twice, by two programs, for two questions.** `check-overflow` walks 778
routes at 375, 390 and 768px — 2,334 loads. Then `check-touch` launches a second Chrome and walks
**the same 2,334 loads** to ask a different question of the same rendered page. The navigation is
now the whole cost of a load: `browser.mjs` measures a page in about 30 ms and roughly 60 ms of
that used to be the sleep the reorder removed. One pass that runs both probes per navigation is
half the pair, and it is half of the only part of the gate anyone waits for.

**A sweep that hangs still hangs forever.** `what-the-checks-cost.md` §7 is the largest finding
S-015 produced and nothing has ever owned it: `Cdp.send` at `scripts/browser.mjs:229-235` stores
`{ok, fail}` in `this.waiting` and settles only when a reply with the same id arrives. **There is
no timeout**, and `Cdp.connect` (`:200-206`) attaches its `error` listener `{once: true}` for the
connect alone, so nothing watches the socket for `close` or `error` afterwards.
Three of nine full sweep attempts completed while that page was being written; a lost CDP socket
leaves the process sitting at 0.0% CPU until somebody kills it.

`.github/workflows/ci.yml` already routes around it with `timeout-minutes: 30` and says so in a
comment — *"a hung Cdp.send has no timeout of its own"*. **CI has a workaround; an agent's laptop
has `session_timeout=3600s`.** A hang costs an hour and produces nothing, which is worse than any
slow gate in this repository. Both sweeps completed today, twice out of two — that is one quiet
afternoon, not a fix, and the shorter run only means the window is 5.6× smaller than it was.

### The ticket that already does the third thing, and why it is stuck

**T-015-05 (`say-which-gate-a-ticket-owes`) is the right answer to the largest remaining cost and
it cannot run.** Two of its premises expired:

- It depends on `T-015-04`, which is blocked on an operator holding a Cloudflare API token. The
  dependency was written so the page could say the sweep had moved to CI — **but the sweep is
  already in CI.** `ci.yml` runs `npm run verify:mobile` as its own job on every pull request, and
  T-015-04's reviewer cites a green run: 4,260 page views in 422s. What T-015-04 still owes is
  *promotion*, which no guidance page depends on.
- It says *"You own `CLAUDE.md`"*. **Lisa 0.5.0 deleted `CLAUDE.md` and `AGENTS.md`** as part of
  retiring RDSPI; both were Lisa's own boilerplate and neither held a line of project knowledge.
  The file the ticket was written to edit is not there.

This story does not duplicate that work. **T-015-05 is amended in place** — its dependency
re-pointed at T-017-01 so it quotes measurements that are true, and its owned file re-decided,
since a project-authored `CLAUDE.md` is a different thing from the one Lisa removed and the ticket
has to establish that Lisa leaves it alone.

### What this story is not

**Not a case for sampling the sweep.** S-015 settled this and the answer has not changed: layout is
a property of a rendered page, `cornbread-dressing` sits exactly 1px past the edge at 375px, and
which recipe lands at 0, 1 or 2px is a function of the longest string in a cell rather than of its
template. Every page, every width, both questions. This story makes the pass cheaper; it does not
make it smaller.

**Not `--changed` or `vitest related`.** `what-the-checks-cost.md` §8 reproduced the false green end
to end — a broken timer in `avgolemono.cook` fails `vitest run` at exit 1 and passes
`vitest run --changed` at exit 0, because all 695 `.cook` files sit outside the module graph and the
one selector that works reads a file `.gitignore` forbids git from reporting. **A gate that passes
silently on a broken tree is worse than a gate that is slow.**

**Not a rewrite of fifty tickets.** T-015-05 already established the shape: one page every agent
inherits beats fifty files that go stale on the next story.

## Shape of the work

Three tickets and one amendment. Two of the three edit `scripts/browser.mjs`, so they run in a line
rather than beside each other.

- **T-017-01** re-measures the pair to the page's own standard and dates the result beside the old
  survey rather than overwriting it. It is first because everything else quotes it, including the
  amended T-015-05.
- **T-017-02** runs both probes per navigation instead of loading every page twice. It is the
  largest saving left and it is the riskiest edit, because the two checkers currently share only a
  library.
- **T-017-03** gives `Cdp.send` a timeout and watches the socket. Smallest change, largest bad case:
  it turns a lost hour into a named failure.
- **T-015-05**, amended, states which gate a ticket owes. **It is the ticket with the largest effect
  on what an agent actually waits for**, because the cheapest sweep is the one a ticket correctly
  does not run.

**T-017-03 is the one to cut if this story needs to be smaller** — but read what it costs when it
bites before cutting it.

## Conventions

Everything in `README.md` holds. Four bind hardest here.

**Never fabricate a number, and never inherit one.** Every figure in this story came off this
machine on 9 August 2026 and every one of them is a single run. A ticket that quotes one
re-measures it first, three consecutive runs, and says which it used.

**The exit code comes from the command, not from a pipeline.** `cmd | tail` reports `tail`'s status.
That is how T-010-03 once certified an aborted sweep as green, and it is why `ci.yml` runs
`npm run verify:mobile` whole and unpiped.

**A stage time is not a pipeline time.** `what-the-checks-cost.md` §2 records the stages summing to
7.91s against a 6.55s pipeline and refuses to adjust either. Keep both readings and say which is
which.

**Superseding a measurement means dating it, not deleting it.** `docs/gaps/filter.md` is the model:
its 7 August survey is left exactly as it stands and the second measurement sits below it under its
own date. No ticket here edits a figure in place.
