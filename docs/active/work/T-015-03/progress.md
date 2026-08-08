# T-015-03 — Progress

Updated as the plan is executed. Deviations are recorded where they happen, with the reason.

## Done

### Step 0 — the baseline, on a frozen build ✅

`dist/` copied to a scratch directory and both sweeps run against it under `--root`, from a copy of
the pre-change scripts. The live `dist/` is shared with other agents on this branch; a before/after
comparison cannot be at their mercy.

| sweep | wall clock | exit | output | load before → after |
| --- | ---: | ---: | --- | --- |
| `check-overflow.mjs --width 375,390,768` | **348.60s** | **0** | `2130 page views at 375px, 390px, 768px — nothing scrolls sideways.` | 2.59 → 5.27 |
| `check-touch.mjs` (no `--width`, as `package.json:20` calls it) | **347.08s** | **0** | `2130 page views at 375px, 390px, 768px — everything a thumb has to hit is 44px, …` | 5.27 → 8.05 |
| **the pair** | **695.68s** | | | |

Both exit codes read from the command on the following line, never from a pipeline.

**Two notes on how these compare to T-015-01's figures.** They are lower than the 393.89s and
396.53s in `docs/knowledge/what-the-checks-cost.md` — a different day, a different load average, and
this run reads a `dist/` copy in `$TMPDIR`. And **`check-touch` as shipped completed on its first
attempt here**, where T-015-01 saw four attempts and no completions. The hang in §7 of that document
is real and is not fixed by this ticket; it did not fire today.

### Step 1 — `browser.mjs` ✅ — commit `4c86890`

- `Cdp.off(method, watcher)`; the key is dropped when its list empties.
- `Cdp.listeners(method)` — a count, so a long run can show the leak is gone rather than assert it.
- Event dispatch iterates a copy of the watcher list.
- `navigate` releases its watcher and clears its 8s fallback timer in a `finally`.
- `go` reorders to assert → read → sleep only if the read is wrong. Five rungs, 120ms between them,
  the same 600ms of patience before giving up.
- `open()` returns `off` and `listeners` alongside `on`.

Smoke: `check-overflow --width 375,390,768 / /list/ /miso-ramen/` → `9 page views … nothing scrolls
sideways.`, exit 0, **1.93s against the same command's 2.92s before**.

### Step 2 — the build guard, both checkers ✅ — commit `3956ace`

`notEvidence()` holds the sentence in one place per file, word for word as it was. `moved()` is now
asked on the existing `checked % 100 === 0` progress line as well as at the end; a moved build sets
`poisoned`, breaks the labelled sweep, and exits 2 after the normal teardown. `--shots` writes no
manifest on a poisoned run.

**Measured before choosing the cadence:** `moved()` over the 722-file frozen root costs **14.04 ms
median** (min 11.10, max 18.95, n=25). At every hundredth probe that is 21 calls per sweep — about
**0.3 s** added to a sweep that was 348s.

### Step 3 — the third width ✅ — same commit `3956ace`

`--width` now defaults to `375,390,768`; `DESKTOP` is gone as a silently appended fourth width;
`SNUG = 704` names the breakpoint and `!narrow` selects the desktop branch. The decision and its
numbers are in `design.md` §4 and repeated in the file header where the next reader meets them.

- `check-touch / /list/` before and after: **identical output**, `6 page views at 375px, 390px,
  768px`, exit 0 both.
- `check-touch --width 375 /` now says on stderr: *no width above 704px in this run, so nothing here
  checks that the ingredient column stops being pinned above 44rem.* It cannot fire under the
  default.

### Step 4 — the recordings ✅ — commit `2e28e40`

`docs/gaps/README.md` gains **"Three things the sweep does not check, or holds oddly"** under the
section T-015-01 opened: `/list/` swept empty by `check-overflow`, `CHROME_BIN` needing a literal
path (plus the unremoved `mkdtemp` profile), and `--hide-scrollbars` at 768px. Nothing fixed.

## In flight

- **Step 5d/5e — the after-sweeps** on the same frozen build, then a full-output diff against the
  baseline.

## Deviation: finding a page that needs a retry (step 5a)

The plan's fixture — a document held past `navigate`'s 8s fallback — **does not reproduce a dropped
override on Chrome 151**, and the reason is worth writing down: `Runtime.evaluate` issued while a
navigation is pending does not answer about the old document. It blocks until the new one commits.
Measured, holding the document 8300ms:

```
one rung alone reads clientWidth = 375  (wanted 375)
go() returned true after 8312ms; clientWidth = 375, title = slow
a page that settles at once: go() returned true after 25ms
```

A same-origin page that replaces itself on load (200ms, 400ms and 1200ms holds) does not drop it
either. `drop-probe.mjs` is the next attempt: it tries the override issued *concurrently* with
`Page.navigate`, a cross-origin self-replace, and a navigation with no post-load assert at all. What
it finds — including finding nothing — goes in `review.md` rather than being quietly dropped.

## Not done, and not being done

- No timeout on `Cdp.send`. The hang is out of scope by the ticket's own words and by
  `docs/gaps/README.md:501-511`.
- No sampling, skipping or caching of pages.
- `package.json` not opened — it is T-015-02's.
