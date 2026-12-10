# T-015-04 — Progress

Nine planned steps, all executed. Two of them returned an answer rather than a success, and both are
written down here with the command that produced them.

---

## Step 1 — `ci.yml`: header rewritten, `sweep` job added ✅

Commit `116f91d`. The `verify` job is **byte-identical**; stripping comments and blank lines from
both sides shows additions only:

```
$ git show HEAD~:.github/workflows/ci.yml | grep -v '^\s*#' | grep -v '^$' > /tmp/old.yml
$ grep -v '^\s*#' .github/workflows/ci.yml | grep -v '^$' > /tmp/new.yml
$ diff /tmp/old.yml /tmp/new.yml
17a18,36    (the whole sweep job, nothing else)
```

Parsed to confirm the shape:

```
jobs: ["verify", "sweep"]
on: {"pull_request"=>nil, "workflow_dispatch"=>nil}
sweep env: {"CHROME_BIN"=>"/usr/bin/google-chrome"}
sweep timeout: 30
verify steps: ["actions/checkout@v7", "actions/setup-node@v7", "npm ci", "npm run verify"]
```

## Step 2 — pushed ✅

```
$ git push origin ship-the-season
   5e85ebf..116f91d  ship-the-season -> ship-the-season
```

Fast-forward onto an already-tracked branch. **No branch created** — no `staging`, no release
branch, no version branch, at any point in this ticket.

## Step 3 — the real CI run ✅ **and this is the ticket's centre**

```
$ gh workflow run ci.yml --ref ship-the-season
https://github.com/johnhkchen/tabular-recipes/actions/runs/31281919072
```

### The sweep job: **green**

**Run URL:** https://github.com/johnhkchen/tabular-recipes/actions/runs/31281919072

| step | conclusion | wall clock |
| --- | --- | ---: |
| Set up job | success | 1s |
| `actions/checkout@v7` | success | 2s |
| `actions/setup-node@v7` | success | 6s |
| `npm ci` | success | 9s |
| **Say which browser this is** | **success** | **2s** |
| **The sweep** (`npm run verify:mobile`) | **success** | **395s** |
| post-steps | success | 4s |
| **job total** | **success** | **422s — 7m02s** (22:32:20Z → 22:39:22Z) |

### The browser was found, not assumed

The step exists precisely so this line is in the log rather than in someone's head:

```
sweep  Say which browser this is …  Google Chrome 150.0.7871.128
```

`/usr/bin/google-chrome` is executable on `ubuntu-latest` and reports its version. `test -x` passed
and `--version` printed. **Neither the path nor the sandbox needed a contingency** — plan
contingency 3a (`kernel.apparmor_restrict_unprivileged_userns`) was never applied, and 3b (wrong
path) never fired. Chrome reported a debugging port on the first attempt; `browser.mjs:135`'s
*"Chrome never reported a debugging port"* does not appear in 2,077 lines of log.

### What the sweep actually said

```
2130 page views at 375px, 390px, 768px — nothing scrolls sideways.
2130 page views at 375px, 390px, 768px — everything a thumb has to hit is 44px, the table says
  when it continues, and the pinned column stays below 44rem.
```

**4,260 page views. Both sweeps green. The first time either has run on anything but a laptop.**

### The second saving, measured at zero

```
$ grep -c "changed while" ci.log
0
```

**The build-moved guard did not trip once.** That is the ticket's larger and less obvious claim,
and it comes back exactly as predicted: a runner has nothing else writing `dist/`. Against a branch
where `docs/knowledge/what-the-checks-cost.md` counts **fourteen** shared-`dist` aborts, and where
T-015-02 and T-015-03 both failed to land a single complete `verify:mobile` for this reason, one
dispatch produced a complete run on the first try.

### The runner is about twice as slow as the laptop, and that is fine

T-015-03 measured the sweep pair at **204.24s** locally (on a Mac at load 3.9–19.1). The same pair
plus an `astro build` took **395s** on a 4-core `ubuntu-latest`. Roughly 2×. Worth stating so nobody
quotes the laptop number as a CI expectation.

## Step 3 (continued) — the `verify` job failed, for a reason outside this ticket ❌

| job | conclusion | wall clock |
| --- | --- | ---: |
| `verify` | **failure** | 35s |

```
verify  Run npm run verify   × cannot say most often about the sink, least often about the clock
                             AssertionError: expected 354 to be greater than 416
                             src/components/dials.test.ts:376
```

Reproduced locally, exit code read from the command with no pipeline:

```
$ npm run verify > verify.txt 2>&1 ; echo "VERIFY_EXIT=$?"
VERIFY_EXIT=1
   Test Files  1 failed | 21 passed (22)
        Tests  1 failed | 1249 passed (1250)
```

**Cause, and it is not this ticket.** `dials.test.ts:376` asserts that *fewer* recipes can answer
the sink dial than the standing dial. S-016 is currently filling washing-up in across the whole
collection — `git log -- recipes/` on this branch reads *"Say what the last twenty-nine leave in the
sink"*, *"Say what the doughs and flatbreads leave in the sink"*, *"Say what the custards and
puddings leave in the sink"* — which inverts the count the test pins. It is red on `HEAD` with or
without this ticket's four commits, and `src/` and `recipes/` are not this ticket's to touch.

Still red after `0eb0d11 Complete T-016-03` landed:

```
$ npx vitest run src/components/dials.test.ts ; echo "DIALS_EXIT=$?"
DIALS_EXIT=1     Tests  1 failed | 41 passed (42)
```

**This is the one acceptance criterion this attempt does not meet, and it cannot meet it from
inside its ownership.** Recorded rather than worked around.

## Step 4 — `wrangler.jsonc` ✅

Commit `80cd32b`. One key, `"preview_urls": true`, and a comment that carries the finding rather
than a claim. Design D0 has the four experiments; the short form:

| probe | result |
| --- | --- |
| `versions upload` with config as-was | `Worker Version ID: 3590c026-42b2-4c93-bb83-3244690c500a`, exit 0, **no preview URL** |
| `versions upload` with `preview_urls: true` | `Worker Version ID: 1530e8ee-2e41-4537-95a5-4cfb613f43f6`, **still no URL** |
| `curl https://1530e8ee-tabular-recipes.john-hk-chen.workers.dev/` | `404`, 17 bytes, `error code: 1042` — no Worker on this hostname |
| `GET …/workers/scripts/tabular-recipes/subdomain` | `{"enabled": false, "previews_enabled": false}` |
| `PATCH … {"previews_enabled":true}` | `10405 Method not allowed for this authentication scheme` |

Validated after editing:

```
$ npx wrangler versions upload --dry-run
Total Upload: 0.31 KiB / gzip: 0.22 KiB
--dry-run: exiting now.
```

**And the thing the promotion actually rests on, measured:** two versions were uploaded and
**traffic did not move.** `wrangler deployments list` still shows
`772a2294-9d46-4719-bbd8-f531f790dd17` at 100%, and `curl -o /dev/null -w '%{http_code}'
https://recipes.b28.dev/` returns `200`. Upload-without-deploy is now an observed property of this
Worker, not a documented one.

## Step 5 — `promote.yml` ✅ written, and proved to be unable to publish

Commit `34920f8`. Thirteen steps, one job, `workflow_dispatch` only, `push:` present but commented
with the two operator preconditions beside it.

**Three proofs, and the second is the important one:**

1. **YAML parses**, thirteen steps in the planned order, and `secrets` appears in **no** `if:`
   anywhere (`d.to_s.scan(/if:.*secrets/)` → `[]`). GitHub's `secrets` context is unavailable in
   `if:` at both job and step level; the guard is job-level `env` plus a shell test, which is the
   only shape that works.
2. **It cannot be triggered at all right now:**

   ```
   $ gh workflow run promote.yml --ref ship-the-season
   HTTP 404: workflow promote.yml not found on the default branch
   ```

   `workflow_dispatch` requires the file on the default branch. So the deploy path is inert twice
   over — no trigger reaches it, and if one did, step 1 refuses.
3. **The refusal step's script, run with the variable unset:**

   ```
   $ env -u CLOUDFLARE_API_TOKEN bash -c '<the step, verbatim>' ; echo "REFUSAL_EXIT=$?"
   ::error::No CLOUDFLARE_API_TOKEN. Nothing was built, uploaded or deployed.
   Add the repository secret CLOUDFLARE_API_TOKEN (Workers Scripts:Edit), then
   disconnect Cloudflare's Git integration so two systems are not both deploying.
   REFUSAL_EXIT=1
   ```

   A failure, not a skip. A skipped job reads green, and a deploy path that reads green without
   deploying is worse than one that stops.

**Push-to-`main` is untouched.** `promote.yml` has no `push` trigger, `ci.yml` still has none, and
Cloudflare's Git integration still builds and deploys on push to `main` exactly as it did this
morning.

**Not proved, and it cannot be:** steps 5-13 — build, fingerprint, upload, sweep, compare, promote.
No token exists. Their correctness rests on the measured upload behaviour above and on
`wrangler versions deploy --version-id … --percentage 100 --yes`, whose flags were read from
`npx wrangler versions deploy --help` on the pinned 4.118.0 rather than from memory.

## Step 6 — `docs/gaps/README.md` ✅

Commit `2681243`, `+40` lines, one file, additions only, placed in the live list above *"Recorded and
closed"*. Title: **"The sweep checks a local copy of the site, not the site."** It carries both
blockers — no base-URL path through either checker (`browser.mjs:64-79`, `:82-90`), and the preview
URL that does not exist (`previews_enabled: false`, `10405`) — and says why the deployed artifact is
strictly better to sweep: `html_handling`, `not_found_handling`, Cloudflare's asset serving and its
caching all sit between `dist/` and a reader, and the sweep has never looked through any of them.
**Recorded, not built.**

## Step 7 — the wall clock, and the decision ✅

**The sweep job is 422s. Seven minutes and two seconds.**

**Decision: it stays on the pull-request path.** Three reasons, in order of weight:

1. **It is parallel, so it costs seven minutes, not seven-plus.** `verify` is a sibling job and
   answered in 35s. A pull request gets its recipe verdict in half a minute and its layout verdict
   at seven, and neither waits for the other. Had this been a step inside `verify`, the cheap answer
   would now cost seven minutes too — which is D1's whole argument, and the run confirms the shape.
2. **The repository is PUBLIC** (`gh repo view --json visibility` → `PUBLIC`), so GitHub-hosted
   runner minutes are free. The ticket's *"fifteen minutes of runner time per pull request is real"*
   is real as **latency**, and the latency turned out to be seven minutes, not fifteen — T-015-03's
   71.5% cut is why.
3. **Before merge is where a layout fault is cheapest to fix.** Moving it post-merge would mean the
   first person to learn that `cornbread-dressing` sits 1px past the edge is a reader.

**The condition under which this decision should be revisited, stated so it is not folklore:** if
the sweep job passes roughly ten minutes, or if pull-request volume makes the runner a queue, move
the `sweep` job's trigger to `workflow_dispatch` only and let the promotion gate carry it. That is a
two-line edit precisely because the sweep is a job and not a step.

## Step 8 — the local gate ❌ (step 3's failure, restated)

`npm run verify` → **exit 1**, `src/components/dials.test.ts`. Same cause as step 3. Not this
ticket's to fix.

`npm run verify:mobile` was **not** attempted locally, deliberately. Three peers are building
`dist/` on this branch; T-015-02 and T-015-03 each failed to complete one for exactly that reason,
and fourteen such aborts are already counted in `docs/knowledge/what-the-checks-cost.md`. **The CI
run in step 3 is strictly better evidence** — same command, same widths, 4,260 page views, and a
guard that did not trip — and it is the evidence the ticket asked for.

## Step 9 — Review

`review.md` and `review-disposition.json` next, then `lisa check-disposition T-015-04`.

---

## Commits, and the paths each one touched

| commit | path | |
| --- | --- | --- |
| `116f91d` | `.github/workflows/ci.yml` | the sweep job, the rewritten header |
| `80cd32b` | `wrangler.jsonc` | `preview_urls: true` and the finding behind it |
| `34920f8` | `.github/workflows/promote.yml` | new, dispatch-only, cannot publish |
| `2681243` | `docs/gaps/README.md` | one entry, +40 lines |

All four through `lisa commit-ticket` with exact `--include` paths. No ordinary `git add`, no
`git add -A`, no ordinary `git commit`. Nothing under `scripts/`, nothing in `package.json`, no
ticket or story frontmatter, no new branch.

## Two side effects worth a reviewer's attention

1. **Two versions were uploaded to the live Cloudflare account** — `3590c026…` (tag
   `t-015-04-probe`) and `1530e8ee…` (tag `t-015-04-probe-2`) — to establish what `versions upload`
   does. Neither is deployed; `772a2294…` is still live at 100% and `recipes.b28.dev` answers 200.
   They can be left alone; Cloudflare keeps the last 100 versions and undeployed ones cost nothing.
2. **`git push` carried 29 sibling commits** along with this ticket's. The branch was already
   tracked and 30 ahead; the push was a fast-forward. There was no way to reach a real GitHub run
   without it, and the ticket forbids a local simulation.
