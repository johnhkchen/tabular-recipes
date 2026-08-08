# T-015-02 — Structure

One file changes in the repository, plus this ticket's work directory. No file is created or
deleted anywhere else.

---

## Files

| file | change | why |
| --- | --- | --- |
| `package.json` | **modified** — `scripts` block only | the only place a command can be named |
| `docs/knowledge/what-the-checks-cost.md` | **modified** — one new section appended | the ticket's §3 asks for the blind spots in a work artifact; this page is the one a planner already reads, and it is on the allowed list |
| `docs/active/work/T-015-02/**` | **created** by Lisa from this attempt's artifacts | RDSPI record |

| file | **not** touched | held by |
| --- | --- | --- |
| `scripts/browser.mjs`, `scripts/check-overflow.mjs`, `scripts/check-touch.mjs` | T-015-03 — running against them right now | |
| `scripts/parse-recipes.mjs`, `vitest.config.ts` | T-015-06 | |
| `.github/workflows/**`, `wrangler.jsonc` | T-015-04 | |
| `CLAUDE.md`, `docs/active/tickets/**` | T-015-05 — the 72 lines naming `npm run verify` | |
| `.gitignore`, `justfile`, `astro.config.mjs` | nobody; out of this ticket's declared scope | |

`justfile` is deliberately left alone. It mirrors `dev`, `verify`, `recipes` and `check`; adding the
new gates there is a second surface to keep in step, and the ticket names package.json only.

---

## The `scripts` block, after

Existing entries keep their order and their text. Four new script entries and five `//` comment
keys are appended, so a `git diff` of the block is purely additive — which is how the "unchanged in
behaviour" criterion gets shown.

```
recipes            unchanged
check              unchanged
dev                unchanged
build              unchanged
preview            unchanged
test               unchanged
verify             unchanged   ← ends in `astro build` + check-menus, shared dist/
verify:mobile      unchanged   ← npm run build + both sweeps, shared dist/
──────────────────────────────  everything below is new
//build:isolated            comment
build:isolated              npm run recipes && astro build --outDir $ISO
//verify:quick              comment: what it is for, how to scope it, measured wall clock
//verify:quick — what it does not check
                            comment: the three blind spots
verify:quick                changed-recipe check && build:isolated && vitest run
//verify:mobile:isolated    comment: why this exists and why verify:mobile stays shared
verify:mobile:isolated      build:isolated && check-overflow --root $ISO && check-touch --root $ISO
```

where `$ISO` is written out literally each time as:

```
node_modules/.cache/tabular-recipes/dist-${LISA_TICKET_ID:-local}
```

It appears three times — once as `--outDir`, twice as `--root`. package.json has no variables and
`npm_package_config_*` is not dependable on npm 7+, so three literals it is (Design §6).

---

## The three new command bodies, exactly

**`build:isolated`**

```
npm run recipes && astro build --outDir node_modules/.cache/tabular-recipes/dist-${LISA_TICKET_ID:-local}
```

Astro creates the directory tree itself. `node_modules/` is `.gitignore:1`, so nothing appears in
any peer's `git status`; `npm ci` removes it, which is the right lifetime for scratch output.

**`verify:quick`**

```
f=$(git diff --name-only --diff-filter=d HEAD -- 'recipes/*.cook'; git ls-files --others --exclude-standard -- 'recipes/*.cook') && { [ -z "$f" ] || node scripts/check-recipes.mjs $f; } && npm run build:isolated && vitest run
```

Read left to right:

1. `f=$(…)` — two git commands, one list. `--diff-filter=d` excludes deletions. The pathspec
   `recipes/*.cook` matches nested paths, because git's `*` crosses `/` — **verified**: against the
   most recent commit that touched recipes it selects the same 69 files as no pathspec at all.
   Filenames are kebab-case with no spaces, so unquoted expansion is safe under `sh`.
2. `{ [ -z "$f" ] || node scripts/check-recipes.mjs $f; }` — a brace group so the skip is explicit
   rather than resting on `&&`/`||` precedence. Empty list ⇒ exit 0 without running anything.
3. `npm run build:isolated` — parse and build, into the private directory.
4. `vitest run` — **last, and it must stay last.** npm appends `--` arguments to the very end of the
   whole string, so `npm run verify:quick -- src/lib/layout` becomes `… && vitest run src/lib/layout`.
   Any stage added after this silently steals the arguments.

**`verify:mobile:isolated`**

```
npm run build:isolated && node scripts/check-overflow.mjs --width 375,390,768 --root node_modules/.cache/tabular-recipes/dist-${LISA_TICKET_ID:-local} && node scripts/check-touch.mjs --root node_modules/.cache/tabular-recipes/dist-${LISA_TICKET_ID:-local}
```

Stage for stage the same as `verify:mobile`, same widths, same order. `--root` is handed straight to
`watchBuild` by both scripts (`check-overflow.mjs:108`, `check-touch.mjs:207`), so the build-moved
guard watches the private directory and a peer rebuilding `dist/` cannot abort the run.

---

## The comment keys

JSON has no comments; npm reads `//`-prefixed keys as scripts it will never run, and **bare
`npm run` prints them with their text** — verified. So the blind spots land in the output of the one
command an agent uses to find out what gates exist. Keys must be distinct, because `JSON.parse`
keeps only the last of a repeated key.

| key | carries |
| --- | --- |
| `//build:isolated` | what the directory is, that it is gitignored, and why `dist/` is not safe |
| `//verify:quick` | what question it answers, the measured wall clock across three runs, how to scope the suites off the ticket's own "You own" line, and what it costs unscoped |
| `//verify:quick — what it does not check` | cross-recipe invariants · `check-menus` · anything only a rendered page shows |
| `//verify:mobile:isolated` | that it is `verify:mobile` against your own build, and that `verify:mobile` stays the pre-merge sweep of the real `dist/` |

The measured figures go in only after they are measured. No number is written into the file before
its command has been run.

---

## `docs/knowledge/what-the-checks-cost.md`

One section appended after §10, titled so it reads as part of that page rather than as a ticket
note. It carries:

- the three named gates and the one-line question each answers;
- `verify:quick`'s three measured runs and the stage breakdown;
- the three blind spots in full, with the source lines that cause each;
- the shared writes that remain (`src/generated/recipes.json`, `.astro/`, `node_modules/.vite`).

Nothing already on that page is edited. Its §1–§10 are T-015-01's measurements and this ticket has
no standing to revise them.

---

## Ordering of the changes

1. `package.json` — the three commands, with the comment keys carrying everything except the
   numbers.
2. Measure; then fill the numbers into `//verify:quick` and into the knowledge page.
3. The demonstrations, in this order, because two of them are thirteen minutes long and one needs a
   quiet `dist/`:
   1. `verify:quick` × 3 on a quiet tree, exit code from the command.
   2. `verify:quick` against a deliberately broken recipe, then a deliberately broken test — both
      restored immediately afterwards, both exit codes recorded.
   3. `npm run verify` (≈7s).
   4. `verify:mobile:isolated`, with `npm run build` deliberately rewriting the shared `dist/`
      while it runs.
   5. `npm run verify:mobile` on a quiet tree.
4. `git diff package.json` to show `verify` and `verify:mobile` unchanged, and
   `git status --porcelain scripts/ docs/active/tickets/` to show neither was touched.

## Commit units

Two, both through `lisa commit-ticket` with exact `--include` paths:

1. `package.json` — the commands, once the numbers in the comments are real.
2. `docs/knowledge/what-the-checks-cost.md` — the appended section.

The work artifacts under `.lisa/attempts/…` are published by Lisa; they are not committed by hand.
