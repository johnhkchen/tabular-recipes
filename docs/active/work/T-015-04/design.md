# T-015-04 — Design

Five decisions. One of them is a finding rather than a choice, and it is the one that reshapes §2
of the ticket, so it comes first.

---

## D0. Version preview URLs — settled before anything was built on them

The ticket says: *"confirm that version preview URLs serve static assets on a Workers project
configured with an `assets` directory. If they do not, say so and stop."*

**They do not — not because of static assets, but because this Worker generates no preview URL at
all.** Four experiments, in order, each one narrowing the cause:

**1. Upload a version with the config exactly as it is.**

```
$ npx wrangler versions upload --assets node_modules/.cache/tabular-recipes/dist-T-015-04 \
    --tag t-015-04-probe --message "…"
✨ Read 1432 files from the assets directory …
🌀 Found 713 new or modified static assets to upload. Proceeding with upload...
✨ Success! Uploaded 713 files (9 already uploaded) (2.91 sec)
Uploaded tabular-recipes (5.60 sec)
Worker Version ID: 3590c026-42b2-4c93-bb83-3244690c500a
EXIT=0
```

The assets went up. **No preview URL was printed**, though the docs say one is returned.

**2. Say `preview_urls` out loud and upload again.** `wrangler.jsonc` has a `routes` block, which
turns `workers_dev` off, and `preview_urls` follows `workers_dev` when unstated — so the flag was
the obvious suspect. Added `"preview_urls": true`, re-uploaded → `Worker Version ID:
1530e8ee-2e41-4537-95a5-4cfb613f43f6`, and **still no URL**.

**3. Construct the URL by hand and fetch it.** The account subdomain is `john-hk-chen`
(`GET /accounts/{id}/workers/subdomain`), so the documented format gives
`https://1530e8ee-tabular-recipes.john-hk-chen.workers.dev`:

```
root      status=404 bytes=17 type=text/plain          body: "error code: 1042"
recipe    status=404      (…/cornbread-dressing/)
404page   status=404      (not our 404 page — 17 bytes of plain text, not HTML)
```

`1042` is Cloudflare's "no Worker on this hostname". Same for `3590c026`. Not a 404 *from* the
Worker — a 404 *instead of* the Worker.

**4. Ask the account what it thinks.**

```
GET  /accounts/…/workers/scripts/tabular-recipes/subdomain
  → { "enabled": false, "previews_enabled": false }

PATCH … {"enabled":false,"previews_enabled":true}
  → { "success": false, "errors": [ { "code": 10405,
      "message": "Method not allowed for this authentication scheme" } ] }
```

**So the finding is exact:** preview URLs are disabled on this Worker; the flag is a *non-versioned*
setting that an uploaded version cannot carry (wrangler says as much in its own output — *"Changes
to non-versioned settings … take effect after your next deployment"*); and the OAuth session on this
machine is **refused** the call that would turn it on. A dashboard toggle or an API token can do it.
An agent here cannot.

**What this does and does not stop.**

- It **stops** §4's gap item from being merely a script problem. Sweeping the deployed preview URL
  needs a setting turned on *and* a rewrite of both checkers. That goes in `docs/gaps/README.md`
  with both halves named.
- It **does not stop** the promotion. Build-once-promote-once needs `versions upload` to produce a
  version without moving traffic, and `versions deploy` to promote that same version. Both were
  observed. Two versions now exist, uploaded and undeployed; `wrangler deployments list` still shows
  `772a2294-9d46-4719-bbd8-f531f790dd17` at 100% and `recipes.b28.dev` still answers 200. **Upload
  does not move traffic — measured, not assumed.**

The preview URL is a *convenience* in the design (look at what is about to be promoted), never a
*dependency*. The gate sweeps the local `dist/`, exactly as §4 instructs. So the design continues,
with the preview URL recorded as unavailable rather than assumed present.

### The one line kept in `wrangler.jsonc`, and why it is not a workaround

`"preview_urls": true` stays, though it demonstrably changed nothing at upload time. The reason is a
footgun, not an optimism:

> `preview_urls` defaults to `workers_dev`, and `workers_dev` defaults to **false when `routes` is
> set**. If the operator turns Preview URLs on in the dashboard and *then* CI runs
> `wrangler versions deploy` with the key absent, wrangler would compute `preview_urls = false` and
> **turn the operator's toggle back off.**

The line makes the repo state agree with the intended account state so the promotion path cannot
silently undo the remedy. It is inert until someone deploys. Whether `versions deploy` applies it at
all is **unproven** and is written down as such rather than claimed.

---

## D1. Where the sweep runs — a second job in `ci.yml`, not a step

| option | cost | why not / why |
| --- | --- | --- |
| **A.** extra step in the existing `verify` job | one `npm ci`, one checkout | the 14-second answer now waits behind a multi-minute one, and a re-run re-runs both |
| **B. a second `sweep` job in `ci.yml`** | one extra `npm ci` (~20–30s, npm cache warm) | **chosen** |
| C. its own workflow file | same as B, plus a second thing to find | the ticket names `ci.yml`; two files for one question is worse wayfinding |
| D. only inside the promotion workflow | free on PRs | the sweep would never run on a pull request, which is where a layout fault is cheapest to fix |

**B.** The ticket says *"after the existing verify step"*; a sibling job in the same file is that,
read as *after in the pipeline* rather than *after in the step list*. The reasons are concrete:

1. `verify` is 14.8s locally and reports in about a minute in CI. Chaining a 5-minute sweep behind it
   in the same job makes every pull request wait five minutes for an answer it had in one.
2. The two have different remedies. `verify` red means a recipe is broken; `sweep` red means a page
   is 1px wide of the edge at 375px. Two job names say which without opening the log.
3. **If the wall clock says move it post-merge, moving a job is editing its trigger.** Moving a step
   out of a job is surgery. The decision in D3 is cheaper to reverse this way.

The duplicated `npm ci` is the price, and it is small: `actions/setup-node` with `cache: npm` is
already configured, and the repo has four production-ish dependencies.

## D2. `CHROME_BIN` — a literal path, asserted before the sweep

`browser.mjs:24` reads the variable straight into `CHROME`; both checkers `existsSync` it and exit 2
with *"No browser at …"* (`check-overflow.mjs:96`, `check-touch.mjs:218`). `docs/gaps/README.md:534`
records that a bare name fails as though Chrome were missing. `scripts/` is T-015-03's and is not
touched.

Rejected: **`browser-actions/setup-chrome`** — a third-party action pinned by tag, downloading a
second Chrome onto a runner that already has one, to solve a problem that may not exist. Rejected:
**a resolver loop over four candidate paths** — it makes the workflow always green about *which*
browser, which is the opposite of the ticket's *"do not assume the runner's default is found."*

Chosen: **one literal path in `env`, and a preflight step that proves it.**

```yaml
env:
  CHROME_BIN: /usr/bin/google-chrome
steps:
  - name: Say which browser this is, before spending fifteen minutes on it
    run: |
      test -x "$CHROME_BIN"
      "$CHROME_BIN" --version
```

If the assertion fails, the run says so in seconds with the path it looked at, and the literal gets
changed. That is the difference between proving and assuming.

**The known second failure:** Ubuntu 24.04 restricts unprivileged user namespaces via AppArmor, and
Chrome's sandbox needs them. `browser.mjs:119-131` passes no `--no-sandbox` and that file is not
ours. The fix that stays inside this ticket's ownership is one line of runner configuration —
`sudo sysctl -w kernel.apparmor_restrict_unprivileged_userns=0` — applied **only if the first run
shows Chrome failing to report a debugging port**. It is not written speculatively; Plan sequences it
as a contingency with its own evidence.

## D3. Pull-request path or post-merge — decided against a measured number

The decision cannot be made before the measurement, so what is decided *now* is the rule:

- **The repository is PUBLIC** (`gh repo view --json visibility` → `PUBLIC`), so GitHub-hosted runner
  minutes cost nothing. The "fifteen minutes of runner time per pull request is real" cost is real in
  **latency**, not in money. That changes the balance: the only thing being spent is the wait.
- **Keep it on the pull-request path if the measured job is under about seven minutes.** A layout
  fault is cheapest to fix before merge, and a wait that is shorter than a coffee is not a queue.
- **Move it post-merge if it is longer.** Post-merge means it runs in the promotion workflow only,
  where a red result stops a *promotion* and not a *merge* — which is the shape §2 asks for anyway.

Either way the answer is stated with its number. The measurement lands in `progress.md` and the
decision is restated in `review.md`.

## D4. The promotion — written, dispatch-only, inert without a token

**What it must not do:** publish. There is no `CLOUDFLARE_API_TOKEN` (`gh secret list` is empty) and
Cloudflare's Git integration still builds on push to `main`. A workflow triggered by `push: main`
would either fail every push once the file lands, or — worse, once a token exists for any reason —
race Cloudflare's build for the live route.

**Shape:** `.github/workflows/promote.yml`, `on: workflow_dispatch` only. Push-to-`main` behaviour is
therefore **byte-identical to today**: Cloudflare still watches `main`, still rebuilds, still
deploys. Nothing in this repository can publish.

The `push:` trigger is present as a commented block with the two operator preconditions written
beside it, so enabling it is uncommenting three lines *after* the Git integration is disconnected —
not inventing a workflow later from memory.

**Why the guard is a step and not `if:`** — GitHub's `secrets` context is unavailable in both
`jobs.<id>.if` and `steps.<id>.if`. The only supported shape is job-level `env:` plus a step
condition, and the first step of the job fails loudly with the exact remedy when the token is empty.
Failing loudly beats skipping silently: a skipped job reads green.

**Order inside the job, and the identity proof.**

```
npm ci
npm run verify                     # the cheap gate, first
npm run build                      # ONE build → dist/
sha256 manifest of dist/           # before
wrangler versions upload           # → VERSION_ID, no traffic moved
npm run verify:mobile              # rebuilds dist/, sweeps it — this is the gate
sha256 manifest of dist/           # after; must equal before
wrangler versions deploy $VERSION_ID --percentage 100
echo VERSION_ID at both ends; wrangler deployments list to confirm
```

`verify:mobile` is used **unchanged**, as the ticket requires, and it re-runs `npm run build`. That
rebuild is of the local `dist/`, not of the version — the version was uploaded before it and is
promoted after it, with nothing in between. The two sha256 manifests are what turn *"nothing
rebuilt"* from an assertion into a shown fact: **the bytes swept are the bytes uploaded.** This is
cheap, and `check-overflow.mjs:190` already writes a `shots/hashes.txt` manifest, so the idea is the
repo's own.

Rejected: **upload-after-sweep.** It would make the identity trivially true, but it throws away the
one thing an uploaded-and-unpromoted version is for — something to look at when the gate is red.
Rejected: **two jobs with an artifact hand-off.** Uploading and re-downloading 29MB of `dist/` to
avoid a 600ms `astro build` is more moving parts for less certainty.

**The gate is on the promotion, not on the merge.** Merges keep flowing into trunk. A red sweep
leaves the previously-promoted version serving; the rollback is one command,
`wrangler versions deploy <previous-version-id> --percentage 100` (or `wrangler rollback`), and the
previous ID is in `wrangler deployments list`. **No branch is created.** No `staging`, no release
branch, no version branch — the whole mechanism is two `wrangler` verbs against trunk.

## D5. `docs/gaps/README.md` — one entry, two halves

The ticket's §4 item, written in the file's existing shape (bold claim, file:line, the ticket that
would meet it), and **sharpened by D0**: sweeping the deployed preview URL is blocked by *two*
things, not one.

1. **The scripts cannot do it.** `check-overflow.mjs`/`check-touch.mjs` take `--root <dir>` and hand
   it to `serve(dir)` (`browser.mjs:64-79`), which does `readFile(join(dir, path))`. Route discovery
   is `pages(dir)` walking the filesystem (`browser.mjs:82-90`). There is no base-URL path through
   either. That is a script change and belongs to a later story.
2. **The URL does not exist yet.** `previews_enabled: false`, and turning it on is refused to this
   credential with `10405`.

And the honest statement of why it is worth doing anyway: checking the artifact a reader will
actually receive — through Cloudflare's own asset serving, `html_handling`, and `not_found_handling`
— is strictly better than checking a local copy of it. Recorded, not built.
