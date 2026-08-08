# T-014-03 — Design

Four decisions, each with what was rejected. Grounded in `research.md`.

---

## Decision 1 — Branch first, then commit onto the branch

**Chosen: cut `ship-the-season` from the current `main` HEAD (`69c7527`) *before* committing
anything, and make every commit on that branch. Local `main` is left exactly where it is.**

### Options considered

**A. Push `main` to `origin/main`.**
Rejected outright. `main` is 166 commits ahead and a push to it *is* the deploy — Cloudflare runs
`verify` and publishes, with no approval step in between. The ticket forbids it, and section 3
says why: `.github/workflows/ci.yml` exists to fail a change *before* merge, and this is the
change with the most in it all season. Skipping the PR would be skipping the only gate that can
still be argued with.

**B. Branch from `origin/main` and rebuild the season on top.**
Rejected. The PR must contain all 166 commits; branching from the merge base and cherry-picking
them back would produce the same tree with a rewritten history, losing the 31 `Complete T-…`
commits' identity for no gain. The branch should simply *be* local `main`'s history.

**C. Commit the stories on `main`, then branch.**
Rejected, and this is the one worth being explicit about. It produces an identical tree, but it
leaves a local `main` that is 168 commits ahead of a branch whose only push deploys. One
absent-minded `git push` from any pane in this session publishes without a PR. Cutting the branch
first means `main` stays at `69c7527`, matching what is already on the machine, and the new work
exists only on a branch that cannot deploy.

**D. Branch from `main` after committing, then reset `main` back.**
Rejected. Same end state as C plus a history rewrite on the default branch to undo a mistake that
did not need making.

### Why C's risk is real and not theoretical

Nothing in this repo distinguishes a "safe" push from a publishing one — the deploy is a
consequence of the branch name, and the branch name is whatever is checked out. The cheapest way
to make a wrong push impossible is to not have the commits on the branch that deploys. That is a
one-command difference in cost.

---

## Decision 2 — Two commits, because there are two decisions

**Chosen: `lisa commit-ticket` twice.**

1. The eight story files — the argument behind every ticket that ran this season.
2. `.gitignore` gaining `docs/.obsidian/` — with a message that says the config was deliberately
   *not* committed.

### Options considered

**A. One commit holding both.**
Rejected. The two are different in kind. One adds a record that should have been in the repo all
along; the other records a refusal — "these four files exist, we looked at them, they stay out."
A reader scanning the log for why Obsidian config is ignored should land on a commit that is
about exactly that. `.gitignore` here already sets the pattern: every entry in it carries its own
one-line reason.

**B. Commit `docs/.obsidian/` and ignore it afterwards.**
Rejected — it is what the ticket forbids, and it would be wrong anyway. `workspace.json` records
which panes an editor had open on one machine. It would churn on every commit and mean nothing to
anyone else.

**C. Ignore `docs/.obsidian/` without saying so anywhere.**
Rejected. The acceptance criterion asks for the decision to be visible, and an unexplained
`.gitignore` line is the thing that gets deleted by someone in six months who cannot tell whether
it was deliberate.

### The paths not committed here

- **`docs/active/tickets/T-014-03-ship-it.md`** — this ticket's own file. Lisa commits it in the
  completion commit; committing it by hand would collide with Lisa's transaction. Named in the
  accounting, excluded from the `--include` list.
- **`docs/active/work/**`** — already tracked, including `docs/active/work/T-010-03/progress.md`.
  The criterion asking for it is satisfied by history, not by a new commit. The right move is to
  say so with the evidence, not to manufacture a no-op commit.

---

## Decision 3 — Capture exit codes by redirection, never by pipeline

**Chosen: run each gate as a simple command with output redirected to a file, then read `$?` on
the next statement:**

```
npm run verify > <log> 2>&1; echo "exit=$?"
```

The status belongs to `npm`. Redirection is not a pipeline, so nothing else can supply a zero.
The log is then read with the file reader and the relevant sections pasted into `progress.md`.

### Options considered

**A. `npm run verify 2>&1 | tee log`.**
Rejected — this is exactly the shape that cost T-010-03 an afternoon. `$?` reports `tee`, which
exits zero whether or not the build aborted. `check-overflow.mjs`'s concurrency guard aborts
loudly and a pipeline swallows it.

**B. `set -o pipefail` and keep the pipe.**
Rejected. It would work, and it depends on one flag being present in every future invocation of a
command whose failure mode is *silent success*. A redirect has no flag to forget.

**C. Run the gates and read the last lines for a pass/fail string.**
Rejected. Reading output for the word "pass" is how an aborted sweep gets counted as evidence.
`check-overflow.mjs`'s own abort message says nothing above it is evidence either way — the exit
code is the only thing that is.

### Quiet tree, concretely

Both gates end in `astro build` and both write `dist/`. So: run them **strictly one at a time,
in the foreground**, never backgrounded, and check for a running build before starting. If
`verify:mobile` aborts with *"dist/ changed while this was reading it"*, that run is not evidence
— wait and re-run it, and record both attempts in `progress.md` rather than quietly keeping the
green one.

---

## Decision 4 — Open the PR, describe it fully, and stop

**Chosen: push the branch, open a PR against `main` with `gh`, wait for the `Check` workflow to
report, and stop there — merged by nobody.**

The PR body is the deliverable, not a formality. It carries what a reader needs to decide whether
to publish:

- **Counters:** `cha-chaan-teng` and `air-fryer-and-pot` added, `soup-pot` removed (21 → 22).
- **Properties:** `step` inline labels, `washing-up`, `keeps`, `capacity`.
- **Recipes:** 658 → 685.
- One line of reason each, from the story that argued for it.
- A plain statement that merging is what publishes.

### Options considered

**A. Open the PR as a draft.**
Rejected. A draft says "not finished." This is finished and verified; what it is waiting on is a
person's decision, which is what a ready PR waiting for review already means. A draft would also
be a weaker signal than the sentence in the body.

**B. Enable auto-merge once checks pass.**
Rejected, emphatically. Auto-merge converts "the operator decides" into "the CI decides," and the
merge is the publish. The ticket's wording — *"That merge is the operator's call, not this
ticket's"* — is not satisfied by a mechanism that merges on the operator's behalf while they are
away from the desk.

**C. Skip the PR and hand the operator a branch.**
Rejected. `.github/workflows/ci.yml` only runs on `pull_request` and `workflow_dispatch`. No PR
means the GitHub check never runs, and the acceptance criterion asks for it to have run and
passed. The branch alone would be untested by anything except this machine.

### The consequence to declare

Lisa's completion commit for T-014-03 lands on whatever branch is checked out — so it will land on
`ship-the-season` after Review, adding the ticket file and the work artifacts to the PR and
kicking off a second `Check` run. This is correct behaviour, not a surprise, but it means:

- the check result recorded in `progress.md` is for the commit that existed at the time, and
- the operator should confirm the *final* check is green before merging.

Both go in the PR body and in `review.md`, in plain words.

---

## What this design deliberately does not do

- **Does not verify the live site.** The ticket's section 4 is a checklist for after a merge that
  has not happened. It is written down as URLs with expected results; running it now would return
  the old site and prove nothing.
- **Does not touch content.** No `.cook`, no `src/`, no `scripts/`, no `docs/gaps/**`. The only
  tracked file this ticket writes is `.gitignore`.
- **Does not fix anything the season recorded and did not do.** That is what "recorded" is for,
  and S-014 says so.
