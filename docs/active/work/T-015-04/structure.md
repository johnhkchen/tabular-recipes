# T-015-04 — Structure

Three files change. One is new. Nothing under `scripts/`, nothing in `package.json`, no ticket
frontmatter, no branch.

```
.github/workflows/ci.yml         MODIFIED  + a `sweep` job, + header rewrite
.github/workflows/promote.yml    NEW       ~85 lines, workflow_dispatch only
wrangler.jsonc                   MODIFIED  + "preview_urls": true, + 5 comment lines
docs/gaps/README.md              MODIFIED  + one entry
docs/active/work/T-015-04/**     the six phase artifacts
```

---

## 1. `.github/workflows/ci.yml`

### 1a. The header comment is now false and must be rewritten

Lines 3-10 currently say:

> *Publishing happens on Cloudflare, which runs this same `npm run verify` before it deploys — so
> this workflow does not deploy anything. … Deliberately not run on push to main: Cloudflare already
> runs verify there, and its run is the one that can actually stop a bad recipe from shipping.*

Two of those sentences survive and one does not. This workflow still deploys nothing and still is
not run on push to `main` — both true. But *"Cloudflare's run is the one that can actually act"* is
the claim this ticket is here to end, and the file must not go on asserting it while
`promote.yml` sits beside it. The rewritten header says: what each of the two jobs costs, why the
sweep is a second job, and where the deploy decision now lives.

### 1b. Job `verify` — unchanged

Not one line. Same `runs-on`, same three actions, same `npm run verify`. A diff that touches it
invites the question of whether the cheap gate changed, and it did not.

### 1c. Job `sweep` — new sibling

```
jobs:
  verify:   (unchanged)
  sweep:
    runs-on: ubuntu-latest
    env:
      CHROME_BIN: /usr/bin/google-chrome
    steps:
      - actions/checkout@v7
      - actions/setup-node@v7   (node-version-file: .node-version, cache: npm)
      - npm ci
      - "Say which browser this is"      test -x "$CHROME_BIN"; "$CHROME_BIN" --version
      - "The sweep"                      npm run verify:mobile
```

Contracts this job holds to:

- **`npm run verify:mobile` is invoked by name and unchanged.** No `--width`, no `--root`, no
  inlined `node scripts/…`. T-015-02 owns the command; this ticket is a caller.
- **`CHROME_BIN` is a literal absolute path in `env:`,** at job level so both the assertion step and
  the sweep read the same value. Not a resolver loop, not a matrix, not an action that installs a
  second browser.
- **The assertion step comes before the sweep** so a wrong path costs seconds, not minutes, and
  names itself in the log.
- **No `continue-on-error`, no `|| true`, no pipe.** The repository convention — *capture the exit
  code from the command, not from a pipeline* (README, restated in S-015) — is why `npm run
  verify:mobile` is the whole `run:` line. A `| tee` would report `tee`'s status, which is how
  T-010-03 certified an aborted sweep as passing.
- **`timeout-minutes`** is set generously (30) so a hung `Cdp.send` — still an open hazard per
  T-015-03 §7.2 — ends as a timeout rather than at GitHub's six-hour default.
- **No `dist/` cache, no artifact upload.** The build is the thing under test; caching it is how a
  sweep starts certifying yesterday's pages.

### 1d. What the job's existence does not change

`permissions: contents: read` stays. `on:` stays `pull_request` + `workflow_dispatch` unless D3's
measurement moves the sweep; if it moves, the change is `sweep`'s trigger, not the file's shape.

## 2. `.github/workflows/promote.yml` — new

One job, one runner, one build. Boundaries first:

| holds | does not hold |
| --- | --- |
| the only place `wrangler` is invoked from CI | no `wrangler deploy` — only `versions upload` / `versions deploy` |
| the only consumer of `CLOUDFLARE_API_TOKEN` | no secret is created, read into a log, or defaulted |
| the gate on promotion | no gate on merge; no `push:` trigger active |

### Shape

```
name: Promote
on:
  workflow_dispatch:
    inputs: { }            # none — it promotes the ref it is dispatched on
  # push: { branches: [main] }   ← commented, with the two preconditions beside it

permissions: { contents: read }

jobs:
  promote:
    runs-on: ubuntu-latest
    timeout-minutes: 45
    env:
      CHROME_BIN: /usr/bin/google-chrome
      CLOUDFLARE_API_TOKEN:  ${{ secrets.CLOUDFLARE_API_TOKEN }}
      CLOUDFLARE_ACCOUNT_ID: ${{ vars.CLOUDFLARE_ACCOUNT_ID }}
    steps:
      1  checkout / setup-node / npm ci
      2  refuse without a token      # env test, exit 1 with the remedy in the message
      3  assert CHROME_BIN
      4  npm run verify
      5  npm run build                                    ← the one build
      6  hash dist/  → $GITHUB_ENV DIST_BEFORE
      7  wrangler versions upload   → $GITHUB_ENV VERSION_ID
      8  npm run verify:mobile                            ← THE GATE
      9  hash dist/  → compare with DIST_BEFORE, fail if different
     10  wrangler versions deploy "$VERSION_ID" --percentage 100 --yes
     11  wrangler deployments list  → summary, both ends of VERSION_ID printed
```

### Why each ordering constraint exists

- **2 before everything.** A missing token must cost 20 seconds, not a build and a sweep.
- **7 before 8.** Upload first is what gives a red gate something to look at. It is also literally
  what the ticket asks: *"it uploads a version, gates on the sweep, and promotes that same version."*
- **9 exists because 8 rebuilds.** `verify:mobile` starts with `npm run build`. The sha256 manifest
  taken at 6 and again at 9 is the evidence that the pages swept are the pages uploaded. Failing at 9
  is correct: it means the build is not reproducible and the promotion should not be trusted.
- **10 names `$VERSION_ID` explicitly** rather than promoting "the latest version". Promoting the
  latest is how a rebuild sneaks in.
- **11 prints the ID a second time** so the artifact can show both ends without trusting a variable.

### Failure semantics, written into the file

A comment block states plainly, where the next reader will be: **a red gate does not block trunk.**
Merges keep flowing. The previous version keeps serving. The rollback is
`wrangler versions deploy <previous-id> --percentage 100`, and the previous ID comes from
`wrangler deployments list`.

### Secret handling

`CLOUDFLARE_API_TOKEN` is read once into job-level `env` and never echoed, never passed as a CLI
flag, never written to `$GITHUB_ENV` or the step summary. `wrangler` reads it from the environment.
`CLOUDFLARE_ACCOUNT_ID` is a repository **variable**, not a secret — the account ID is not
sensitive and a variable prints legibly in logs when it is wrong.

## 3. `wrangler.jsonc`

One key and a five-line comment, above the existing `assets` block:

```jsonc
  // A `routes` block turns `workers_dev` off, and `preview_urls` follows `workers_dev` unless it
  // is said out loud — so without this line `wrangler versions upload` returns a version ID and
  // no URL to look at. …
  "preview_urls": true,
```

The comment must carry the *unproven* half honestly: the key changed nothing at upload time, the
Worker's `previews_enabled` is false at the account level, and the flag exists here so that a
promotion cannot silently turn the operator's toggle back off. `assets`, `routes`, `name` and
`compatibility_date` are untouched.

## 4. `docs/gaps/README.md`

One entry appended to the live list (not to *"Recorded and closed"*), in the file's established
shape: bold claim, the `file:line` that proves it, the measurement or API response that settles it,
and the ticket or story that would meet it. It carries both halves from D5 — the scripts have no
base-URL path, and the preview URL does not yet exist — and says why the deployed artifact is the
better thing to sweep.

## 5. Ordering of the work

The order is forced by one thing: **the CI run is the long pole and everything about `CHROME_BIN`
and the wall clock is unknown until it finishes.**

1. `ci.yml` → commit → **push → dispatch → wait.** Everything else is written while it runs.
2. `wrangler.jsonc` (already proven as far as it can be) → commit.
3. `promote.yml` → `actionlint`/`--dry-run` as far as credentials allow → commit.
4. `docs/gaps/README.md` → commit.
5. Read the CI result; if Chrome failed, one contingency edit to `ci.yml` and dispatch again.
6. `npm run verify` locally, `git status` clean of ticket-owned paths.

## 6. Ownership boundary, restated

| path | owner | this ticket |
| --- | --- | --- |
| `package.json` | T-015-02 | **read only** — calls `verify`, `verify:mobile` by name |
| `scripts/**` | T-015-03 | **read only** — `CHROME_BIN` is set, not the code that reads it |
| `.github/workflows/**` | **T-015-04** | writes |
| `wrangler.jsonc` | **T-015-04** | writes |
| `docs/gaps/README.md` | shared, append-only in practice | appends one entry |
| ticket/story frontmatter | Lisa | never |
