# T-014-03 — Plan

Nine steps. Each is independently checkable, and steps 6–8 are gated absolutely on 4–5 being
green.

---

## Step 0 — Account for `git status --porcelain`, path by path

**Do:** re-run `git status --porcelain` and write the accounting into `progress.md` before
touching anything. The accounting is a table: path, decision, reason. Ten paths, no exceptions.

**Also record:** `git ls-files docs/active/work/T-010-03/` output, showing `progress.md` is
already tracked. The acceptance criterion asking for it to be committed is satisfied by history;
the evidence for that claim has to be in the artifact, not asserted.

**Verify:** the table in `progress.md` has one row per line of `git status --porcelain` output,
and no row without a reason.

**Stop condition:** an unexplained path. The ticket says so directly — *"An unexplained file at
publish time is the thing to be suspicious of."* If one appears, name it in `progress.md` and
decide before proceeding.

---

## Step 1 — Cut the branch

**Do:** `git checkout -b ship-the-season` from `main` @ `69c7527`.

**Verify:** `git branch --show-current` prints `ship-the-season`; `git rev-parse main` still prints
`69c7527`; `git log --oneline -1` matches.

**Why first:** nothing may be committed to `main`. See design Decision 1.

---

## Step 2 — Commit the eight story files

**Do:** one `lisa commit-ticket` with eight exact `--include` paths and the message
`Commit the eight stories this season was argued from`.

**Verify:** `git log --oneline -1` shows the commit; `git show --stat HEAD` lists exactly eight
files, all under `docs/active/stories/`, all additions; `git status --porcelain` no longer lists
any `S-0*.md`.

**Must not:** use `git add`, `git add -A`, or `git commit`. Any of those touches the ordinary
index, which other Lisa threads share.

---

## Step 3 — Ignore `docs/.obsidian/`, and say why

**Do:** append to `.gitignore`:

```
# Obsidian's own vault settings for reading docs/ — pane layout, theme, which plugins are on.
# One machine's editor, not the project's.
docs/.obsidian/
```

Then `lisa commit-ticket --include .gitignore` with the message
`Keep one machine's Obsidian settings out of the repo`.

**Verify:** `git status --porcelain` no longer lists `docs/.obsidian/`;
`git check-ignore -v docs/.obsidian/workspace.json` names the new rule and its line;
`git ls-files docs/.obsidian/` is empty (nothing was committed by accident).

---

## Step 4 — `npm run verify`, exit code from the command

**Do:**

```
npm run verify > .lisa/attempts/T-014-03/1/work/verify.log 2>&1; echo "exit=$?"
```

Foreground, alone, nothing else building. Before starting, confirm nothing is already building:
`pgrep -fl 'astro|vitest|check-overflow'` returns nothing from another session.

**Verify:** `exit=0`. Not "the last line looks fine" — the number.

**Paste into `progress.md`:** the command, the exit line, and the log's content — head and tail if
long, keeping every check name and result plus the terminating line.

**On non-zero:** stop. Do not push. Record the failure verbatim and take it to Review as a
`block`.

---

## Step 5 — `npm run verify:mobile`, same discipline

**Do:** only after step 4 has fully exited.

```
npm run verify:mobile > .lisa/attempts/T-014-03/1/work/verify-mobile.log 2>&1; echo "exit=$?"
```

**Verify:** `exit=0`.

**The specific trap:** if the log contains *"dist/ changed while this was reading it"*, the
`check-overflow.mjs` concurrency guard aborted the sweep. That run proves nothing in either
direction — its own message says so. Wait for the other build, re-run, and keep **both** attempts
in `progress.md`. A discarded red run that is not written down is the T-010-03 failure repeated.

**Testing strategy note:** there are no new unit tests in this ticket, because there is no new
code. The test strategy *is* these two gates: `verify` runs `check-recipes`, the full `vitest`
suite, `astro build`, and `check-menus` reading the built pages back; `verify:mobile` runs the
build plus overflow at 375/390/768 and touch-target checks. Between them they exercise every
`.cook` file and every built page. What they do not cover is the deploy itself, which is step 9's
checklist and belongs to a person.

---

## Step 6 — Push the branch

**Gated on:** steps 4 and 5 both `exit=0`. If either is non-zero, this step does not run.

**Do:** `git push -u origin ship-the-season`.

**Verify:** `git rev-parse origin/ship-the-season` equals local HEAD;
`git rev-parse origin/main` is **unchanged** at `096b1d4`.

**The thing not to do:** push `main`. Pushing `main` is the deploy. The push here names the branch
explicitly; no bare `git push` anywhere in this ticket.

---

## Step 7 — Open the pull request

**Do:** write the body to `.lisa/attempts/T-014-03/1/work/pr-body.md`, then

```
gh pr create --base main --head ship-the-season --title "..." --body-file <path>
```

Body sections, per structure.md §4:

1. What merging this does — Cloudflare deploys on push to `main`, no staging, no second chance.
2. What shipped — counters ±, properties +, recipes 658 → 685, one line of reason each.
3. Local verification — both gates, both exit codes.
4. After merging — the URL checklist.
5. One more commit is coming — Lisa's completion commit; confirm the *final* check.

**Verify:** `gh pr view --json number,state,baseRefName,headRefName` shows an open PR, base
`main`, head `ship-the-season`. Record the URL in `progress.md`.

**Not:** `--draft`, and not `gh pr merge --auto`. Design Decision 4 rejects both.

---

## Step 8 — Wait for the GitHub check, and record its result

**Do:** `gh pr checks <n>` until the `Check` workflow reports a terminal state. Poll rather than
assume; the workflow runs `npm ci` and `npm run verify` on a 993-file diff, so allow several
minutes.

**Verify:** the check's conclusion is `success`. Record the run URL and the conclusion in
`progress.md`.

**On failure:** record it, do not retry blindly, and take it to Review as a `block` naming the
failing step. A check that fails here is the workflow doing exactly the job its header comment
claims — failing the change before merge rather than after.

**Note to carry forward:** this check covers the commits present when it ran. Lisa's completion
commit arrives later and triggers a second run. Both `progress.md` and the PR body say so.

---

## Step 9 — Write the follow-up checklist, and stop

**Do:** in `progress.md` and in the PR body, list the exact URLs to check *after* the operator
merges, with the expected result for each:

| URL | Expected |
| --- | --- |
| `https://recipes.b28.dev/` | 200, front page counter grid shows 22 counters, "685 recipes" |
| `https://recipes.b28.dev/menu/cha-chaan-teng/` | 200, renders — could only exist after S-013 |
| `https://recipes.b28.dev/menu/air-fryer-and-pot/` | 200, renders — S-007's replacement shelf |
| a recipe added by S-007/S-008 | 200, renders |
| `https://recipes.b28.dev/menu/soup-pot/` | **404** — retired by T-007-02 |
| `https://recipes.b28.dev/list/` | 200, count matches the local build |

Pick the specific recipe URL from a `.cook` file added in this range and confirm the slug exists
in the local `dist/` before writing it down, so the checklist cannot send someone to a URL that
was never built.

**And state plainly, in `progress.md` and `review.md`:** the ticket is complete and
**the site is not yet updated**. Nobody should read a green ticket as a live deploy.

**Do not:** merge, enable auto-merge, or fetch the live site expecting the new pages. Fetching
now would return the old site and prove nothing — it is the pre-merge state by definition.

---

## Rollback

There is nothing to roll back that is not a branch. If any step goes wrong:

- Commits live only on `ship-the-season`; `main` is untouched and `origin/main` is unmoved.
- An unwanted PR closes with `gh pr close`.
- An unwanted branch on the remote deletes with `git push origin --delete ship-the-season`.

Nothing in this ticket can publish. Only a merge can, and this ticket does not merge.

---

## Definition of done for Implement

- Step 0's table covers every line of `git status --porcelain`.
- Two `lisa commit-ticket` commits on `ship-the-season`, nine files total.
- `verify` and `verify:mobile` each recorded with an exit code taken from the command.
- Branch pushed, PR open, check green, all three recorded with URLs.
- `git status --porcelain` shows only the ticket file Lisa owns.
- No diff in `recipes/`, `src/`, `scripts/`, or `docs/gaps/`.
