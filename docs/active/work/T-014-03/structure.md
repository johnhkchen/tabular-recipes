# T-014-03 — Structure

The shape of the change. This ticket publishes; it does not edit. The tracked surface it touches
is one line in one file.

---

## 1. Files, by disposition

### Modified — one file, tracked

**`.gitignore`** — append one entry with a one-line reason, matching the file's existing style
(every entry there already carries its own comment).

Current tail of the file:

```
# Lisa's own run state — journals of which agent ran what, and the terminal layout.
# The reviewable record of the work is in docs/active/work/, which is committed.
.lisa/
.lisa-layout.kdl
.DS_Store
```

Added at the end:

```
# Obsidian's own vault settings for reading docs/ — pane layout, theme, which plugins are on.
# One machine's editor, not the project's.
docs/.obsidian/
```

Placement: end of file, after `.DS_Store`. Rationale for the position: the file runs
build-output → generated → machine-local, and this is machine-local. It sits next to `.DS_Store`,
the other "an application put this here" entry.

### Added to the repo — eight files, unmodified

The story files, committed exactly as they sit on disk. **No content changes.** They are the
argument behind every ticket that ran this season and belong in the repo as written.

```
docs/active/stories/S-007-a-counter-you-can-shop-for.md
docs/active/stories/S-008-two-things-to-wash.md
docs/active/stories/S-009-a-label-that-sits-with-its-step.md
docs/active/stories/S-010-after-a-long-day.md
docs/active/stories/S-011-what-doubling-costs.md
docs/active/stories/S-012-who-is-actually-cooking.md
docs/active/stories/S-013-cooking-for-a-moment.md
docs/active/stories/S-014-put-it-online.md
```

### Deliberately not committed by this ticket — and why

| Path | Decision | Reason |
| --- | --- | --- |
| `docs/.obsidian/` (4 files) | Ignore, do not commit | One machine's editor state. `workspace.json` churns on every pane move. |
| `docs/active/tickets/T-014-03-ship-it.md` | Leave to Lisa | This ticket's own file; Lisa's completion commit takes it. Committing it by hand collides with that transaction. |
| `docs/active/work/**` | Already tracked | 79 directories committed, `T-010-03/progress.md` among them. Nothing to do; state the evidence instead. |

### Not touched at all

`recipes/**/*.cook`, `src/**`, `scripts/**`, `docs/gaps/**`, `docs/knowledge/**`,
`package.json`, `wrangler.jsonc`, `.github/workflows/ci.yml`. Any diff in these at the end of
this ticket is a defect.

---

## 2. Git structure

### Branch

```
ship-the-season   ← cut from main @ 69c7527, before any commit
main              ← stays at 69c7527, untouched, never pushed
origin/main       ← stays at 096b1d4
```

The branch name is what an operator will read in the PR list. `ship-the-season` says what merging
it does. It is not prefixed with the ticket id because the audience is the person deciding to
publish, not the board.

### Commits on the branch, in order

**Commit 1 — the stories.**

```
lisa commit-ticket --ticket-id T-014-03 \
  --message "Commit the eight stories this season was argued from" \
  --include docs/active/stories/S-007-a-counter-you-can-shop-for.md \
  ... (eight --include paths, exact, repository-relative)
```

**Commit 2 — the ignore.**

```
lisa commit-ticket --ticket-id T-014-03 \
  --message "Keep one machine's Obsidian settings out of the repo" \
  --include .gitignore
```

Ordering matters in one direction only: the stories are the substance and go first, so a reader
scanning the log sees the record land before the housekeeping. Neither commit affects the build,
so neither changes what the gates see.

**Commit 3 — not this ticket's.** Lisa's completion commit for T-014-03 lands on
`ship-the-season` after Review and carries the ticket file plus `docs/active/work/T-014-03/`. It
will trigger a second `Check` run on the PR.

### What must be true at the end

`git status --porcelain` on the branch shows **only** `?? docs/active/tickets/T-014-03-ship-it.md`
— the ticket file Lisa owns. Nothing else staged, modified, or untracked. `docs/.obsidian/`
disappears from the listing because it is ignored, not because it moved.

---

## 3. Evidence structure

Two log files, written to this attempt's work directory, one per gate:

```
.lisa/attempts/T-014-03/1/work/verify.log
.lisa/attempts/T-014-03/1/work/verify-mobile.log
```

Each produced by a **simple command with redirection**, with the exit code read immediately
afterwards from the same shell statement:

```
npm run verify > <log> 2>&1; echo "exit=$?"
```

No pipe, no `tee`, no `tail` at the end of a chain. The number that `echo` prints is `npm`'s.

`progress.md` then carries, for each gate: the exact command, the printed exit code, and the
output pasted from the log. Where a gate's output is long, the paste keeps the head and the tail —
every check's name and result, and the terminating line — rather than an excerpt chosen for
looking good.

If a run aborts on the `check-overflow.mjs` concurrency guard, **that attempt stays in
`progress.md`** alongside the re-run. A discarded red run that is not written down is the same
failure T-010-03 recorded, one layer up.

---

## 4. Pull request structure

`gh pr create --base main --head ship-the-season`, body from a file, with these sections:

1. **What merging this does** — one paragraph, first. Merging pushes `main`, Cloudflare runs
   `verify`, `recipes.b28.dev` changes. No staging, no second chance.
2. **What shipped** — the four required facts, each with a one-line reason:
   - counters added: `cha-chaan-teng`, `air-fryer-and-pot`; removed: `soup-pot` (21 → 22)
   - properties added: `step` inline labels, `washing-up`, `keeps`, `capacity`
   - recipes: 658 → 685
3. **Local verification** — both gates, both exit codes, stated as run on this machine.
4. **After merging** — the URL checklist, so it is on the PR as well as in the work artifact.
5. **One more commit is coming** — Lisa's completion commit, and the note to confirm the final
   check rather than the first.

The body is written to a file in the attempt work directory first, then passed with
`--body-file`. Writing it inline in a shell argument would mangle the backticks and the em-dashes.

---

## 5. Ordering, and why each step depends on the one before

1. **Branch** — before any commit, so `main` never holds an unpushed publish.
2. **Commit the stories** — the tree that gets verified should be the tree that gets pushed.
3. **Commit the ignore** — after, so `git status` is quiet for step 4's accounting.
4. **Verify** — on the quiet tree, sequentially, exit codes from the commands.
5. **Verify mobile** — after `verify` has fully exited, so `dist/` is still.
6. **Push the branch** — only once both gates are green. A red gate means no push at all.
7. **Open the PR** — pushing is prerequisite.
8. **Wait for the check** — the PR is prerequisite; the workflow only runs on `pull_request`.
9. **Stop.** Merging is not in this list and does not belong to this ticket.

Steps 4 and 5 gate step 6 absolutely: if either exits non-zero, nothing is pushed, and Review
writes a `block` disposition naming the failing check rather than a `pass` with a caveat.
