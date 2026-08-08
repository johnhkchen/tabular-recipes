# T-014-03 — Research

What exists, where, and how publishing actually works here. No proposals.

## 1. How this site gets published

`wrangler.jsonc` declares an assets-only Worker: `"assets": {"directory": "./dist"}`, no `main`,
no adapter, no server. It claims one route, `recipes.b28.dev`, as a custom domain, with
`html_handling: "force-trailing-slash"` and `not_found_handling: "404-page"` (served by
`src/pages/404.astro` with a real 404 status).

`.github/workflows/ci.yml` runs on `pull_request` and `workflow_dispatch` **only**. Its header
comment says why in as many words:

> Deliberately not run on push to main: Cloudflare already runs verify there, and its run is the
> one that can actually stop a bad recipe from shipping.

So the sequence is: push to `main` → Cloudflare runs `npm run verify` → deploys `dist` to
`recipes.b28.dev`. There is no staging environment, no approval gate, and no second chance
between a merge and a public site. The GitHub check is a *pre-merge* opinion; the Cloudflare run
is the one with the power to refuse.

The CI job itself is four steps: `actions/checkout@v7`, `actions/setup-node@v7` with
`node-version-file: .node-version` (Node 24 — the build scripts import `src/lib/*.ts` directly and
need a Node that strips types without a flag), `npm ci`, `npm run verify`. It does **not** run
`verify:mobile`.

## 2. The two gates

From `package.json`:

- `verify` = `check` → `recipes` → `vitest run` → `astro build` → `scripts/check-menus.mjs`
- `verify:mobile` = `build` → `check-overflow.mjs --width 375,390,768` → `check-touch.mjs`

Both end in a build, so both write `dist/`. `check-overflow.mjs` carries a concurrency guard that
aborts with *"dist/ changed while this was reading it"* when another build is touching `dist`
underneath it. The ticket records what that guard cost once already: T-010-03 spent an afternoon
on a run reported green because the exit code came from `tail` at the end of a pipeline rather
than from the command. The two facts compose — an aborted sweep plus a pipeline exit code reads
exactly like a pass.

`git worktree list` shows two other worktrees alive on this machine, both under other sessions'
scratchpads:

```
/private/tmp/.../3a192028-.../scratchpad/pre-story   1ae1165 (detached HEAD)
/private/tmp/.../49260a49-.../scratchpad/baseline    fd09055 (detached HEAD)
```

They have their own `dist/` and cannot touch this one, but they are the shape of thing that
produces a concurrent build, so "quiet tree" needs checking rather than assuming.

## 3. What is uncommitted, path by path

`git status --porcelain` at the start of this ticket, complete:

```
?? docs/.obsidian/
?? docs/active/stories/S-007-a-counter-you-can-shop-for.md
?? docs/active/stories/S-008-two-things-to-wash.md
?? docs/active/stories/S-009-a-label-that-sits-with-its-step.md
?? docs/active/stories/S-010-after-a-long-day.md
?? docs/active/stories/S-011-what-doubling-costs.md
?? docs/active/stories/S-012-who-is-actually-cooking.md
?? docs/active/stories/S-013-cooking-for-a-moment.md
?? docs/active/stories/S-014-put-it-online.md
?? docs/active/tickets/T-014-03-ship-it.md
```

Ten paths, four kinds:

1. **Eight story files** (S-007 … S-014). Untracked for the whole session, exactly as the ticket
   predicted: Lisa commits a ticket's own files on completion and does not commit stories.
2. **`docs/.obsidian/`** — four files: `workspace.json`, `app.json`, `core-plugins.json`,
   `appearance.json`. Obsidian vault config for reading `docs/` in an editor. Machine-local.
3. **`docs/active/tickets/T-014-03-ship-it.md`** — this ticket's own file. Lisa commits it as part
   of the completion commit; it is not this ticket's to commit by hand.
4. **Nothing else.** There is no unexplained path.

**The work directories are already tracked.** The ticket asks for them to be committed and worried
in particular about `docs/active/work/T-010-03/progress.md`. `git ls-files docs/active/work/T-010-03/`
returns all seven artifacts including `progress.md`, and `docs/active/work/` holds 79 committed
ticket directories. The override evidence is already in history, not only on this machine. That
acceptance criterion is satisfied by prior commits rather than by anything this ticket does — a
thing to state, not to redo.

`.gitignore` today ignores `node_modules/`, `dist/`, `.astro/`, `src/generated/`,
`.claude/settings.local.json`, `.lisa/`, `.lisa-layout.kdl`, `.DS_Store`. It has no entry for
`docs/.obsidian/`. Note the existing comment style: each ignore carries a one-line reason.

## 4. What the branch is carrying

`main` is **166 commits ahead of `origin/main`**, 31 of them `Complete T-…`. The merge base is
`096b1d4 "Sync outstanding local work"`. Diff against `origin/main`: **993 files changed,
64,991 insertions, 3,703 deletions.**

### Recipes

685 `.cook` files now, **658** at `origin/main` — **+27**.
`dist/search.json` has 685 entries and `dist/index.html` prints "685 recipes", so the built count
agrees with the file count.

### Counters: 21 → 22

Comparing `counters` slugs in `src/data/counters.json` across the two revisions:

- **Added:** `cha-chaan-teng`, `air-fryer-and-pot`
- **Removed:** `soup-pot`

`dist/menu/` contains 22 directories, `cha-chaan-teng` and `air-fryer-and-pot` among them, and no
`soup-pot`. `docs/gaps/soup-pot.md` still exists as the record of why the shelf was retired —
routes come from `counters.json` via `src/pages/menu/[counter].astro`, not from `docs/gaps/`, so
the page is gone while the argument is kept.

### Recipe properties

Counting `>> key:` lines across `recipes/**/*.cook`, `origin/main` versus now:

| Property | origin/main | now | Story |
| --- | --: | --: | --- |
| `step` (inline label) | 0 | 2,892 | S-009 — replaces `>> step.N:` counting |
| `washing-up` | 0 | 177 | S-008 — what is actually in the sink |
| `keeps` | 0 | 138 | S-010 — what survives to tomorrow |
| `capacity` | 0 | 46 | S-011 — what doubling costs |
| `slack` | 397 | 416 | pre-existing |
| `pairs-with` | 426 | 434 | pre-existing |
| `kit` / `dish` | 45 / 45 | 58 / 58 | pre-existing |

Four properties are new this season. The `step` figure is the one that moves most files: S-009's
premise is that `>> step.4:` names a step by counting to it from somewhere the step is not, so an
inserted operation silently relabels everything below.

### Knowledge and code

`docs/knowledge/`: `cooks.md` (new, S-012), `occasions.md` (new, S-013), `scaling.md` (new,
S-011), `counters.md` and `voice.md` modified.

New library modules with tests alongside: `keeps.ts`, `meal.ts`, `scaling.ts`, `stations.ts`,
`step-labels.ts`, `step-refs.ts`, `washing-up.ts`, `counters.test.ts`, `_search.json.test.ts`.
Modified: `counters.ts`, `schedule.ts`, `time.ts`, `tree.ts`, `[slug].astro`, `index.astro`,
`list.astro`, `search.json.ts`, `site.css`. New scripts: `check-menus.mjs`,
`inline-step-labels.mjs`.

`check-menus.mjs` is itself a product of this season and is now wired into `verify`: the
`counters.json` header comment records that nine listed slugs printed nowhere for two stories
while page and count agreed with each other, and that this script reads the built pages back so it
cannot happen again.

## 5. Constraints this ticket is under

- **`origin` is `https://github.com/johnhkchen/tabular-recipes.git`.** `gh` is installed and
  authenticated as `johnhkchen` with `repo` and `workflow` scopes, so a branch push and a PR are
  both possible. `gh pr list` is empty — no open PR exists yet.
- **Local `main` is the only branch.** `git branch -a` shows `main`, `origin/main`,
  `origin/HEAD`. Pushing the current `main` would deploy immediately; the ticket forbids that
  path and asks for a branch plus a PR instead.
- **`lisa commit-ticket` takes `--ticket-id`, `--message`, and repeatable `--include`** and uses
  an isolated index, so it will not sweep up anything not named. It is the only commit path
  available to this ticket.
- **Lisa's completion commit lands on whatever branch is checked out.** If this ticket moves to a
  branch, Lisa's own commit for T-014-03 follows it there — which means the PR will gain one more
  commit after Review, and the ticket file will be in it.
- **This ticket does not edit content.** No `.cook`, no `src/`, no `scripts/`, no `docs/gaps/**`.
  The only file it may reasonably write outside its own work directory is `.gitignore`.
- **Merging is the operator's.** Sections 3 and 4 of the ticket split cleanly: everything up to
  "PR is open and green" is this ticket; everything from "after the merge" is a checklist this
  ticket writes down for someone else to run.

## 6. Open questions carried into Design

1. Where the branch should be cut from, given `main` is 166 commits ahead and the PR must contain
   all of it.
2. Whether the story files and the `.gitignore` edit are one commit or two.
3. How to capture an exit code that is genuinely the command's, given both gates print a lot and
   the output has to be pasted in.
4. What happens to Lisa's completion commit once the branch is pushed and the PR is open.
