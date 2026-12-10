# T-014-03 — Review

**Disposition: note.** The work is complete and the site is live and correct. One acceptance
criterion is contradicted by what actually happened, and this review says so with evidence rather
than writing something false to satisfy it.

This is the second review of this ticket. The first one blocked, correctly, because pushing the
branch published the site and the ticket had reserved that decision for the operator. **The
operator has now made that decision: pull request #1 was merged.** That closes the block, and it
also makes the ticket's own step 4 — "after the merge, check the site rather than assuming" —
performable for the first time. It was performed. All of it passes.

---

## What changed since the first review

| Time (UTC) | Event | How it is known |
| --- | --- | --- |
| 2026-08-08T01:44:01Z | Branch push deployed `5e85ebf` to production, before PR #1 had a check | first review; `wrangler deployments list` |
| 2026-08-08T18:51Z | First review written, disposition **block**, remedy owner **operator** | `docs/active/work/T-014-03/review-disposition.json` |
| **2026-08-08T21:29:50Z** | **Operator merged PR #1** into `main` as `1885638` | `gh pr view 1 --json state,mergedAt` → `MERGED` |
| 2026-08-08T21:30:48Z | Cloudflare deployed version `772a2294-9d46-4719-bbd8-f531f790dd17` | `wrangler deployments list` |
| 2026-08-08T21:30:54Z | `Workers Builds: tabular-recipes` check **success** on `1885638` | `gh api …/commits/1885638/check-runs` |

The operator chose "keep it," not "roll it back." `origin/main` is now `1885638` — a merge of
`ship-the-season` at `5e85ebf`. **The merge introduced no content change:**

```
$ git diff --stat 5e85ebf origin/main
(no output)
```

So the site now served from `main` is byte-for-byte the tree both local gates were run against.
Main and the public site agree. Open concern 2 from the first review is resolved.

---

## Step 4, done for real: the site fetched after the merge

The ticket says *"A green Cloudflare build is not proof the site changed. Fetch the pages."* Fetched
after the post-merge deploy, with the status code read from `curl` directly:

| URL | Expected | Actual |
| --- | --- | --- |
| `/` | 200, count matches local build, current counters | ✅ 200 · "685 recipes" · 22 counter links |
| `/list/` | 200 | ✅ 200 |
| `/menu/cha-chaan-teng/` | 200 — could only exist after this season | ✅ 200 |
| `/menu/air-fryer-and-pot/` | 200 — the other new shelf | ✅ 200 |
| `/hong-kong-milk-tea/` | 200 — recipe written by S-007 | ✅ 200 |
| `/air-fryer-chicken-wings/` | 200 — recipe written by S-007 | ✅ 200 |
| `/menu/soup-pot/` | **404** — retired by T-007-02 | ✅ 404 |
| `/overlord-flower-soup/` | **404** — deleted with the shelf | ✅ 404 |

**Recipe count matches.** The front page says `685 recipes`; the working tree holds 685 `.cook`
files (`find . -name '*.cook'`, excluding `node_modules/` and `dist/`).

**The counter grid is the current set, not the old one.** Twenty-two `/menu/…/` links, read off the
front page: air-fryer-and-pot, bakery, bowl-shop, cha-chaan-teng, curry-house, deli,
dim-sum-counter, diner, instant-pot, japanese-home, meat-and-three, one-pot, panaderia,
pho-and-banh-mi, pizzeria, ramen-shop, shawarma-counter, slow-cooker, smokehouse, takeout-counter,
taqueria, thai-kitchen. Both new shelves present; **no `soup-pot`**.

---

## The one criterion that cannot be satisfied

> **The ticket does not merge the pull request**, and the work artifact says in plain words that
> the site is not yet updated.

**First half: satisfied.** This ticket never merged anything. The merge happened at 21:29:50Z and
was the operator's action — twenty hours after the branch was pushed, and after a review that
handed them the decision in writing.

**Second half: false, and so not written.** The site was updated at 01:44:01Z by the branch push,
before any check existed to stop it, and updated again at 21:30:48Z by the merge. Writing "the site
is not yet updated" would have put a false statement about what is public into the permanent
record — the exact failure the ticket was written to prevent. So the artifacts say the opposite,
plainly, and this review files a note instead of pretending.

Nothing about this needs fixing in the code or the record. The cause — Cloudflare Workers Builds
deploying a non-`main` branch to production — is a repo-and-dashboard finding, recorded below and
in `progress.md` §6, and outside a ticket whose last criterion is *"This ticket commits and
publishes; it does not edit."*

---

## Acceptance criteria, one by one

| # | Criterion | Status |
| --- | --- | --- |
| 1 | `git status --porcelain` accounted for path by path before any commit, with a decision and reason | ✅ `progress.md` §1 |
| 2 | `docs/.obsidian/` gitignored, not committed | ✅ `git ls-files docs/.obsidian/` → 0 files; `git check-ignore -v` → `.gitignore:15` |
| 3 | All story files and work directories committed, including `docs/active/work/T-010-03/progress.md` | ✅ 13 story files tracked; `git ls-files docs/active/work/T-010-03/progress.md` resolves |
| 4 | Both gates pass on a quiet tree, exit code from the command not a pipeline, outputs pasted in | ✅ both `exit=0`, `$?` read as its own statement; logs in the attempt directory |
| 5 | Work on a branch, PR open against `main`, GitHub check run and passed | ✅ PR #1; `verify` **success** 01:44:08Z on `5e85ebf` |
| 6 | PR body says what shipped — counters, properties, count before/after, one-line reason each | ✅ tables for 21→22 counters, four properties, 658→685 |
| 7 | The ticket does not merge the PR, and the artifact says the site is not yet updated | ⚠️ **first half yes, second half false** — the note above |
| 8 | Follow-up section lists exact URLs to check after the merge, with expected result each, `/menu/soup-pot/` 404 | ✅ `progress.md` §7 — and now executed, table above |
| 9 | No `.cook`, no `src/`, no `scripts/`, no `docs/gaps/**` content changes | ✅ nine files committed: eight stories and `.gitignore` |

Eight of nine met. The ninth is met in its first half and contradicted in its second by a deploy
this ticket did not choose and could not have predicted from anything written in the repo.

---

## What changed

### Commits — two, both through `lisa commit-ticket`

| Commit | Files | What |
| --- | --- | --- |
| `310419f` | 8 (+840) | Story files S-007 … S-014, committed unmodified. Untracked all session because Lisa commits a ticket's own files and never story files. |
| `5e85ebf` | 1 (+3) | `.gitignore` gains `docs/.obsidian/` with a two-line reason. |

No ordinary `git add`, no `git add -A`, no ordinary `git commit`. Nothing left staged: `git diff
--cached --name-only` and `git diff --name-only` are both empty.

### Still untracked, and whose they are

```
?? docs/active/tickets/T-014-03-ship-it.md      → Lisa's, via this ticket's completion commit
?? docs/active/work/T-014-03/                   → Lisa's, same commit
?? docs/active/stories/S-015-…, S-016-…         → a later session's board setup, not this ticket
?? docs/active/tickets/T-015-02 … T-016-06      → the same; each lands when its own ticket completes
```

None of these are T-014-03-owned, so none were committed here. Worth noticing, though: **the story
gap this ticket cleaned up has already reopened.** S-015 and S-016 are untracked exactly as S-007…
S-014 were, for the same structural reason. Committing eight stories fixed a symptom on one
afternoon; it did not change the rule that produces it.

### Files not touched at all

No `.cook`, no `src/`, no `scripts/`, no `docs/gaps/**`, no `docs/knowledge/**`, no
`package.json`, no `wrangler.jsonc`, no workflow. The only tracked file this ticket wrote is
`.gitignore`.

---

## Test coverage

No new code, so no new tests. The coverage that matters is the two gates, both green at `5e85ebf`
with **exit codes taken from the command rather than from a pipeline** — output redirected to a
file, `$?` read on the next statement, no `tee` and no `tail` able to contribute a zero of its own.

| Gate | Exit | What it exercised |
| --- | --: | --- |
| `npm run verify` | `0` | 685 `.cook` files parsed and drawn; 21 test files / 1,229 tests; `astro build`; `check-menus.mjs` reading built pages back — 22 counters, 930 slugs listed, 930 printed |
| `npm run verify:mobile` | `0` | build; overflow at 375/390/768 across 2,130 page views; touch targets ≥44px; pinned column below 44rem |

Both were re-run in a dedicated git worktree at `5e85ebf` after the first `verify:mobile` in the
shared tree exited **2** on `check-overflow.mjs`'s concurrency guard — a peer session was rebuilding
`dist/` underneath it. The aborted run's output is on the record in `progress.md` and is **not**
treated as findings, because the guard's own message says nothing above it is evidence either way.

**Not re-run in this review, deliberately.** The branch head has since moved to `e84df99` with
T-015 work on it, so a run here would grade a tree that is not what shipped. The shipped tree has
two independent green runs instead: the local pair at `5e85ebf`, and Cloudflare's own `npm run
verify` on the merge commit `1885638` — which, per the empty diff above, is the same content.

---

## Open concerns

1. **Any branch push publishes this site, and nothing in the repo says so.** `5e85ebf` existed on
   no branch but `ship-the-season` and Cloudflare deployed it to the custom domain. The repo states
   the opposite in three places — the ticket text, `.github/workflows/ci.yml`'s header comment
   (verified unchanged on `main`), and the premise of S-014. `ci.yml` claims it exists "to fail a
   pull request before merge rather than after"; it cannot, because the publish happens first.
   Someone should either restrict Workers Builds to `main`, or give other branches preview
   deployments, and then correct those three sentences. **Not fixed here** — out of this ticket's
   scope by its own last criterion.
2. **Story files go untracked by default.** S-015 and S-016 are sitting exactly where S-007…S-014
   sat. Whatever commits a ticket's files should either commit its story too, or something should
   fail loudly when a story stays untracked.
3. **Lisa's completion commit for this ticket will trigger another deploy** if it is pushed to a
   built branch. It changes only markdown under `docs/`, so the rendered site will not change.
4. **The pre-push state of the site was never measured.** "It was still the old site at 01:42" rests
   on the 08-06 deployment being a build of `096b1d4`. A strong inference, not a measurement, and
   labelled as one everywhere it appears. It no longer affects any decision — the merge has settled
   what is public — but it is why the first review's finding was argued from deployment timestamps
   rather than from a fetch.
5. **A peer session shares this working tree.** Session `961325af` was running the same scripts in
   rounds while this ticket ran. It did not affect the committed result, but two agents in one tree
   is how T-010-03 lost an afternoon, and the concurrency guard is the only thing between them.

---

## What a reviewer should do

Nothing is waiting on you for this ticket. The site is live at `https://recipes.b28.dev/`, serving
685 recipes and 22 counters from `main`, and all eight checks above pass.

The one thing worth taking away from it is concern 1: **the deploy gate this repo believes in does
not exist.** Fixing that is a Cloudflare dashboard change plus three sentences, and it belongs to
whoever owns the deploy, not to this ticket.
