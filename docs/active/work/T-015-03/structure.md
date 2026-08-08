# T-015-03 — Structure

The shape of the change, file by file. No code beyond the signatures and the seams; the sequencing
is in `plan.md`.

## Files touched

| file | change |
| --- | --- |
| `scripts/browser.mjs` | `Cdp.off`, `Cdp.listeners`, dispatch over a copy; `navigate` releases its watcher and timer; `go` checks before it sleeps; `open()` returns `off` and `listeners` |
| `scripts/check-overflow.mjs` | the moved-build message lifted into one local function; `moved()` asked every 100 probes; early abort exits 2 |
| `scripts/check-touch.mjs` | same guard change; `--width` defaults to `375,390,768`; `DESKTOP` becomes `SNUG`-relative; a stderr note when no width above `snug` is asked for; header comment brought in line |
| `docs/gaps/README.md` | three findings recorded, none fixed |
| `docs/active/work/T-015-03/**` | the six phase artifacts plus the evidence files named in `plan.md` |

Nothing else. `package.json` is T-015-02's and is not opened.

## `scripts/browser.mjs`

### `class Cdp` (`:151-189`)

Public shape today: `constructor`, `static connect`, `on`, `send`. After:

```
on(method, watcher)            unchanged
off(method, watcher)           NEW — removes one watcher; drops the key when the list empties;
                               silent when the watcher is not registered
listeners(method)              NEW — how many watchers are registered for a method, as a number
send(method, params, sessionId) unchanged
```

The message handler at `:157-168` changes in one respect: the event fan-out at `:166` iterates a
**copy** of the watcher array, so a watcher removing itself during dispatch cannot shift the array
under the loop. `waiting`/`watchers` stay plain `Map`s; nothing about request/response changes, and
in particular **`send` gains no timeout** — that is the hang, and the hang is out of scope.

`listeners()` exists for one reason and the comment says so: an acceptance criterion asks a long run
to *show* its listener count rather than assert it, which the object has to be able to answer.

### `navigate` (`:213-220`)

Internal to `open()`. Same signature, same resolution rule (load event, or 8 s fallback), same
`await send('Page.navigate')` ordering. What changes is ownership: the watcher function and the
timer handle are named in the enclosing scope, and a `finally` runs `off('Page.loadEventFired',
watcher)` and `clearTimeout(timer)` on every path, including a throw out of `Page.navigate`.

Invariant after this: **the `Page.loadEventFired` watcher count is 0 between navigations and 1
during one** — the number the demo run prints.

### `go` (`:222-231`)

Same signature, same return contract (`true` when the override held, `false` when five rungs failed
— both checkers treat `false` as a fault and skip the page). The body reorders to assert → read →
sleep-if-wrong, keeping `tries < 5`. The comment block at `:191-198` gains a sentence saying the
check now runs before the first sleep and why the ladder is still five deep; nothing in it is
removed.

### `open()`'s return (`:233`)

```
{ send, evaluate, navigate, go, on, off, listeners }
```

`off` and `listeners` are additive. `check-overflow.mjs` and `check-touch.mjs` use `go`, `evaluate`
and `send`; neither needs to change to keep working.

## `scripts/check-overflow.mjs`

Three edits, all in the sweep block (`:108-188`).

1. **One place for the sentence.** The moved-build message at `:182-188` becomes a local
   `notEvidence()` declared next to `const build = watchBuild(root)`, holding the identical string.
   The end-of-run branch calls it. Nothing about the wording, the leading newline, or the exit code
   moves.
2. **A labelled sweep.** The `for (const width …)` loop at `:121` is labelled so the inner route loop
   can leave both. A `poisoned` flag records why.
3. **The periodic check** rides the existing progress line at `:157`:

   ```
   if (checked % 100 === 0) {
     console.error(`  …${checked} pages`);
     if (build.moved()) { poisoned = true; break sweep; }
   }
   ```

After the `try/catch`, the existing teardown (`chrome.child.kill()`, `server.close()`) runs
unchanged, then:

```
if (poisoned || build.moved()) { notEvidence(); process.exit(2); }
```

which is the same branch that exists today, reached one way earlier. The `--shots` manifest write at
`:161-164` is skipped on a poisoned run — a manifest of screenshots taken off a shifting build is
the same lie the guard exists to refuse.

## `scripts/check-touch.mjs`

### The width block (`:64-79`)

```
widths   = String(flag('width', '375,390,768')).split(',').map(Number)   // was '375,390'
SNUG     = 704                                                            // 44rem, named
DESKTOP  — removed as a loop input; 768 now lives in the default string
```

`SNUG` replaces the bare `704` at `:229` and the `width === DESKTOP` test at `:257`, which becomes
`!narrow`. The sweep iterates `widths` rather than `[...widths, DESKTOP]`, and the summary line at
`:315` joins `widths`. Under `verify:mobile` — which passes no `--width` — every one of those
produces the same output as today.

A note on stderr, once, before the sweep, when `widths.every(w => w <= SNUG)`: claim 4 is not being
checked in this run. It cannot fire under the default.

### The header (`:1-59`) and claim 4 (`:29-33`)

The usage block says `# every page, at 375px and 390px`; it becomes the three widths the script
actually runs. The sentence *"Claim 4 needs a width on each side of the breakpoint, so it also runs
once at 768px"* becomes a statement that the third width is in the default, what it costs, and what
it buys — the decision from `design.md` §4 recorded where the next reader meets it.

### The guard

Identical treatment to `check-overflow.mjs`: `notEvidence()` beside `watchBuild`, a labelled sweep,
the check on the existing `checked % 100 === 0` line at `:254`, and `if (poisoned || build.moved())`
after teardown. The one ordering detail: in this file the progress line already sits *above* the
desktop `continue` (a deliberate fix recorded in the comment at `:249-253`), so the guard check
inherits that position and fires on desktop pages too.

## `docs/gaps/README.md`

One new subsection at the end of **"What the checking costs, and what this season is not going to do
about it"** (`:483-511`), after the `Cdp.send` paragraph, holding three findings and fixing none:

- `/list/` is swept empty by `check-overflow` — the seed exists only in `check-touch`.
- `CHROME_BIN` must be a literal path, and the `mkdtemp` profile is never removed.
- `--hide-scrollbars` means the 768 pass measures a viewport no desktop user has.

Each carries its file and line, its source ticket, and the reason it was not fixed here. The
existing table and the `Cdp.send` paragraph are not edited.

## Ordering that matters

1. The baseline sweeps run **before** any source edit, against a frozen copy of `dist/`, or the
   before/after comparison is not on one build.
2. `browser.mjs` lands before the checkers: both changes in the checkers are independent of it, but
   the timing evidence is meaningless until `go` is reordered.
3. The retry fixture and the listener-count demo are written against the shipped code after it
   changes, and re-run against the pre-change copy for contrast.
4. `docs/gaps/README.md` is last and touches nothing else.

## What no file gains

- No timeout on `Cdp.send`. Out of scope; recorded already by T-015-01.
- No sampling, no skipping, no caching of page results.
- No new dependency, no new npm script, no change to exit codes: 0 clean, 1 faults, 2 could not
  look.
