---
id: T-014-03
story: S-014
title: ship-it
type: task
status: done
priority: high
phase: done
depends_on: [T-014-02]
---

## Context

Put seven stories of work online, and confirm it is actually there.

**The push is the publish.** `wrangler.jsonc` serves `./dist` at the custom domain
`recipes.b28.dev`. Cloudflare runs `npm run verify` itself and deploys on a push to `main`.
`.github/workflows/ci.yml` deliberately does not run on `main` and says why: *"Cloudflare already
runs verify there, and its run is the one that can actually stop a bad recipe from shipping."*

So there is no staging step, no approval gate, and no second chance between `git push` and a
public site. Treat it accordingly.

### 1. Commit the board first, and know what is not committed

Lisa commits a ticket's own files when that ticket completes. **It does not commit story files.**
Every story from S-007 to S-014 has been sitting untracked in the working tree for the whole
session, along with the work directories of any ticket that has not sealed.

Check `git status --porcelain` and account for **every** path before committing anything:

- **Story files** under `docs/active/stories/` — these belong in the repo. They are the argument
  behind every ticket that ran.
- **Work directories** under `docs/active/work/` — these are the record. `T-010-03/progress.md` in
  particular carries the evidence for an override that was applied to clear its gate, and that
  evidence should not live only on one machine.
- **`docs/.obsidian/`** — editor configuration. It does **not** belong in the repo. Add it to
  `.gitignore` rather than committing it, and say so in the commit.
- **Anything else** — if a path is not one of the above, stop and say what it is in the work
  artifact before deciding. An unexplained file at publish time is the thing to be suspicious of.

### 2. Verify before pushing, on a quiet tree

Both gates, green, with nothing else building:

```
npm run verify
npm run verify:mobile
```

**Capture the exit code from the command itself, not from a pipeline.** A run reported as passing
because `tail` exited zero is how T-010-03 spent an afternoon: the real command had aborted on
`check-overflow`'s concurrency guard and the pipeline reported success anyway.

If `verify:mobile` aborts with *"dist/ changed while this was reading it"*, another build is
running. Wait for it. Do not conclude anything from an aborted sweep — its own message says
nothing above it is evidence either way.

### 3. Branch, then push

The repo's default branch is `main` and pushing to it deploys. **Work on a branch, open a pull
request, and let `.github/workflows/ci.yml` run** — that workflow exists precisely to fail a
change before merge rather than after, and this is the change with the most in it all season.

Merging the pull request is what publishes. **That merge is the operator's call, not this
ticket's.** Prepare it, verify it, describe it, and stop there. Say plainly in the work artifact
that the ticket is complete and the site is not yet updated, so nobody reads a green ticket as a
live deploy.

### 4. After the merge, check the site rather than assuming

Once the operator has merged, confirm the deploy landed:

- `https://recipes.b28.dev/` serves, and its recipe count matches the local build.
- **A page that could only exist after this season's work** — the cha chaan teng menu at
  `/menu/cha-chaan-teng/`, and a recipe written by S-007 or S-008 — returns 200 and renders.
- A page that should have gone returns 404: `/menu/soup-pot/` was retired by T-007-02.
- The front page's counter grid shows the current set, not the old one.

**A green Cloudflare build is not proof the site changed.** Fetch the pages.

## Acceptance Criteria

- `git status --porcelain` is accounted for path by path in the work artifact before any commit,
  with a decision and reason for each.
- `docs/.obsidian/` is gitignored, not committed.
- All story files and work directories from this session are committed, including
  `docs/active/work/T-010-03/progress.md`.
- `npm run verify` and `npm run verify:mobile` both pass on a quiet tree, with **the exit code
  captured from the command rather than from a pipeline**, and both outputs pasted in.
- The work is on a branch with a pull request open against `main`, and the GitHub check has run
  and passed on it.
- The pull request body says what shipped: the counters added and removed, the properties added,
  the recipe count before and after, and the one-line reason for each.
- **The ticket does not merge the pull request**, and the work artifact says in plain words that
  the site is not yet updated.
- A follow-up section in the work artifact lists the exact URLs to check after the merge, with the
  expected result for each, including `/menu/soup-pot/` returning 404.
- No `.cook` file, no `src/`, no `scripts/` and no `docs/gaps/**` content changes here. This
  ticket commits and publishes; it does not edit.
