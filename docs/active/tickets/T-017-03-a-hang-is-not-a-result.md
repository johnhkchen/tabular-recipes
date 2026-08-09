---
id: T-017-03
story: S-017
title: a-hang-is-not-a-result
type: task
status: done
priority: high
phase: done
depends_on: [T-017-02]
---

## Context

**A sweep that loses its socket to Chrome sits at 0.0% CPU until somebody kills it, and on an
agent's machine that somebody arrives an hour later.**

`docs/knowledge/what-the-checks-cost.md` §7 is the largest finding S-015 produced and no ticket has
ever owned it. Read the whole section before writing a line; it names the exact call and it was
diagnosed live rather than reasoned about.

`Cdp.send`, `scripts/browser.mjs:229-235`:

```js
send(method, params = {}, sessionId) {
  const id = ++this.nextId;
  return new Promise((ok, fail) => {
    this.waiting.set(id, { ok, fail });
    this.socket.send(JSON.stringify({ id, method, params, sessionId }));
  });
}
```

**Nothing ever settles that promise except a reply carrying the same id.** And `Cdp.connect`
(`:200-206`) attaches its `error` listener `{once: true}` for the opening handshake alone, so after
connect nothing watches the socket for `close` or `error` at all. A CDP socket that goes away
mid-run leaves every pending and every future `send()` permanently unsettled: the event loop
empties and the process sits there.

§7's instrumented run names the call. Its tally at the moment of the kill read
`gos: 1463, navs: 1463, sleeps: 1463, settleChecks: 1462` — load 1,463 navigated, re-asserted its
override and slept, and then the `evaluate('document.documentElement.clientWidth')` on the next
line never came back. Diagnosed with `lsof`: the node process held exactly one TCP entry, its own
static file server, and **no connection to Chrome's debugging port at all**, while Chrome was alive
and answering HTTP.

Three of nine full sweep attempts completed. Hang points at 459, ~1,463, ~1,500, ~1,700, ~1,900 and
~1,900 — spread across the run rather than clustered on one route, so **it is not a page that
breaks it.**

### 1. The exposure is smaller now, and that is not the same as fixed

S-017 measured the pair at about 142s on 9 August 2026 against §7's 793s, and both sweeps completed
twice out of two. **A window five times shorter is a smaller chance of the same defect, not its
repair**, and T-017-01 will have restated the exposure honestly. `.github/workflows/ci.yml` already
carries `timeout-minutes: 30` on its `sweep` job with a comment naming this exact cause — **CI has
a workaround and a laptop has `session_timeout=3600s`.**

The asymmetry is the argument for this ticket: an hour spent producing nothing is worse than any
slow gate in this repository.

### 2. Two halves, and both are needed

**A timeout on the reply.** Every `send()` gets one. Pick the budget from measurement rather than
from taste — `navigate` already carries an 8s fallback (`browser.mjs:291-305`) and that number has
a reason behind it; say what yours is. Consider that `Page.captureScreenshot` under `--shots`
legitimately takes far longer than an `evaluate`, so a single flat budget may be the wrong shape.

**A socket that is watched for its whole life.** `close` and `error` after connect must reject every
pending `send()` and every subsequent one, rather than leaving them to a timeout each. §7 records
the distinction that matters: when the browser goes away in a way the client **notices**, the
checker already behaves correctly — it exits 2 with `Could not finish: {"code":-32001,…}` and prints
`BY_HAND`. **The bug is specifically silent failure.** A watched socket turns the silent case into
the case that already works.

### 3. What a hang must look like afterwards

Not a hang. **Exit 2, with a sentence that names what stopped and where.** `2` is already the
repository's *could not look* code — `existsSync(CHROME)` failing, a build that moved, a CDP error —
and `ci.yml`, every ticket criterion and `lisa`'s own check contract read it that way. A timeout is
not a verdict on anyone's markup and must never be reported as one.

The message says the method, the route being swept and the page number reached, because §7's whole
diagnosis rested on knowing it stopped on load 1,463. **Print `BY_HAND`**, as the other exit-2 paths
do.

### 4. Prove it against a real disappearance, not a mock

A timeout that has only been unit-tested is a timeout nobody has watched work. **Kill Chrome
mid-sweep** — the child is on `chrome.child` — and show the run exiting 2 within the budget with the
right sentence, with the exit code read from the command. Then show a normal full sweep still
passing at exit 0 and **no slower than before**: a per-send timer on 2,334 loads must not cost
anything measurable, and if it does, that is a finding to report rather than absorb.

### 5. What must not change

- **The 8s fallback in `navigate` stays.** It solves a different problem — a load event that never
  arrives — and §7 is explicit that a lost load event cannot hang a run.
- **The settle ladder stays five rungs**, with the read before the sleep. That is T-015-03's saving
  and this ticket does not touch `go()`.
- **No retry.** A reconnect-and-continue loop turns a diagnosable failure into an intermittent one,
  which is the condition this defect was hardest to find under. Fail, say why, exit 2.
- **The `#fragment` about:blank round trip stays** (`browser.mjs:281-296`).

## Acceptance Criteria

- Every `Cdp.send()` settles: on reply, on timeout, or on the socket closing or erroring. **Show
  there is no path left that waits forever**, and say how that was established rather than asserted.
- `close` and `error` after connect reject **all pending sends and all subsequent ones**, and the
  work artifact shows a pending send rejected by the socket rather than by its own timer.
- The timeout budget is **argued from a measurement**, not chosen. The longest legitimate `send()`
  observed across a full sweep — including `--shots` — is reported, and the budget is set against
  it with the headroom stated.
- **Chrome is killed mid-sweep and the run exits 2** within the budget, printing the method, the
  route and the page number reached, followed by `BY_HAND`. Paste the output and read the exit code
  from the command.
- A full `npm run verify:mobile` still passes at exit 0 afterwards, and its wall clock is compared
  **three runs before and three runs after** against T-017-01's figures. Any regression is reported,
  not absorbed.
- Exit `2` still means *could not look* everywhere it is produced, and no timeout is ever reported
  as a layout or tap-target fault.
- **No retry or reconnect is introduced.** Diff and show it.
- `navigate`'s 8s fallback, `go()`'s five-rung ladder and the `#fragment` about:blank round trip are
  unchanged. Diff and show it.
- `docs/knowledge/what-the-checks-cost.md` §7 gains a dated closing note saying what now happens
  instead of a hang. **The section itself is not rewritten** and its figures are not edited.
- `.github/workflows/ci.yml`'s `timeout-minutes: 30` and its comment are **reviewed**: the work
  artifact says whether the belt is still wanted now the braces exist, and changes it only if it
  argues for the change.
- `npm run verify` passes and `npm run verify:mobile` passes, both with the exit code taken from
  the command rather than a pipeline.
- Only `scripts/browser.mjs`, `.github/workflows/ci.yml`, `docs/knowledge/what-the-checks-cost.md`
  and `docs/active/work/T-017-03/**` are modified.
