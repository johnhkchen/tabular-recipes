# T-015-04 — Research

What exists today, where the two boundaries of this ticket actually sit, and which questions the
ticket names that this attempt can still only ask rather than answer.

## 1. The two files this ticket owns

### `.github/workflows/ci.yml` (37 lines, one job)

```yaml
name: Check
on:
  pull_request:
  workflow_dispatch:
permissions:
  contents: read
jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with: { node-version-file: .node-version, cache: npm }
      - run: npm ci
      - run: npm run verify
```

Its header comment is a decision, not decoration: *"Deliberately not run on push to main: Cloudflare
already runs verify there, and its run is the one that can actually stop a bad recipe from
shipping."* That sentence is the exact thing §2 of the ticket overturns — it is true only while
Cloudflare owns the build.

`workflow_dispatch` is present **and the same workflow with the same trigger exists on `main`**
(`git show main:.github/workflows/ci.yml`). That matters: GitHub only offers manual dispatch for
workflows present on the default branch, and dispatch then runs the file **as it stands on the
chosen `--ref`**. So this attempt can get a real green run on a feature branch without opening a
pull request.

### `wrangler.jsonc` (30 lines, no `main`)

```jsonc
{ "name": "tabular-recipes",
  "compatibility_date": "2026-07-31",
  "assets": { "directory": "./dist", "html_handling": "force-trailing-slash",
              "not_found_handling": "404-page" },
  "routes": [ { "pattern": "recipes.b28.dev", "custom_domain": true } ] }
```

An assets-only Worker: no `main`, no adapter, no server. Two keys are **absent and load-bearing by
their absence** — `workers_dev` and `preview_urls`. Wrangler's documented default is
`preview_urls = workers_dev`, and `workers_dev` defaults on, so version preview URLs should already
be generated. Nothing in the repo has ever exercised one.

## 2. What runs where, today

| Trigger | Runs | Can it stop a deploy? |
| --- | --- | --- |
| pull request → GitHub Actions | `npm run verify` (14.8s) | yes, before merge |
| push to `main` → Cloudflare | `npm run verify`, then Cloudflare's own build | yes, at deploy time |
| nothing | `npm run verify:mobile` | — |

`README.md:308-312`: *"Cloudflare watches `main` and rebuilds on every push … The build command is
`npm run verify`."* `wrangler deployments list` corroborates it — the merge of PR #1 landed
`2026-08-08T01:43Z` and version `8cba7901…` was created `2026-08-08T01:44:01Z`, one minute later,
with no GitHub run in between (`gh run list` shows no `main` push run since 2026-07-31). Source
reads `Unknown (deployment)`, which is what the dashboard/Git-integration path reports.

The account has **five** versions and the live one is `772a2294-9d46-4719-bbd8-f531f790dd17`
(deployed `2026-08-08T21:30:49Z`, 100%). So the version machinery is already in use on this Worker;
what has never happened is *uploading a version without deploying it*.

## 3. The commands T-015-02 and T-015-03 left behind

`package.json` is **not** this ticket's to edit. Four names exist and this ticket must use them
unchanged:

| name | what it does | measured |
| --- | --- | --- |
| `verify` | check → recipes → vitest → astro build → check-menus | 14.80s (S-015), 6.4s (T-015-03) |
| `verify:mobile` | `npm run build` → `check-overflow --width 375,390,768` → `check-touch` | 918s before T-015-03; the two sweeps alone are now **204.24s** |
| `verify:quick` | changed-recipe check → isolated build → vitest | ~2.9s |
| `verify:mobile:isolated` | same sweeps against `node_modules/.cache/…/dist-$LISA_TICKET_ID` | same 204s, own directory |

T-015-03 cut the sweep pair **715.76s → 204.24s (−71.5%)** with byte-identical verdicts over 2,130
pages per side. Its own review is candid that `npm run verify:mobile` — the chained form — **never
completed once on this branch**: two attempts aborted at 41.2s and 41.4s because a peer rebuilt
`dist/` underneath them, and `docs/knowledge/what-the-checks-cost.md` counts fourteen such aborts
branch-wide. T-015-02's review records the same gap.

**That is the ticket's second saving, stated from the other side.** The guard is not noise; it is
correct, and it fires because `dist/` is shared. A CI runner has exactly one process writing
`dist/`, so the condition cannot arise. The phrase *"dist/ changed while this was reading it"*
appears in 12 work artifacts across 9 tickets; on a runner it should appear zero times.

## 4. `CHROME_BIN`, precisely

`scripts/browser.mjs:23-24`:

```js
export const CHROME =
  process.env.CHROME_BIN ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
```

The default is a macOS path. Both checkers gate on it before doing anything:

- `scripts/check-overflow.mjs:96-99`
- `scripts/check-touch.mjs:218-221`

```js
if (!existsSync(CHROME)) {
  console.error(`No browser at ${CHROME}. Set CHROME_BIN to one, or install Chrome.`);
  console.error(BY_HAND);
  process.exit(2);
}
```

`docs/gaps/README.md:534-540` records the trap and names this ticket as the one that meets it:
`CHROME_BIN=chromium` is a perfectly good `spawn()` target — `spawn` searches `PATH` — but
`existsSync('chromium')` is false, so it exits 2 with *"No browser at chromium"*, which reads like a
missing install rather than an unresolved name.

So on a runner the value must be an **absolute path that exists on that runner's filesystem**. The
`ubuntu-latest` image is widely documented to ship Google Chrome, Chromium, Firefox and Edge, but
"widely documented" is exactly what this ticket forbids relying on. `spawn` also needs the file to
be executable, and `launch()` (`browser.mjs:117-148`) needs it to print a `ws://` debugging URL to
stderr within 20s under `--headless=new --no-sandbox`-less flags — **there is no `--no-sandbox` in
the flag list**, which is the classic way a Chrome that exists still fails to start in a container.
On GitHub's runners the job user is not root, so the sandbox should work; that is an assumption to
test, not to assert.

Second-order: `mkdtemp` profiles at `browser.mjs:118` are never removed. Irrelevant on a throwaway
runner, already recorded in `docs/gaps/README.md`.

## 5. `wrangler versions upload` / `deploy` — what is established and what is not

`npx wrangler versions upload --help` on the pinned **4.118.0** (devDependency, so CI gets the same
one) says in its own words:

```
wrangler versions upload [path]
  Uploads your Worker code and config as a new Version
POSITIONALS
  path  The path to an entry point for your Worker or a directory of static assets
OPTIONS
  --assets          Static assets to be served. Replaces Workers Sites.
  --preview-alias   Name of an alias for this Worker version
  --tag, --message, --dry-run, --strict …
```

So the installed CLI states that a version carries static assets. The docs add:

- *"Every time you create a new version of your Worker, a unique static version preview URL is
  generated automatically."*
- *"The `wrangler versions upload` command uploads a new version of your Worker and returns a
  preview URL for each version uploaded."* Minimum Wrangler 3.74.0; we run 4.118.0.
- Format `<VERSION_PREFIX|ALIAS>-<WORKER_NAME>.<SUBDOMAIN>.workers.dev`.
- The four stated limitations are Durable Objects, Workers for Platforms user Workers, non-
  `workers.dev` subdomains, and no logs. **Static assets are not among them.**
- `wrangler versions deploy` takes `--version-id` and `--percentage`, and *"deploys a previously
  created version"* — no build step in its description.

**What is not established:** none of those sentences says *the assets are served on the preview
URL*, and absence from a limitations list is not a promise. The ticket asks this be *confirmed*, and
the only confirmation that counts is uploading a version and fetching a page from its preview URL.
That is doable from this machine: `wrangler whoami` reports an OAuth token for
`john.hk.chen@gmail.com`, account `caaec605822549aee441310a1c77bb43`, with `workers (write)` and
`workers_scripts (write)`. **An upload does not move traffic**, so it is a read-shaped experiment
with a write-shaped API call.

## 6. Credentials — the hard boundary

```
$ gh secret list      → (empty)
$ gh variable list    → (empty)
```

**There is no `CLOUDFLARE_API_TOKEN` and no account-ID variable in the repository.** Local
`wrangler` runs on a personal OAuth token in
`~/Library/Preferences/.wrangler/config/default.toml`, which cannot and must not be moved into CI.

Three things an agent cannot do, exactly as §3 of the ticket says:

1. create the `CLOUDFLARE_API_TOKEN` repository secret,
2. supply the account ID (known, `caaec605…`, but putting it in a workflow without the token buys
   nothing),
3. disconnect Cloudflare's Git integration so two systems are not both deploying.

Point 3 is the sharp one. If a promotion workflow starts uploading and promoting on push to `main`
**while** Cloudflare still rebuilds on push to `main`, both publish, and which one wins is a race.
That is the failure mode behind *"do not leave a half-wired deploy path that could publish."*

Mechanically relevant: GitHub's `secrets` context is **not available** in `jobs.<id>.if` or
`steps.<id>.if`. The only supported way to branch on a secret's presence is to lift it into `env` at
job level and test `env.…` in a step condition. Any "inert until the operator acts" design has to go
through that shape.

## 7. `docs/gaps/README.md`

53KB, sectioned, ending in *"Recorded and closed"*. The live entries carry a consistent shape: a
bold claim sentence, the file:line that proves it, the measured ceiling where one exists, and the
ticket that would meet it. T-015-03 added three entries here at `:525-560` and the file is the
natural home for the ticket's §4 item — sweeping the deployed preview URL instead of a local
`dist/`.

The technical fact behind that item, verified in source: `check-overflow.mjs` and `check-touch.mjs`
take `--root <dir>` and hand it to `serve(dir)` (`browser.mjs:64-79`), which reads files off disk
with `readFile(join(dir, path))`. Neither script has any notion of a base URL, and `pages(dir)`
enumerates routes by walking the directory. Pointing them at a deployed origin is not a flag; it is
a different program. **`check-overflow.mjs:190` also writes `shots/hashes.txt`**, a per-page manifest
— which incidentally gives a cheap way to prove two builds are the same bytes.

## 8. State of the tree, and how a run gets to GitHub

Branch `ship-the-season`, **30 commits ahead of `origin/ship-the-season`**. PR #1 (*"Put seven
stories of work online"*) is **MERGED**; `origin/main` is at `1885638`, the merge commit. So there
is currently **no open pull request** — `on: pull_request` will not fire for anything this attempt
does, and `gh workflow run ci.yml --ref ship-the-season` is the route to a real run. Getting there
requires pushing the branch, which pushes 29 sibling commits along with it; the branch is shared and
already tracked, so this is a fast-forward, not a novel act.

Three other agents are working this branch concurrently (T-015-05, T-015-06, T-016-*), which is
precisely why `dist/` keeps moving under local sweeps and why the isolated build directory exists.

## 9. Assumptions and constraints carried into Design

1. **Ownership is narrow.** `.github/workflows/**`, `wrangler.jsonc`, `docs/gaps/README.md`,
   `docs/active/work/T-015-04/**`. `package.json` and `scripts/**` are other tickets' and stay byte-
   identical.
2. **A local simulation is not evidence.** `act` or a shell transcript does not satisfy criterion 1;
   only a GitHub run URL does.
3. **The sweep's cost is now ~204s of sweeping plus a build**, not 918s — but that is a Mac under
   load at 3.9–19.1. Runner numbers are unknown and must be measured, not scaled.
4. **A red gate must never block trunk.** The gate belongs on promotion.
5. **No branch may be created.** No `staging`, no release branch, no version branch.
6. **The fallback is "leave it exactly as it is."** Cloudflare's push-to-`main` build is the
   currently-working publishing path; a blocked promotion means that path is untouched.
