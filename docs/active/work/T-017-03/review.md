# T-017-03 — a hang is not a result

**A sweep whose browser goes away now exits 2 in seconds and says which call stopped, on which
route, at which page view.** Before this ticket the same event was a process at 0.0% CPU that had
to be killed from outside — reproduced here, on this branch, before a line was changed: Chrome
killed 20 seconds into a sweep, still running 90 seconds later, killed with `SIGKILL`.

| the browser | before (`c04304d`) | after (`0440c6e`) |
| --- | --- | --- |
| killed 20s in | **hung**, 90s+, killed from outside | **exit 2, 8.00s after the kill** |
| frozen with `SIGSTOP`, socket left open | nothing could have ended it | **exit 2, 17.99s after the freeze** |

```
Could not finish: Emulation.setDeviceMetricsOverride was not sent: the browser's DevTools socket
errored — /nixtamalised-masa/ at 375px, page view 515 of 2334
```

## What changed

Two commits, both through `lisa commit-ticket`, three files, **+182 −7**
(`git diff --numstat c04304d..HEAD`).

| file | change |
| --- | --- |
| `scripts/browser.mjs` | **+134 −5.** `REPLY_BUDGET`, a `close`/`error` watch on the socket, `Cdp.lose()`, a per-send timer, a budget on the opening handshake, and where-it-stopped in `sweep()`'s failure line. Seven hunks, none of them in `navigate`, `go` or the `#fragment` round trip. |
| `docs/knowledge/what-the-checks-cost.md` | **+37 −0.** §7 gains a dated closing note. **No line above it is edited and no figure in it is touched.** |
| `.github/workflows/ci.yml` | **+11 −2.** The `timeout-minutes: 30` comment, reviewed. The value is kept and the argument for keeping it is written down. No step, command or job changed. |

- `0440c6e` Settle every CDP send, and watch the socket for its whole life
- `645b7c7` Say what happens now instead of a hang, and why CI keeps its half-hour anyway

## The two halves

**A watched socket.** `Cdp`'s constructor now adds permanent `close` and `error` listeners. Either
one calls `lose(why)` once: it records the sentence, rejects **every pending send** with it, and
makes **every subsequent send** reject without being written to a dead socket. `Cdp.connect`'s
`{once: true}` error listener was for the opening handshake alone and still is; these are separate
and they outlive it.

**A budget per send.** Every `send()` now has four ways out and no fifth: a reply carrying its id, a
CDP error carrying its id, the socket going, or its own timer. A reply that arrives after the timer
finds nothing waiting, which the message handler already tolerated (`if (!pending) return`). A
`socket.send()` that throws is caught and clears its own timer.

The socket is the mechanism and the timer is the backstop. §7's socket went away with *nothing*
noticing — `lsof` showed no connection to Chrome's debugging port at all — so the watch is what
turns that into an error, and the timer is what catches a case where even the watch says nothing.

## The budget, argued from a measurement

`.lisa/attempts/T-017-03/1/work/instrument.mjs` wraps `Cdp.prototype.send` and times every call.
It patches nothing else and imports `scripts/` as it stands. **Two full sweeps, both questions, all
778 routes at all three widths, 30,728 sends timed, both exit 0** (`logs/stats-full.json`,
`logs/stats-shots.json`, 74.78s and 201.52s in `logs/index.tsv`).

| method | n | median | p99 | **max** |
| --- | ---: | ---: | ---: | ---: |
| `Target.attachToTarget` | 1 | 544.51 | — | **544.51 ms** |
| `Target.createTarget` | 1 | 39.51 | — | 39.51 ms |
| `Runtime.evaluate` | 7,009 | 0.71 | 3.36 | 34.02 ms |
| `Page.navigate` | 2,511 | 11.30 | 13.33 | 18.00 ms |
| `Emulation.setDeviceMetricsOverride` | 4,674 | 0.23 | 1.03 | 11.16 ms |
| `Page.enable` | 1 | 7.61 | — | 7.61 ms |
| **`Page.captureScreenshot`** (the `--shots` run) | 2,334 | 53.10 | 90.95 | **201.01 ms** |

**The longest legitimate `send()` observed anywhere, including `--shots`, is 544.51 ms** — the one
`Target.attachToTarget` that opens the page, at startup. The longest *repeated* one is
`Page.captureScreenshot` at 201.01 ms, on `/menu/bowl-shop/` and `/menu/bakery/`, the longest
documents in the collection. (`Page.navigate` reached 374.85 ms once during the `--shots` run, on
`/hot-cross-buns/`, with a screenshot's encoding on the same thread.)

**The budget is 10s by default and 30s for `Page.captureScreenshot`.** The headroom, stated:

- 10,000 / 544.51 = **18×** the slowest call ever observed; **294×** the slowest `evaluate`.
- 30,000 / 201.01 = **149×** the slowest screenshot.
- A CI runner is roughly **3×** slower than this machine — T-015-04's green run did 4,260 page views
  in 422s where this does 2,334 in 75 — so **6× headroom survives** on the runner.

**Why the shape is two budgets and not one.** The ticket asked this to be considered rather than
assumed. `Page.captureScreenshot` is the only call whose cost is a function of the rendered page
rather than of a message round trip, and it measures that way: 6× the slowest `evaluate`, and the
spread across pages is 4× where every other method's is flat. At today's absolute numbers a single
flat budget would in fact do — 201 ms is nowhere near 10s. It gets its own anyway because `--shots`
is a debugging mode on a machine that may be doing something else, a false timeout there costs a
person their investigation, and the cost of the second entry is one line.

## How "no path waits forever" was established

Not asserted: enumerated, then watched. `logs/every-wait.log` is the grep.

**There are exactly six promises in the file**, and each is answered:

| line | promise | what settles it |
| --- | --- | --- |
| `:84` | `server.listen` | node's own callback — a local listen, not a remote party |
| `:169` | Chrome naming its debugging port | `setTimeout … 20000` — **pre-existing** |
| `:273` | the DevTools handshake | `setTimeout … 10s` — **new**; a handshake that never completes was the same hour as a reply that never arrives |
| `:330` | `send()` | reply, CDP error, socket, or budget — **new** |
| `:414` | `Page.loadEventFired` | `setTimeout(done, 8000)` — **pre-existing and unchanged**, the fallback §7 says cannot hang a run |
| `:434` | the 120ms settle sleep | its own timer |

Everything `sweep()` awaits reaches the browser through `send()`, `navigateTo()` or `launch()`, and
those are rows 2–5. Then both live demos below, which is the part that matters: an enumeration is an
argument and a killed browser is evidence.

## Killing the browser, and freezing it

`kill-mid-sweep.zsh` starts the real command as a background job, signals **the Chrome that is that
job's own child** (by ppid — `pkill -f Chrome` would take a peer agent's sweep with it), and reads
the exit code from `wait`. A watchdog SIGKILLs the sweep after a limit, because a hang is the thing
being measured and it has to be bounded from outside. Nothing is piped. `logs/kills.tsv`.

**Before the change** (`logs/before-kill-TERM.log`, run at `c04304d`):

```
== before-kill-TERM: TERM the browser 20s in, then wait up to 90s
sweep pid 31550, children: 31552
  31552  /Applications/Google Chrome.app/Contents/MacOS/Google Chrome
sent SIGTERM to 31552 at +20s
HUNG: still running 90s after the signal; killed with SIGKILL (exit 137)
  …400 pages
```

**After** (`logs/after-kill-TERM.log`), the same command, the same 20 seconds, the same signal:

```
sent SIGTERM to 32967 at +20s
exit=2, 8.00s after the signal
--- last 20 lines of after-kill-TERM.log ---
Could not finish: Emulation.setDeviceMetricsOverride was not sent: the browser's DevTools socket errored — /nixtamalised-masa/ at 375px, page view 515 of 2334

To check by hand instead: build, serve dist/, open a page, and in the console run
…
```

Method, route, page view, then the whole `BY_HAND` block, then exit 2 read from `wait`.

**The 8.00 seconds is not a new wait and is worth naming.** The socket died while the run was
between the `Page.navigate` reply and a load event that was never coming — so what ended that gap
was `navigate`'s existing 8-second fallback, and the *next* send was refused instantly. The fallback
stays, as the ticket requires; the worst case a lost socket can now cost is that 8s plus a refusal,
or the 10s budget, whichever the run was inside.

**And the case the socket cannot catch** (`logs/after-freeze-STOP.log`): `SIGSTOP` freezes Chrome
with the socket still open, so nothing closes and nothing errors. Only a timer can end it, and one
does:

```
sent SIGSTOP to 33223 at +20s
exit=2, 17.99s after the signal
Could not finish: Emulation.setDeviceMetricsOverride did not answer within 10s — /muhammara/ at 375px, page view 501 of 2334
```

## A pending send rejected by the socket, not by its own timer

A killed sweep cannot prove that on its own: a page view is about 32 ms, so whether a send happened
to be *in flight* at the moment Chrome died is luck. `socket-vs-timer.mjs` makes it deterministic —
real `Cdp`, real Chrome, one `Runtime.evaluate` with `awaitPromise: true` on a promise nothing ever
resolves, so the send is guaranteed still pending. `logs/socket-vs-timer.log`, **exit 0**:

```
1. a send that is pending when the browser goes away
   budget for Runtime.evaluate: 10s

  ok  the send is still pending after 500ms (cdp.waiting holds 1)
   rejected 35ms after the kill, 538ms after the send:
     the browser's DevTools socket errored
  ok  the socket rejected it, not the timer
  ok  it did not say it timed out
  ok  it landed far inside the 10s budget
  ok  nothing is left waiting
   the next send, 0ms:
     Runtime.evaluate was not sent: the browser's DevTools socket errored
  ok  a subsequent send is refused rather than sent
  ok  it is refused at once

2. a send that never comes back from a browser that is alive and answering

  ok  the browser is still answering (6 * 7 = 42)
   rejected after 10002ms:
     Runtime.evaluate did not answer within 10s
  ok  the timer ended it
  ok  it waited its budget and not much more
  ok  nothing is left waiting
  ok  the socket is not marked lost, because nothing happened to it
```

**35 ms against a 10,000 ms budget** is the whole claim: the socket ended it, and it is not
arithmetically possible for the timer to have. The second half is the mirror image — a browser that
is demonstrably alive (`6 * 7 = 42` round-trips while the other send is stuck), nothing closed,
nothing errored, and the send still settles, at 10,002 ms.

## Wall clock: three runs before, three after

Method is T-017-01 §13's: every run its own command, `$?` on the next line, **no pipeline in any
timed command**, one-minute load read immediately before and after. `measure.zsh`, raw rows in
`logs/index.tsv`. `npm run verify:mobile` whole, sweeping the shared `dist/`, which is what
T-017-01 measured.

| | 1 | 2 | 3 | **mean** | exit | page views |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **before** (`c04304d`) | 75.59s | 76.67s | 76.33s | **76.20s** | 0,0,0 | 2334 |
| **after** (`0440c6e`) | 75.77s | 74.57s | 75.20s | **75.18s** | 0,0,0 | 2334 |

**No regression, and none to absorb: the after set is 1.02s (1.3%) *faster*, which is noise in the
direction of nothing happening.** The spread inside each set — 1.08s before, 1.20s after — is larger
than the gap between them. Per send that difference is −0.07 ms across 14,197 sends a sweep, which
is another way of saying the timer costs nothing measurable: `setTimeout`/`clearTimeout` on a
sub-millisecond round trip is not a cost this gate can see.

**Against T-017-01's figures**, which is what the criterion asks: it measured `npm run verify:mobile`
whole at **146.84s** (147.18 / 147.18 / 146.15, all exit 0) *before T-017-02 merged the two sweeps
into one traversal*. This ticket's before-set of 76.20s is that saving already landed, not a change
of this ticket's; T-017-03 moves it by −1.3%, i.e. not at all. `npm run verify` is **3.52s, exit 0**
against T-017-01's 3.2s, inside that gate's stated ±0.2s noise floor plus the load it was taken at.

## Exit codes 0, 1 and 2, all still meaning what they meant

`exits.zsh` → `logs/exits.log`. Five commands, the exit code taken from each command
(`${pipestatus[1]}` — the `sed` in the harness indents output only and never supplies a status).

| | command | exit |
| --- | --- | ---: |
| a clean page | `check-overflow --also touch --root <clean> /` | **0** |
| a 2000px `<div>` and a 12px `<a>` | same, `--root <fault>` | **1** — `SCROLLS`, `<div> reaches 2000px`, `SHORT … <a> is 12px, wants 44 "tiny link"` |
| no build there | `--root <nothing-here>` | **2** + `BY_HAND` |
| no browser there | `CHROME_BIN=/nowhere/Google Chrome` | **2** + `BY_HAND` |
| a question nobody has | `--also nonsense` | **2** |

**A timeout is never reported as a fault.** It lands in `sweep()`'s `catch`, which returns 2, prints
`Could not finish:` and `BY_HAND`, and never reaches a question's `look` or its fault tally — the
two demo runs above show exactly that shape and no `SCROLLS` or `SHORT` line among them.

## No retry, no reconnect — shown

```
$ grep -in "retry\|retries\|reconnect\|re-connect\|reopen" scripts/browser.mjs
206: * These are not patience and they are not a retry. Past this, the reply is not late: it is not
259:   * NOT A RECONNECT. Whatever went wrong is diagnosable exactly once, and reconnecting turns that
```

Both matches are comments saying there is not one. `Cdp.connect` is called from exactly one place
(`open()`, `:375`), `new WebSocket` appears exactly once (`:270`), and `open()` is called from
exactly one place (`sweep()`, `:578`). `lose()` is idempotent and has no path back to alive.

## What must not change, diffed

`logs/unchanged.log`. The block from `let showing = null;` through `go()`'s `return false` — which
is `navigate`, `navigateTo` and `go` entire, **36 lines** — extracted from both revisions and
`diff`ed: **identical, no difference.** That covers all three at once:

- **`navigate`'s 8s fallback** — `fallback = setTimeout(done, 8000)`, still there.
- **`go()`'s five-rung ladder, read before sleep** — `for (let tries = 0; tries < 5; tries++)` and
  the 120 ms sleep after the read, still there. T-015-03's saving is untouched.
- **The `#fragment` about:blank round trip** — `if (sameDocument) await navigateTo('about:blank')`,
  still there.

The seven diff hunks land at `launch()`'s tail (the new constant), three inside `class Cdp`, and
three inside `sweep()`. None is inside that block.

## CI's `timeout-minutes: 30`, reviewed

**Kept, and the comment rewritten, because the comment had become false.** It said *"A hung
`Cdp.send` has no timeout of its own"*, which is no longer true, and a workflow comment that
misstates the code is worse than no comment.

The belt is still wanted, and the argument is that it bounds a different thing from the braces:

- The budget bounds **one message**, not the job. A runner that stalls, or a Chrome that answers
  every message but stops firing load events — 8 seconds each over 2,334 loads is five hours — or
  anything stuck outside `Cdp.send` still runs to GitHub's **six-hour** default without it.
- It costs nothing when nothing is wrong. The job is minutes: 4,260 page views in 422s on that
  runner before T-017-02 halved the loads.
- Lowering it was considered and rejected: 30 minutes is roughly 4× the healthy job, and a runner
  under contention that took 3× longer than usual would still fit. A tighter belt would start
  failing green runs, which is the failure mode that teaches people to ignore a gate.

The `sweep` job's steps, commands and `env` are byte-identical; the diff is comment lines only.

## How it is tested

- **`npm run verify` passes** — `3.52s, exit 0`, code from the command, not a pipeline
  (`logs/verify-after.log`).
- **`npm run verify:mobile` passes** — three consecutive runs after the change, `75.77 / 74.57 /
  75.20s`, all **exit 0**, `2334 page views` printed by each question, plus three before it for the
  comparison. Six full sweeps, six completions.
- **Two more full sweeps** under instrumentation, both exit 0, one of them writing 2,334 screenshots
  — 30,728 sends, every one settled by a reply.
- **The failure paths are exercised, not reasoned about**: a killed browser, a frozen browser, a
  deterministic in-flight send, and the five exit-code commands.
- **Nothing in `docs/knowledge/what-the-checks-cost.md` above §7's new note was edited** — shown two
  ways: `git diff --numstat` on that file reports **37 insertions, 0 deletions**, and the first 305
  lines of the file are byte-identical across the change (`md5` = `269af6b180dc8c2d77417a9003895a01`
  at both `c04304d` and `HEAD`).
- **Scope**: `git status --porcelain` is clean for `scripts/`, `.github/` and
  `docs/knowledge/what-the-checks-cost.md`; the two commits list exactly the three files.

**What is not covered by an automated test**: nothing here is, and nothing here was. These scripts
sit outside `npm run verify` on purpose — they need a browser CI may not have. `socket-vs-timer.mjs`
is the closest thing to a test in this ticket and it lives in the work directory rather than in the
suite, for that reason and because it kills a browser to do its job.

## What still concerns me

**1. This does not say why the socket goes, and §7's question is still open.** What took the
connection away while Chrome was alive and answering HTTP is unknown. Every one of this ticket's
eight full sweeps completed, as did T-017-01's eighteen and T-017-02's thirty-one — so the defect
was not reproduced *spontaneously* here, only induced. The fix is written for the induced case and
argued to cover the spontaneous one, because both end in the same two places: a socket that closes
or errors, or a reply that does not come. **If a third mechanism exists, this does not catch it** —
though the timer bounds anything that ends in silence, whatever the cause.

**2. The 8-second worst case comes from `navigate`'s fallback, not from this ticket's budget.** A
sweep that loses its socket during the load-event gap waits that fallback out before the next send
is refused. The ticket requires that fallback to stay and §7 explains why, so this is correct rather
than a defect — but somebody reading "10-second budget" should know the observed worst case was 8s
on top of nothing, and 18s in the frozen case (8s fallback plus the 10s budget on the send that
followed it).

**3. `docs/gaps/README.md:508-518` is now stale and I could not fix it.** It still says `Cdp.send`
"has no timeout, and nothing watches the socket for `close` after the opening handshake", cites
`browser.mjs:182-188`, and records the defect as unowned. That file is outside this ticket's scope
line, which allows only `scripts/browser.mjs`, `.github/workflows/ci.yml`,
`docs/knowledge/what-the-checks-cost.md` and `docs/active/work/T-017-03/**`. **It wants a one-line
ticket**, and until it gets one the gaps page contradicts the knowledge page.

**4. The CI `sweep` job has not been seen green with this change**, for the same reason T-017-02
recorded: the branch is far ahead of `origin/ship-the-season` with no open pull request, and
`workflow_dispatch` needs the workflow on a pushed ref. The change to that file is comment-only —
`git diff` shows two hunks, both comments — and the job's one real command,
`npm run verify:mobile`, was run whole and unpiped three times at exit 0 here.

**5. The measurements are one machine and one afternoon.** 9 August 2026, `Mac17,2`, Node v24.18.1,
Chrome 151.0.7922.77, one-minute load 1.34–4.45 recorded on every timed run. The 3× CI-runner
factor used in the headroom argument is inferred from T-015-04's green run rather than measured
here, and it is the one number in the budget argument that did not come off this machine.
