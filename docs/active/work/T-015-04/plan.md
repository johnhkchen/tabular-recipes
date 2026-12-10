# T-015-04 — Plan

Nine steps. Step 3 is the long pole and starts as early as it possibly can; steps 4-6 are written
while it runs. Each step names what proves it, and every exit code is read from the command.

---

## Step 1 — `ci.yml`: rewrite the header, add the `sweep` job

Edit `.github/workflows/ci.yml`: leave the `verify` job byte-identical, replace the header comment,
add a sibling `sweep` job with `env.CHROME_BIN: /usr/bin/google-chrome`, a browser assertion step,
`npm run verify:mobile`, and `timeout-minutes: 30`.

**Verified by:** the file parses as YAML (`python3 -c "import yaml,sys;yaml.safe_load(...)"`), and
`git diff` shows no change inside `jobs.verify`.

**Commit:** `lisa commit-ticket --ticket-id T-015-04 --include .github/workflows/ci.yml`

## Step 2 — push the branch

`git push origin ship-the-season`. Fast-forward; the branch is already tracked and 30 commits ahead,
29 of them siblings'. No new branch is created — this is the ticket's hard constraint and it holds
trivially, since `push` to an existing tracked branch creates nothing.

**Verified by:** `git status -sb` shows no `ahead` count; `git rev-parse HEAD origin/ship-the-season`
agree.

## Step 3 — the real CI run *(the long pole — start it and leave it)*

```
gh workflow run ci.yml --ref ship-the-season
gh run list --workflow ci.yml --limit 1
```

Dispatch works because `ci.yml` with `workflow_dispatch` already exists on `main`, and GitHub runs
the file **as it stands on `--ref`**. PR #1 is merged and no pull request is open, so
`on: pull_request` would not fire for anything this attempt does.

**Two things this run must establish, and neither may be assumed:**

1. `/usr/bin/google-chrome` exists, is executable, and prints a version — step "Say which browser
   this is", which runs before the sweep and costs seconds if wrong.
2. The sweep is **green**, with its **run URL** and **duration** pasted into `progress.md`.

**Contingency 3a — Chrome exists but never reports a debugging port.** `browser.mjs:135` throws
*"Chrome never reported a debugging port"* after 20s. Ubuntu 24.04's AppArmor restriction on
unprivileged user namespaces is the known cause and `scripts/` is not ours to add `--no-sandbox` to.
Remedy inside our ownership, one line, added to the `sweep` job only if this happens:
`sudo sysctl -w kernel.apparmor_restrict_unprivileged_userns=0`. Then dispatch again. **Not written
speculatively** — if the first run is green it never appears.

**Contingency 3b — the path is wrong.** The assertion step prints the path it looked at; change the
literal, commit, dispatch again. At most two extra minutes each time.

**Contingency 3c — the sweep finds a real layout fault.** That is the gate doing its job on a tree
that has never been swept. It is a finding about the branch, not about this ticket: record the pages
and widths in `progress.md`, and it becomes a `block` with `remedy_owner: agent` naming the pages —
this ticket may not edit `src/` or `recipes/`.

## Step 4 — `wrangler.jsonc`

Already edited and already probed (design D0). Finalise the comment so it carries the unproven half
honestly, then commit.

**Verified by:** `node -e "…"` strips comments and parses; `npx wrangler versions upload --dry-run`
exits 0 against the real config.

**Commit:** `lisa commit-ticket --ticket-id T-015-04 --include wrangler.jsonc`

## Step 5 — `promote.yml`

Write it to the shape in `structure.md` §2. Ten steps, one job, `workflow_dispatch` only, `push:`
present but commented with its two preconditions beside it.

**Proved as far as credentials allow — four checks, all runnable now:**

| check | what it shows |
| --- | --- |
| YAML parse | the file is well-formed |
| `actionlint` if available, else a hand audit against the context-availability rules | `secrets` is not referenced in any `if:` — the shape GitHub rejects |
| dispatch it once with no token | step 2 fails in ~20s with the remedy in the message, and **nothing is uploaded or deployed** |
| `npx wrangler versions upload --dry-run` locally | the upload leg is a real command with real flags, not a guess |

The last two are the ones that matter. The third is the proof that the path **cannot publish** in
its current state — the strongest form of *"do not leave a half-wired deploy path that could
publish."*

**Commit:** `lisa commit-ticket --ticket-id T-015-04 --include .github/workflows/promote.yml`

## Step 6 — `docs/gaps/README.md`

Append the one entry from design D5 to the live list, in the file's existing shape, carrying both
blockers (no base-URL path in either checker; `previews_enabled: false` and `10405` on the call that
would change it).

**Verified by:** `git diff --stat` shows one file, additions only, and the entry sits above
*"Recorded and closed"*.

**Commit:** `lisa commit-ticket --ticket-id T-015-04 --include docs/gaps/README.md`

## Step 7 — read the CI result and decide D3

Paste from the real run: URL, conclusion, per-job duration, the browser version line, the sweep's
page counts. Then state the decision:

- **under ~7 minutes → the sweep stays on the pull-request path.** The repository is PUBLIC so
  runner minutes are free; the only cost is latency, and it is bounded.
- **over ~7 minutes → move the `sweep` job's trigger off `pull_request`**, leaving it on
  `workflow_dispatch` plus the promotion path, and say so.

Whichever it is, the number and the reason both go in `progress.md` and `review.md`. **An unstated
answer is the one outcome the ticket forbids.**

## Step 8 — the local gate

`npm run verify`, exit code read from the command. `npm run verify:mobile` is *not* attempted
locally: three peers are building `dist/` on this branch, T-015-02 and T-015-03 both failed to land
it for exactly that reason, and `docs/knowledge/what-the-checks-cost.md` counts fourteen aborts. The
CI run in step 3 is the better evidence and is the one the ticket asks for.

## Step 9 — Review

`review.md` and `review-disposition.json`, then `lisa check-disposition T-015-04`.

**The disposition is decided by step 3 and step 5, and the shape is predictable now:**

- Everything provable is proven, the promotion is written but cannot be completed without a token
  and an operator disconnecting Cloudflare's Git integration → **`block`**, `remedy_owner:
  "operator"`, with a one-sentence `ask` addressed to a person, exact `steps`, and a **read-only**
  `check`. The check must verify without performing: `gh secret list` for the token,
  `gh workflow run` is *not* a check, and
  `curl … /workers/scripts/tabular-recipes/subdomain` reads `previews_enabled` without setting it.
- Push-to-`main` is left exactly as it was in every branch of this, because `promote.yml` has no
  `push` trigger.

---

## Testing strategy

There are no unit tests here and adding a test framework for two YAML files would be theatre. The
verification is layered instead, cheapest first:

| layer | what it catches | cost |
| --- | --- | --- |
| YAML parse | typos, indentation | instant |
| context-availability audit | `secrets` in `if:` — GitHub's silent-false trap | minutes, by hand |
| `wrangler … --dry-run` | wrong flags, bad config | ~5s |
| dispatch `promote.yml` with no token | the deploy path cannot publish | ~30s |
| dispatch `ci.yml` | **the whole point** — Chrome found, sweep green, duration real | minutes |
| `npm run verify` locally | nothing outside ownership broke | ~15s |

**The gap that will remain, stated now so Review does not have to discover it:** the promotion
workflow's steps 5-11 — build, upload, sweep, hash-compare, promote — **cannot be executed**. No
token exists. Their correctness rests on the local proof that `versions upload` uploads assets
without moving traffic (design D0, measured) and on the documented behaviour of `versions deploy`.
That is an honest ceiling and it is written into `review.md` rather than papered over.

## What is explicitly not being done

- No `staging` branch, no release branch, no version branch. The mechanism is two `wrangler` verbs
  against trunk.
- No change to `package.json` or `scripts/**`.
- No sweep of the deployed preview URL — recorded in `docs/gaps/README.md`, not built.
- No `push:` trigger on `promote.yml`, so Cloudflare's Git integration keeps publishing exactly as
  it does today.
- No third-party action added. `actions/checkout` and `actions/setup-node` are the two already here.
