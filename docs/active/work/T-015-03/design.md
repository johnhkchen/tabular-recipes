# T-015-03 — Design

Four defects, four decisions, and one thing deliberately left alone. Every rejected option below was
rejected against a measured number or against an acceptance criterion, not against taste.

## 0. The constraint that shapes all four

**The sweep's verdicts must be identical before and after, diffed on full output.** That is stronger
than "same faults found": the summary line prints `N page views at 375px, 390px, 768px`, so any
change to *how many pages are loaded* is a diff. Three of the four decisions below are bounded by
that, and it is the reason the 768 decision comes out the way it does.

## 1. The settle loop

**Chosen: assert, read, and sleep only when the read is wrong — with the same five rungs and the
same total wait budget.**

```js
for (let tries = 0; tries < 5; tries++) {
  await send('Emulation.setDeviceMetricsOverride', metrics);
  if ((await evaluate('document.documentElement.clientWidth')) === metrics.width) return true;
  await new Promise((r) => setTimeout(r, 120));
}
return false;
```

A page that has already taken the override returns after one `clientWidth` read — **0.83 ms
measured** — instead of after 121.76 ms of sleeping. A page that has not gets exactly the ladder it
gets today: checks at 0, 120, 240, 360 and 480 ms, giving up 600 ms after the first assert, which is
the same wall of patience the current loop offers. The only behavioural difference on the failing
path is one extra `clientWidth` read.

**Why the trailing sleep is unconditional** (rather than skipped after the fifth read): keeping it
keeps the give-up budget identical to today's. Saving 120 ms on a path that has never been observed
to run, at the price of a second number to reason about, is not a trade worth making.

Rejected:

| option | why not |
| --- | --- |
| **Delete the sleep entirely** | It is a different claim, and `docs/gaps/README.md:495` reserves it: the loop exists because an override issued during a navigation is silently dropped. Reordering keeps the guarantee; deleting removes it. The 519.17s of sleeping is *a ceiling on this ticket, not a prediction of it* |
| **Shorten the sleep to 40 or 60 ms** | Unmeasured, and unmeasurable from what exists: every one of 3,595 instrumented loads settled on its first try, so nothing observed says what a shorter sleep costs in retries. S-015's conventions forbid naming a number nobody has run |
| **Wait on an event instead of polling** | There is no CDP event for "the override took". `Emulation.setDeviceMetricsOverride` resolves when it is accepted, which is precisely the thing that lies |
| **Drop the ladder to one try now that the read is first** | The ticket forbids it, and the comment at `browser.mjs:191-198` is the reason: a dropped override reads as a phantom overflow, and this corpus is 1px-marginal (`cornbread-dressing`) |

**The evidence this needs is a page that genuinely takes a second lap**, because this corpus has
never produced one (2,133 of 2,133 first-try). Design of that probe is in `plan.md` §4: the only
path that returns from `navigate` with a navigation still in flight is the 8 s fallback at
`browser.mjs:216`, so a page whose load event does not arrive within 8 s is the shape that needs a
retry. That is a fixture, and the artifact will say so plainly rather than dress it up as a site
page.

## 2. The leaked listener

**Chosen: `Cdp.off(method, watcher)`, removal in a `finally`, `clearTimeout` on the fallback, and
dispatch over a copy of the watcher list.**

```js
off(method, watcher) {            // symmetric with on(), same Map
  const watchers = this.watchers.get(method);
  ...splice, and drop the key when it empties
}
```

`navigate` keeps its watcher and its timer in scope and releases both in a `finally`, so a throw
from `Page.navigate` cannot leak either.

Dispatch at `:166` currently iterates the live array. Once `off()` exists, a watcher that removes
itself during dispatch would shift the array under the loop, so dispatch iterates a copy. One line,
and it removes a class of bug rather than a bug.

**Two small additions to the public shape, both earning their place:**

- `open()` returns `off` alongside `on`. A caller that can register and cannot unregister is the
  defect being fixed, one level up.
- `Cdp.listeners(method)` returns a count, and `open()` exposes it. The acceptance criterion is
  *show the listener count staying flat across a long run rather than asserting it* — that requires
  the shipped object to be able to say how many listeners it holds. It is a counter, not a hook.

Rejected: **a `once: true` option on `on()`** — it would fix `navigate` and leave the missing `off`
missing, and the 8 s fallback still has to clear its timer, so the `finally` is needed regardless.
Rejected: **a WeakRef/FinalizationRegistry** — machinery for a problem that is one `splice`.

## 3. The build guard

**Chosen: call `moved()` at the existing 100-page progress cadence, and on a moved build print the
existing message and exit 2 immediately.**

The guard's text, its meaning and its exit code are untouched; what changes is *when* it is asked.
Today it is asked once, at `check-overflow.mjs:182` and `check-touch.mjs:307`. After this it is
asked at every hundredth probe as well — and both checkers already print `  …N pages` there, so the
periodic check costs nothing new in structure.

The end-of-run check **stays**, because a build that moves in the last 99 pages must still be
caught. The early exit and the late exit print the same sentence from the same place in each file;
the sentence is lifted into a local function so the two cannot drift apart, and the string itself is
copied character for character from what is there now.

Rejected:

| option | why not |
| --- | --- |
| **`fs.watch` on the root** | A second mechanism for a question `watchBuild` already answers by mtime, and a watcher on 710 files plus `_astro/` is a new failure mode inside a script whose job is to be trustworthy |
| **Check on every page** | The cost of `moved()` is a full `readdirSync`/`statSync` walk; per page it is a new tax on the thing this ticket exists to make cheaper. §5 of `plan.md` measures the walk before choosing the cadence |
| **A timer that aborts asynchronously** | An abort in the middle of a `page.go()` leaves Chrome and the server to be torn down from two places. The loop boundary is the safe seam |
| **Weaken it to a warning** | Explicitly forbidden. Its whole value is refusing to certify |

## 4. The third width

**Chosen: the 768 pass stays, and the default says so out loud — `--width` defaults to
`375,390,768`, the loop iterates exactly the widths it is given, and `DESKTOP` stops being a fourth
width appended behind the caller's back.**

The argument, with the numbers it rests on:

- **What it buys.** One boolean per page: `.cell--ingredient` must not compute to `position:
  sticky` above 44rem (`check-touch.mjs:257-262`). That is claim 4 of the file's four, and the only
  proof on the board that a narrow-width behaviour does not leak onto a desktop.
- **What it costs.** 710 loads — a third of `check-touch`. At today's 185 ms that is ~132 s; after
  §1 it is a third of a much smaller number.
- **Scoping it by page saves almost nothing.** 685 of the 710 built pages contain `.table-scroll`;
  `/list/` is not one of them. Skipping the pages that have no table saves **25 loads of 710, 1.2%
  of the pass** — and it changes the printed `N page views` count, which fails the verdict-identity
  criterion outright. A saving of 1.2% is not worth buying a diff with.
- **Scoping it by probe is already true.** At 768 the checker runs the pinned test and `continue`s
  past everything else. There is nothing left to scope there.
- **Deleting it is the one thing forbidden.** *Do not quietly drop a check — that is how coverage
  disappears.*

So the honest defect is not the cost, it is the **concealment**: `check-touch.mjs:72` advertises two
widths, `:228` runs three, and `package.json:20` names none, so the only way to learn the sweep's
real width count is to count `go()` calls — which is what T-015-01 had to do. The fix is to stop
lying in the default.

Under `verify:mobile` this is behaviour-identical: three widths, same order, same probes, same
summary line. Two things follow that are not identical, and both are improvements rather than
silent losses:

- `node scripts/check-touch.mjs --width 375` now runs **one** width instead of two. Today a caller
  asking for one width silently gets 768 as well.
- Because that could quietly drop claim 4, the script **says so** on stderr when no width above
  `snug` is given: *no width above 704px, so the pinned column above 44rem is not being checked.*
  It never fires under the default.

Rejected: **keeping `[...widths, DESKTOP]` and only documenting it** — the ticket asks the default
to say it out loud, and a comment beside a lie is still a lie in `--help`. Rejected: **scoping the
768 pass to pages that carry a table** — 1.2%, and it breaks verdict identity.

**Recorded, not fixed:** `--hide-scrollbars` (`browser.mjs:128`) applies at every width, so the 768
pass measures a viewport no desktop user has. Goes to `docs/gaps/README.md`.

## 5. The two correctness findings

**Chosen: recorded in `docs/gaps/README.md`, in the section T-015-01 opened, and not fixed.**

They change what the sweep *reports*; this ticket changes what it *costs*, and the ticket is
explicit that one run cannot prove both. The recording carries: `/list/` swept empty by
`check-overflow` while `check-touch` seeds it; `CHROME_BIN` needing a literal path; and the
`mkdtemp` profile never removed. Each names the line it lives on so the next reader does not have to
find it again.

## 6. What is not being touched, and why it matters here

**The hang** (`Cdp.send` has no timeout — `docs/knowledge/what-the-checks-cost.md` §7). Three of
nine sweep attempts completed on this machine. It is out of scope by the ticket's own words and by
`docs/gaps/README.md:501-511`, which says adding a fourth defect is the operator's decision. It is
nonetheless the largest risk to *this* ticket's evidence, because before/after wall clocks require
runs that finish. The plan's answer is to re-run a hung sweep and say so, never to quietly reuse a
partial one.

**The rendering.** 61.1 ms of each 184.37 ms load is navigate-and-probe, and the ticket forbids
sampling, skipping and caching. Nothing here touches which pages are loaded or what is measured on
them — except the 768 default, which loads exactly the same pages as before.
