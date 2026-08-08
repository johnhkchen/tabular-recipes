# T-014-03 — Progress

**Status: work complete, disposition blocked.**

> ## The site is already updated, and no one merged anything.
>
> Pushing the branch published it. Cloudflare deployed to production at
> **2026-08-08T01:44:01Z** (18:44 PDT, 7 Aug) from branch head `5e85ebf`. `origin/main` has not
> moved. `recipes.b28.dev` is now serving this season's work.
>
> The ticket is built on the premise that only a merge can publish. **That premise is false for
> this repo's Cloudflare configuration.** Evidence in §6 below. This is why the disposition is a
> block: a person has to decide whether the live site stands.

---

## Step 0 — `git status --porcelain`, accounted for path by path

Run on `main` @ `69c7527` before touching anything. Eleven paths, four kinds. Every one has a
decision and a reason.

| Path | Decision | Reason |
| --- | --- | --- |
| `docs/active/stories/S-007-a-counter-you-can-shop-for.md` | **Commit** | The argument behind T-007-01…06. Lisa commits a ticket's own files, never story files, so it has sat untracked all session. |
| `docs/active/stories/S-008-two-things-to-wash.md` | **Commit** | Same. |
| `docs/active/stories/S-009-a-label-that-sits-with-its-step.md` | **Commit** | Same. |
| `docs/active/stories/S-010-after-a-long-day.md` | **Commit** | Same. |
| `docs/active/stories/S-011-what-doubling-costs.md` | **Commit** | Same. |
| `docs/active/stories/S-012-who-is-actually-cooking.md` | **Commit** | Same. |
| `docs/active/stories/S-013-cooking-for-a-moment.md` | **Commit** | Same. |
| `docs/active/stories/S-014-put-it-online.md` | **Commit** | Same — including the story this ticket belongs to. |
| `docs/.obsidian/` (4 files) | **Gitignore, do not commit** | Obsidian vault config: `workspace.json`, `app.json`, `core-plugins.json`, `appearance.json`. One machine's editor — pane layout, theme, which plugins are on. `workspace.json` churns on every pane move. |
| `docs/active/tickets/T-014-03-ship-it.md` | **Leave to Lisa** | This ticket's own file. Lisa's completion commit takes it. Committing it by hand collides with that transaction. |
| `docs/active/work/T-014-03/` | **Leave to Lisa** | Appeared partway through this ticket: Lisa publishes admitted phase artifacts from the attempt directory to the shared path. Lisa's completion commit takes it, same as every other ticket's work directory. |

**No unexplained path.** The ticket's warning — *"An unexplained file at publish time is the thing
to be suspicious of"* — had nothing to catch.

### The work directories were already committed

The ticket asks for all work directories to be committed, `docs/active/work/T-010-03/progress.md`
in particular, because it carries the evidence for an override applied to clear a gate.

```
$ git ls-files docs/active/work/T-010-03/
docs/active/work/T-010-03/design.md
docs/active/work/T-010-03/plan.md
docs/active/work/T-010-03/progress.md      ← tracked
docs/active/work/T-010-03/research.md
docs/active/work/T-010-03/review-disposition.json
docs/active/work/T-010-03/review.md
docs/active/work/T-010-03/structure.md

$ git ls-files docs/active/work/ | wc -l
563
```

563 files across 79 ticket directories, already in history. That evidence does not live only on
this machine, and it did not need a new commit. The only work directory not yet tracked is this
ticket's own, which Lisa commits on completion.

---

## Step 1 — Branch cut before any commit

```
$ git checkout -b ship-the-season
Switched to a new branch 'ship-the-season'
$ git rev-parse --short HEAD    → 69c7527
$ git rev-parse --short main    → 69c7527
```

Branch first, deliberately, so that a stray `git push` on `main` could not publish. In the event
that precaution did not help, because pushing the *branch* published instead — §6.

---

## Step 2 — The eight stories, committed

```
$ lisa commit-ticket --ticket-id T-014-03 \
    --message "Commit the eight stories this season was argued from" \
    --include docs/active/stories/S-007-a-counter-you-can-shop-for.md \
    ... (eight exact paths)
310419ff412c58673330fef81abe5483fc0073d8
exit=0

$ git show --stat --oneline HEAD
310419f Commit the eight stories this season was argued from
 8 files changed, 840 insertions(+)
```

Eight files, all under `docs/active/stories/`, all additions, no content changed.

---

## Step 3 — `docs/.obsidian/` ignored, with the reason in the file

Appended to `.gitignore`, matching the file's existing habit of giving every entry a one-line
reason:

```
# Obsidian's own vault settings for reading docs/ — pane layout, theme, which plugins are on.
# One machine's editor, not the project's.
docs/.obsidian/
```

```
$ lisa commit-ticket --ticket-id T-014-03 \
    --message "Keep one machine's Obsidian settings out of the repo" --include .gitignore
5e85ebf881a0bb9192a6fb50705bc2263e51960f
exit=0

$ git check-ignore -v docs/.obsidian/workspace.json
.gitignore:15:docs/.obsidian/	docs/.obsidian/workspace.json

$ git ls-files docs/.obsidian/ | wc -l
0
```

Ignored, not committed. Nothing from the vault entered history.

---

## Step 4/5 — Both gates, and the concurrency guard doing its job

### Attempt 1 in the main working tree — `verify` green, `verify:mobile` aborted

```
$ npm run verify > .../verify.log 2>&1; echo "exit=$?"
exit=0

$ npm run verify:mobile > .../verify-mobile.log 2>&1; echo "exit=$?"
exit=2
```

Tail of the aborted run:

```
17:58:47 [build] 710 page(s) built in 1.32s
  …1900 pages
SCROLLS  768px  /refried-beans/  (768px of content in a 768px window)
           <code> reaches 1503px
  …2000 pages
SCROLLS  768px  /texas-sheet-cake/  (768px of content in a 768px window)
SCROLLS  768px  /thai-green-curry-paste/  (768px of content in a 768px window)
  …2100 pages

dist/ changed while this was reading it — a build running alongside, most likely.
Nothing above is evidence either way. Re-run against a build standing still.
```

Recorded rather than discarded, including the three `SCROLLS` lines — which are **not** findings.
The guard says nothing above it is evidence either way, so they are not reported as overflow
defects. They do not appear in the clean run, which is what one would expect of an artefact of a
`dist/` changing underneath the reader.

**The concurrent build, identified rather than assumed.** Another Claude session on this machine
was running the same scripts against the same working tree, in rounds:

```
91955 /bin/zsh .../961325af-.../scratchpad/run.sh r1-07-overflow node scripts/check-overflow.mjs …
20977 node scripts/check-touch.mjs                       (round 1, 4m43s in)
29163 node scripts/check-overflow.mjs --width 375,390,768 (round 2)
```

`dist/index.html` was rewritten at 18:05 and again at 18:21 — after this ticket's build at 17:58.
The guard was right.

### Waiting, then a deviation from the plan

Waited 18 minutes in two blocks. The peer session was on round 2 of what its scratchpad
(`r1.json` … `r9.json`) shows to be a nine-round experiment, so waiting it out looked like hours.

**Deviation, and the reason:** rather than wait indefinitely or trample the peer's run by
rebuilding `dist/` underneath it, both gates were re-run in a dedicated git worktree checked out
at the same commit, with its own `dist/`:

```
$ git worktree add --detach <scratchpad>/verify-tree ship-the-season
Preparing worktree (detached HEAD 5e85ebf)
$ git -C <worktree> rev-parse HEAD   → 5e85ebf88…   (identical to the branch head)
$ git -C <worktree> status --porcelain → clean
```

This satisfies the ticket's requirement more strictly than the main tree could: a tree nothing
else can touch is quieter than one two sessions share. The source is the same commit, so the build
is the same build. The worktree was removed afterwards (`git worktree remove --force`, then
`git worktree prune`; `git worktree list` no longer shows it).

### Attempt 2, in the quiet worktree — both green

```
$ cd <worktree> && npm run verify > .../verify.log 2>&1; echo "exit=$?"
exit=0

$ cd <worktree> && npm run verify:mobile > .../verify-mobile.log 2>&1; echo "exit=$?"
exit=0
```

**Exit codes from the commands, not from a pipeline.** Output redirected to files; `$?` read on
the next statement. No `tee`, no `tail`, nothing at the end of a chain that could contribute a
zero of its own. (`verify:mobile` ran past the 10-minute foreground limit and finished in the
background; its `echo "exit=$?"` is the same statement and printed `exit=0`.)

#### `npm run verify` — exit 0

```
> npm run check && npm run recipes && vitest run && astro build && node scripts/check-menus.mjs

  ok   recipes/bars-and-brownies/baklava.cook  7 rows x 6 cols
  …685 recipes, each parsed and drawn      (grep -c '^  ok   recipes/' → 685)

 Test Files  21 passed (21)
      Tests  1229 passed (1229)
   Duration  3.82s (transform 7.77s, import 19.18s, tests 10.65s)

18:29:17 [build] Complete!

  ok   Bakery                    8 sections, 107 listed, 107 printed, count 107
  ok   Panadería                 5 sections,  30 listed,  30 printed, count 30
  ok   Taquería                  6 sections,  34 listed,  34 printed, count 34
  ok   Dim Sum Counter           7 sections,  30 listed,  30 printed, count 30
  ok   Takeout Counter          11 sections,  20 listed,  20 printed, count 20
  ok   Phở & Bánh Mì             6 sections,  18 listed,  18 printed, count 18
  ok   Ramen Shop                7 sections,  27 listed,  27 printed, count 27
  ok   Curry House               9 sections,  47 listed,  47 printed, count 47
  ok   Thai Kitchen              7 sections,  21 listed,  21 printed, count 21
  ok   Shawarma Counter         10 sections,  44 listed,  44 printed, count 44
  ok   Pizzeria                  9 sections,  32 listed,  32 printed, count 32
  ok   Deli                     11 sections,  62 listed,  62 printed, count 62
  ok   Diner                     9 sections,  77 listed,  77 printed, count 77
  ok   Smokehouse                6 sections,  21 listed,  21 printed, count 21
  ok   Meat and Three            7 sections,  53 listed,  53 printed, count 53
  ok   The Bowl Shop             6 sections, 103 listed, 103 printed, count 103
  ok   Instant Pot               5 sections,  25 listed,  25 printed, count 25
  ok   One Pot                   5 sections,  73 listed,  73 printed, count 73
  ok   Japanese Home Cooking     6 sections,  38 listed,  38 printed, count 38
  ok   The Slow Cooker           3 sections,  20 listed,  20 printed, count 20
  ok   Cha Chaan Teng            5 sections,  27 listed,  27 printed, count 27
  ok   The Air Fryer & the Pot   4 sections,  21 listed,  21 printed, count 21

22 counter(s): 930 slug(s) listed, 930 printed.
every listed slug prints under the heading it was listed under.
```

Full log: `verify.log`, 1,474 lines.

#### `npm run verify:mobile` — exit 0

```
  …100 pages
  …
  …2100 pages

2130 page views at 375px, 390px, 768px — everything a thumb has to hit is 44px,
the table says when it continues, and the pinned column stays below 44rem.
```

No `SCROLLS` line anywhere in the clean run (`grep -cE 'SCROLLS|FAIL' → 0`), and no occurrence of
the guard's abort message (`grep -c 'changed while this was reading' → 0`). Full log:
`verify-mobile.log`, 791 lines.

---

## Step 6 — Branch pushed

```
$ git push -u origin ship-the-season
 * [new branch]      ship-the-season -> ship-the-season

$ git rev-parse --short origin/ship-the-season   → 5e85ebf
$ git rev-parse --short HEAD                     → 5e85ebf
$ git rev-parse --short origin/main              → 096b1d4   (unchanged)
$ git rev-parse --short main                     → 69c7527   (local main, never pushed)
```

`main` was never pushed, and `origin/main` is still where it was at the start of the session.

---

## Step 7 — Pull request opened

**https://github.com/johnhkchen/tabular-recipes/pull/1** — "Put seven stories of work online"

```
{"number":1,"state":"OPEN","isDraft":false,"base":"main","head":"ship-the-season",
 "additions":65834,"deletions":3703,"changedFiles":1002,"commits":100}
```

Not a draft, no auto-merge. Body written to `pr-body.md` and passed with `--body-file`; it carries
the counters added and removed, the properties added, the recipe count before and after, a
one-line reason for each, and the post-merge URL checklist.

**Its "what merging does" section is now wrong** and is corrected in §6 — the PR body was written
before the deploy was discovered. See "Open concerns" in `review.md`.

---

## Step 8 — Both checks green

```
$ gh pr checks 1
Workers Builds: tabular-recipes   pass   0     https://dash.cloudflare.com/…/builds/8c24b4ab-…
verify                            pass   42s   https://github.com/…/actions/runs/31233318282/…
```

`verify` is `.github/workflows/ci.yml` — `npm ci` then `npm run verify` on Node 24, 42 seconds,
success. That is the check the ticket asked to have run and pass, and it passed.

The second line is the one that matters, and not for the reason it looks like. See below.

---

## §6 — The finding: the push published the site

### What is live right now

```
$ curl -s https://recipes.b28.dev/ | grep -oE '[0-9]+ recipes' | head -1
685 recipes

status  url
200     https://recipes.b28.dev/
200     https://recipes.b28.dev/list/
404     https://recipes.b28.dev/menu/soup-pot/          ← retired shelf, gone
200     https://recipes.b28.dev/menu/cha-chaan-teng/
200     https://recipes.b28.dev/menu/air-fryer-and-pot/
200     https://recipes.b28.dev/hong-kong-milk-tea/
200     https://recipes.b28.dev/air-fryer-chicken-wings/
404     https://recipes.b28.dev/overlord-flower-soup/   ← deleted recipe, gone
```

The live front page lists exactly the 22 current counters, no `soup-pot` among them. `685 recipes`
matches the local build exactly. **This is this season's work, in public.**

### When it went live, and what put it there

| Time (UTC) | Event | Source |
| --- | --- | --- |
| 2026-08-06T20:53:39Z | Worker version + deployment | Workers Build of `096b1d4` — the `origin/main` tip. `gh api …/commits/096b1d4/check-runs` shows `Workers Builds: tabular-recipes` completing at 20:53:46Z. **This was the old site: 658 recipes.** |
| 2026-08-08T01:42:5xZ | `git push -u origin ship-the-season` | this ticket |
| 2026-08-08T01:43:19Z | PR #1 opened | this ticket |
| 2026-08-08T01:43:22Z | GitHub Actions `verify` starts | `event: pull_request` |
| **2026-08-08T01:44:01Z** | **Worker version `8cba7901-…` created and deployed** | **`wrangler deployments list` / `versions list`** |
| 2026-08-08T01:44:07Z | `Workers Builds: tabular-recipes` check posted on `5e85ebf` | `gh api …/commits/5e85ebf/check-runs` |

`wrangler deployments list` shows exactly one deployment between 2026-08-06T20:53 and now, and it
is the 01:44:01Z one. Between those two timestamps, `origin/main` did not move — it is still
`096b1d4`. The only thing that reached GitHub in that window is this branch.

**So: a Cloudflare Workers Build ran against a non-`main` branch head and deployed it to
production at the custom domain.** The build id is `8c24b4ab-…` and the check is attached to
`5e85ebf`, which exists on no branch but `ship-the-season`.

### Why this matters

The ticket states the model plainly, and `.github/workflows/ci.yml` states it too:

> `wrangler.jsonc` serves `./dist` at the custom domain `recipes.b28.dev`. Cloudflare runs
> `npm run verify` itself and deploys **on a push to `main`**. […] **Merging the pull request is
> what publishes.**

That is not what this Cloudflare project does. It deploys on a push to a branch that is not
`main`, which means:

- **There is no gate.** The pull request, the GitHub check, and the operator's merge decision all
  happen *after* the site has already changed. `ci.yml`'s stated purpose — *"to fail a pull
  request before merge rather than after"* — cannot hold when the publish precedes the check.
- **Every branch is a deploy.** Any agent or person pushing any branch for review publishes the
  site. Nothing in the repo says so.
- **The ticket's own instruction caused it.** Section 3 said to work on a branch and push, in
  order to *avoid* publishing. Following it published.

### What was not done about it

**Nothing was rolled back and nothing was merged.** Rolling back a live public site and merging a
pull request are both the operator's calls, and this ticket has no standing to make either. The
deployed content is the verified content — both gates green, both PR checks green, and every URL
above fetched and checked — so the live site is not broken. It is simply live earlier than anyone
decided.

### What could not be established

**The site was not fetched before the push.** The pre-push state is inferred from the
2026-08-06T20:53 deployment being a build of `096b1d4` (658 recipes), not from a direct
measurement. The inference is strong — no other deployment exists in the window, and
`origin/main` never moved — but it is an inference, and it is stated as one rather than as an
observation.

---

## Step 9 — After the merge, check the site rather than assuming

These are the URLs the ticket asked for. **They have already been fetched, and all eight already
return the expected result**, because the site is already live. They remain the right list to
re-check after the operator merges, since a merge will trigger another Cloudflare build:

| URL | Expected | Checked 2026-08-08T01:5xZ |
| --- | --- | --- |
| `https://recipes.b28.dev/` | 200, "685 recipes", 22 counters in the grid | ✅ 200, 685, 22 |
| `https://recipes.b28.dev/menu/cha-chaan-teng/` | 200, renders — could only exist after this season | ✅ 200 |
| `https://recipes.b28.dev/menu/air-fryer-and-pot/` | 200, renders — 21 dishes | ✅ 200, 21 items |
| `https://recipes.b28.dev/hong-kong-milk-tea/` | 200, renders — recipe added by S-007 | ✅ 200 |
| `https://recipes.b28.dev/air-fryer-chicken-wings/` | 200, renders — recipe added by S-007 | ✅ 200 |
| `https://recipes.b28.dev/menu/soup-pot/` | **404** — retired by T-007-02 | ✅ 404 ("Not on the shelf") |
| `https://recipes.b28.dev/overlord-flower-soup/` | **404** — recipe deleted with the shelf | ✅ 404 |
| `https://recipes.b28.dev/list/` | 200, count matches the local build | ✅ 200 |

**A green Cloudflare build is not proof the site changed** — so these were fetched, not assumed.
The front page counter grid was read link by link and contains the current 22, not the old set.

---

## Final state

```
$ git status --porcelain
?? docs/active/tickets/T-014-03-ship-it.md
?? docs/active/work/T-014-03/

$ git worktree list
/Users/johnchen/swe/repos/tabular-recipes   5e85ebf [ship-the-season]
(two other worktrees belong to other sessions; the verify worktree was removed)
```

Both remaining paths are Lisa's to commit. No ticket-owned file is staged, modified, or untracked.
No `.cook`, `src/`, `scripts/` or `docs/gaps/**` file was touched — the only tracked file this
ticket wrote is `.gitignore`.
