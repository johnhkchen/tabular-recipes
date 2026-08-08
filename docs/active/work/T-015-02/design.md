# T-015-02 — Design

Three names, no new files. What was considered, what was chosen, and what was turned down.

---

## The shape of the decision

The ticket asks for two commands and forbids everything that would make them easy: no file under
`scripts/`, no `.gitignore` line, no config file, no edit to the 72 ticket lines that name
`npm run verify`. **Only `package.json`'s `scripts` block, `docs/knowledge/what-the-checks-cost.md`
and this ticket's work directory may change.** So every decision below is really the same question:
what fits inside a JSON string that `sh` will run, and still reads like something a person wrote on
purpose.

Four mechanics were tested rather than assumed before anything was decided (Research §6, and two
more below). They constrain the design more than any preference does.

---

## Decision 1 — What the cheap gate is called

**Chosen: `verify:quick`.**

| option | for | against |
| --- | --- | --- |
| **`verify:quick`** | sorts and reads beside `verify` and `verify:mobile`; "quick" is a word anyone says at a kitchen table | says nothing about scope |
| `verify:touched` | names the thing it answers — *did I break what I touched* | half the scoping is the agent's, not the command's, so the name over-promises |
| `verify:mine` | same idea, warmer | "mine" is ambiguous on a branch four agents share |
| `check:fast` | shortest | `check` already means `check-recipes.mjs`; overloading it is a trap |

S-015's diagnosis is that agents reach for the expensive gate **because it is the only gate with a
name**. The fix is a name that is obvious at the moment of reaching, and `verify:quick` is the one a
reader guesses without being told. `verify:touched` is more accurate and less guessable; accuracy
loses here because the whole ticket is an act of naming.

## Decision 2 — Where the isolated build goes

**Chosen: `node_modules/.cache/tabular-recipes/dist-${LISA_TICKET_ID:-local}`.**

| option | verdict |
| --- | --- |
| `dist-$LISA_TICKET_ID/` at the repo root | **rejected.** `.gitignore:2` is `dist/`, which matches a directory named exactly `dist`. A sibling would be untracked, would appear in every peer's `git status`, and the assignment forbids leaving ticket-owned files untracked. Fixing that needs a `.gitignore` line this ticket may not write. |
| a subdirectory of `dist/` | **rejected outright.** `browser.mjs:102` takes the newest mtime under the watched directory, so writing anywhere inside `dist/` would trip every peer's build-moved guard — the exact failure this ticket exists to stop. |
| `${TMPDIR:-/tmp}/tabular-recipes/…` | **rejected.** This is what all four hand-rollers did (Research §4) and it is why none of them could promote it to a command: the path is absolute, machine-specific, and has to be pasted into three flags. Astro also resolves `outDir` against the project root, so an outside-the-tree target is the one case worth not discovering by surprise. |
| `.astro/dist-…` | **rejected.** `.astro/` is gitignored, but it is Astro's own cache and Astro is entitled to clear it. |
| **`node_modules/.cache/tabular-recipes/dist-$TICKET`** | **chosen.** Already ignored by `.gitignore:1` with no edit; a short *relative* path, so `--outDir` and `--root` read plainly; `npm ci` wipes it, which is the correct lifetime for scratch output; and it can never be mistaken for the deployable artifact. |

`${LISA_TICKET_ID:-local}` gives a person running it by hand a working default instead of a
directory called `dist-`. Two agents on the same ticket would share a directory — they already share
a working tree, so that is not a new hazard.

## Decision 3 — How the ticket's suites reach vitest

**Chosen: npm's trailing arguments — `npm run verify:quick -- src/lib/layout src/styles/breakpoints`.**

S-015 §"There is no tree shaking here" and `what-the-checks-cost.md` §8 both close the automatic
door: `vitest --changed` and `vitest related` return **exit 0 on a broken tree**. So the scope has to
be *declared*, and the ticket says where from — the ticket's own **"You own `<paths>`"** line, which
every S-015 and S-016 ticket carries (Research §7). That line is prose for a human; the agent reads
it and passes the suites.

Two ways to hand them over:

- **Trailing `--` arguments.** Idiomatic, discoverable, no quoting. **Verified:** npm appends the
  arguments to the very end of the whole script string, so the receiving command must be last.
- An environment variable (`SUITES=… npm run verify:quick`). Frees the ordering, but nobody guesses
  it, and it is a second convention for one ticket's benefit.

Chosen the first, and accepted its one real cost: **`vitest run` has to be the last stage**, so a
failing test is paid for after the ~2s build rather than before it. Fail-fast loses about two
seconds; guessability wins.

Vitest treats positional arguments as substring filters, so `src/lib/layout` selects
`src/lib/layout.test.ts`. Measured under load ≈ 10: **one file 1.00s, two files 0.81s, all
twenty-one 4.21s.** With no arguments the gate runs all 1,229 tests — the safe default, and the one
that cannot go silently green.

> **A trap worth writing down.** `vitest run $spec` behaves differently in the two shells. `zsh`
> does not word-split unquoted expansions, so a variable holding two paths arrives as **one**
> filter, matching nothing: `No test files found, exiting with code 1`. Reproduced three times.
> npm runs scripts under **`sh`** (`$0` is `sh`, `script-shell` is unset), where the same expression
> splits correctly — verified. **The gate must be tested through `npm run`, never by pasting its
> body into an interactive zsh.** The failure is loud, exit 1, not a false green.

## Decision 4 — Which recipes get checked

**Chosen:** `git diff --name-only --diff-filter=d HEAD -- 'recipes/*.cook'` **plus**
`git ls-files --others --exclude-standard -- 'recipes/*.cook'`, and **skip the stage entirely when
the list is empty.**

- `--diff-filter=d` drops deletions, which is why the ticket names that exact flag: a deleted path
  handed to `check-recipes.mjs` is a read of a file that is gone.
- `HEAD` rather than a bare `git diff` catches staged as well as unstaged work, and stops at the
  last commit — which is the right meaning of *what I touched*, not *what four agents touched*.
- **Untracked files are added on purpose.** `git diff` cannot see a new `.cook` file, and adding
  recipes is the ordinary case in S-016. A brand-new recipe that no checker reads is precisely the
  false green S-015 forbids. This is an addition to the command the ticket names, not a substitution
  for it.
- **Empty means skip, not "check everything".** `check-recipes.mjs` with no arguments checks all
  685 in 0.58s — safe, but it would silently spend 12% of the budget on the common case of a ticket
  that touched no recipe at all, and it would make the stage's name a lie.

Filenames are kebab-case with no spaces (685 of them), so the unquoted expansion is safe under `sh`.

## Decision 5 — What the gate does, in what order

```
1. changed recipes → node scripts/check-recipes.mjs <paths>     skipped when nothing changed
2. node scripts/parse-recipes.mjs                               ~0.56s — the build and the tests both read its output
3. astro build --outDir <isolated>                              ~2.0s
4. vitest run [suites]                                          ~0.8–1.1s scoped, 4.2s unscoped
```

Stage 2 is not optional: `src/generated/recipes.json` is what both the build and
`collection.test.ts` read, and it is gitignored, so a stale copy is invisible to git. It is also
this gate's one remaining **shared write** — see Limitations.

Estimated total ≈ 4.0s scoped. Measured in Implement; if it does not close under five seconds the
ticket requires naming the stage that is over budget rather than shipping it quietly.

## Decision 6 — One definition of the isolated build, or three copies

**Chosen: a third named entry, `build:isolated`, that both new gates call.**

`npm run <script>` nested inside another script was measured at **0.12s** against a 0.02s bare-`sh`
baseline — about **0.10s of real overhead**, 2% of the budget. That is cheap enough that a single
definition beats three copies of the same `--outDir` path drifting apart.

It also fills the actual hole. Four agents hand-rolled *"build somewhere nobody else is writing"*
(Research §4) and **none of them could reuse the previous one's work, because it had no name.**
`build:isolated` is that name, and it is useful on its own — it is what an agent wants before
poking at a page by hand.

The directory string still appears three times, because `--root` needs it twice more and package.json
has no variables. `npm_package_config_*` was considered as a way to write it once and rejected: npm 7
removed most of the `npm_package_*` environment, and a gate that depends on a half-deprecated
variable is not a gate anyone should lean on.

## Decision 7 — How a JSON file carries a comment

**Chosen: sibling `"//…"` keys inside `scripts`.**

The ticket requires the measured figure and the blind spots to live "in the script's comment", and
**package.json is JSON, which has no comments.** Options were: `//` keys inside `scripts`; a
top-level `scriptsComments` object; or only the knowledge document.

`//` keys win on one tested property: **bare `npm run` prints them, in place, with their text.**
Verified — `"//a": "plain trailing-arg test"` is listed by `npm run` exactly like a script. So the
blind spots appear in the output of the one command an agent runs to discover what gates exist. A
`scriptsComments` object is tidier JSON and invisible at the moment of choosing.

Duplicate keys are not an option — `JSON.parse` keeps the last — so each comment gets a distinct
key: `"//verify:quick"`, `"//verify:quick — blind spots"`, and so on. Keys with spaces are accepted
and printed.

Considered and rejected: **a trailing `echo` of the blind spots inside the gate itself.** It would
need the body wrapped as `sh -c '… "$@" …' --` so that vitest is no longer the last word — verified
to work, including arguments containing spaces, but it buries a shell inside a JSON string inside
npm for output that `npm run` already prints. The quoting hazard is real and the criterion asks for
a comment.

## Decision 8 — `verify:mobile:isolated`, and what stays untouched

```
verify:mobile:isolated = build:isolated
                       + check-overflow --width 375,390,768 --root <isolated>
                       + check-touch                        --root <isolated>
```

Same three stages as `verify:mobile`, same widths, same order — only the directory differs. Both
sweeps already take `--root` (`check-overflow.mjs:41`, `check-touch.mjs:71`) and both hand it
straight to `watchBuild` (`:108`, `:207`), so the build-moved guard watches the private directory
and a peer rebuilding `dist/` cannot abort the run. No code changes; this is the promotion of what
`T-011-06/review.md:244-252` wrote out by hand.

**`verify` and `verify:mobile` are not touched, character for character.** `verify:mobile` is the
pre-merge sweep and it must read the **real deployable artifact**, not a scratch copy — an isolated
sweep proves a directory nobody deploys is fine. `verify` ends in `astro build` into `dist/` and
`check-menus.mjs`, which reads `dist/menu` and takes no arguments; making it isolated would break
the only check that catches a slug listed on a counter and printed on no page.

## What this gate cannot see

Written here, into the `//` comment keys, and into `docs/knowledge/what-the-checks-cost.md`:

1. **Cross-recipe invariants** — slug uniqueness, `pairs-with` resolution and mutualisation, dish and
   kit variants, counter inheritance. They live in `parse-recipes.mjs`, and the comment at
   `:106-113` says why: it is the only place that sees the whole collection, and a file-scoped check
   "cannot answer the question that matters". `verify:quick` runs `parse-recipes.mjs`, so it does
   catch these **when the tree parses at all** — but on a shared branch mid-story it often cannot:
   `T-001-07/progress.md:93` records an agent unable to finish `npm run recipes` because three peers
   were writing `recipes/`.
2. **`check-menus`** — 0.07s, and it cannot read an isolated build: `check-menus.mjs:25` hardcodes
   `dist/menu` and parses no argv. **A ticket that owns `src/data/counters.json` keeps running it**,
   against the shared `dist/`, which means waiting for a quiet tree.
3. **Anything only a rendered page shows** — sideways scroll, tap-target size, the sticky column.
   That is `verify:mobile:isolated`, 4,263 page loads, and about one attempt in three finishes.

## Limitations accepted

- **`src/generated/recipes.json` is still a shared write.** Two gates running at once rewrite it.
  It is what `verify` already does, `parse-recipes.mjs` belongs to T-015-06, and no isolation is
  reachable from the `scripts` block alone.
- `.astro/` and `node_modules/.vite` stay shared for the same reason.
- The suite list is only as good as the ticket's ownership line. That is the trade S-015 chose
  knowingly: a declaration that can be wrong beats a module graph that is silently wrong.
