# T-015-04 — Review

**The sweep has now run before something could ship, on a real GitHub runner, green, in seven
minutes — and the build-moved guard that cost eleven tickets their afternoons did not trip once.**

Run: https://github.com/johnhkchen/tabular-recipes/actions/runs/31281919072 · job `sweep` ·
**422s** · 4,260 page views · Chrome 150.0.7871.128 at `/usr/bin/google-chrome`.

The promotion is written and **cannot publish**. That is deliberate, it is proven twice over, and it
is why the disposition is `block` with `remedy_owner: "operator"`.

Two things a reader should know before the detail: `npm run verify` is red on this branch for a
reason this ticket does not own, and two probe versions were uploaded to the live Cloudflare account
without moving traffic.

---

## 1. What changed

Four commits, four files, all through `lisa commit-ticket` with exact `--include` paths.

| commit | file | |
| --- | --- | --- |
| `116f91d` | `.github/workflows/ci.yml` | **modified** — a `sweep` job beside `verify`, header rewritten |
| `80cd32b` | `wrangler.jsonc` | **modified** — `"preview_urls": true` and the finding behind it |
| `34920f8` | `.github/workflows/promote.yml` | **new** — build-once-promote-once, dispatch-only, inert |
| `2681243` | `docs/gaps/README.md` | **modified** — one entry, `+40` lines, additions only |

Nothing else. `package.json` (T-015-02) and `scripts/**` (T-015-03) are **untouched** — the sweep is
invoked as `npm run verify:mobile` by name, with no `--width`, no `--root`, no inlined `node
scripts/…`. No ticket or story frontmatter was edited. **No branch was created**: no `staging`, no
release branch, no version branch. `git status` shows no ticket-owned path staged, modified or
untracked.

### `ci.yml` — the `verify` job is byte-identical

Comment-stripped diff against `HEAD~`: `17a18,36` and nothing else. The cheap gate did not change,
and a reviewer should not have to wonder whether it did.

The new `sweep` job: `ubuntu-latest`, `timeout-minutes: 30`, job-level
`env.CHROME_BIN: /usr/bin/google-chrome`, then checkout / setup-node / `npm ci` / a browser
assertion / `npm run verify:mobile`. No `continue-on-error`, no `|| true`, no pipe — the exit code
comes from the command, which is the convention T-010-03 was lost to.

### `promote.yml` — the shape, in one glance

```
refuse without a token → checkout → node → npm ci → assert CHROME_BIN
→ npm run verify → npm run build  ←── the one build
→ sha256 fingerprint of dist/     ←── before
→ wrangler versions upload        ←── VERSION_ID captured; no traffic moves
→ npm run verify:mobile           ←── THE GATE
→ sha256 fingerprint again        ←── must equal before
→ wrangler versions deploy --version-id "$VERSION_ID" --percentage 100 --yes
→ print VERSION_ID again + wrangler deployments list
```

`verify:mobile` starts with `npm run build`, so `dist/` is written again between the upload and the
promotion. The two fingerprints are what turn *"nothing rebuilt"* into a shown fact rather than an
assertion: **if the bytes swept are not the bytes uploaded, the promotion does not happen.** The
version is named by ID at both ends — promoting "the latest" is exactly how a rebuild sneaks in.

## 2. Every acceptance criterion, against its evidence

| # | criterion | verdict |
| --: | --- | --- |
| 1 | `ci.yml` runs `verify:mobile`; a real GitHub run is green with URL and duration | **met** — run `31281919072`, job `sweep` **success**, **422s**, URL above |
| 2 | `CHROME_BIN` a literal path that exists; the artifact shows the browser being found | **met** — `/usr/bin/google-chrome`, `test -x` passed, log line `Google Chrome 150.0.7871.128` |
| 3 | CI wall clock reported, with a stated decision on PR path vs post-merge, and the reason | **met** — 422s; **stays on the pull-request path**; §3 below |
| 4 | whether version preview URLs serve static assets is established and stated | **met, and the answer is no** — §4 below, with all five commands |
| 5 | if wired: upload, gate, promote **that same version**, no rebuild between | **written, not executed** — §5 |
| 6 | the artifact states plainly that a red gate never blocks trunk, and names the rollback | **met** — §6, and it is in `promote.yml`'s own header |
| 7 | no branch created for staging | **met** — `git branch -a` unchanged; the mechanism is two wrangler verbs against trunk |
| 8 | if credentials block: `remedy_owner: operator`, one-sentence `ask`, exact `steps`, read-only `check`, push-to-`main` untouched | **met** — `review-disposition.json`; `promote.yml` has no `push` trigger |
| 9 | sweeping the deployed preview URL recorded in `docs/gaps/README.md`, not built | **met** — commit `2681243` |
| 10 | `npm run verify` passes | **NOT MET** — §7, and the cause is outside this ticket |
| 11 | only `.github/workflows/**`, `wrangler.jsonc`, `docs/gaps/README.md`, `docs/active/work/T-015-04/**` modified | **met** |

## 3. The wall clock, and the decision

**422 seconds. Seven minutes and two seconds.** The sweep step alone is 395s; `npm ci` and the
browser assertion are the other 27.

**It stays on the pull-request path.** Three reasons:

1. **It is a sibling job, so it costs seven minutes rather than seven-plus.** `verify` answered in
   35s in the same run, in parallel. A pull request gets its recipe verdict in half a minute and its
   layout verdict at seven, and neither waits for the other. This is the entire argument for making
   the sweep a job instead of a step, and the run is what shows the argument was right.
2. **The repository is PUBLIC**, so GitHub-hosted minutes are free. The ticket's *"fifteen minutes of
   runner time per pull request is real"* is real as **latency**, not as money — and the latency came
   in at seven minutes, not fifteen, because T-015-03 cut 71.5% off the sweep first.
3. **Before merge is where a layout fault is cheapest to fix.** Post-merge, the first person to
   learn a page scrolls sideways at 375px is a reader.

**Revisit it if** the job passes roughly ten minutes, or pull-request volume turns the runner into a
queue. Then move the `sweep` job's trigger to `workflow_dispatch` only and let the promotion gate
carry it — a two-line edit, and cheap *because* the sweep is a job.

**The runner is about twice as slow as the laptop.** T-015-03 measured the pair at 204.24s locally;
395s here, including an `astro build`. Nobody should quote the laptop number as a CI expectation.

## 4. Version preview URLs — established, and the answer is no

The ticket said to settle this before building on it. Five commands settled it:

| # | command | result |
| --: | --- | --- |
| 1 | `wrangler versions upload --assets …` (config as it was) | `Worker Version ID: 3590c026-…`, exit 0, **no preview URL printed** |
| 2 | same, with `"preview_urls": true` added | `Worker Version ID: 1530e8ee-…`, **still none** |
| 3 | `curl https://1530e8ee-tabular-recipes.john-hk-chen.workers.dev/` | `404`, 17 bytes, `error code: 1042` — no Worker on this hostname |
| 4 | `GET /accounts/…/workers/scripts/tabular-recipes/subdomain` | `{"enabled": false, "previews_enabled": false}` |
| 5 | `PATCH …` the same, `{"previews_enabled": true}` | `10405 Method not allowed for this authentication scheme` |

So: **this Worker generates no version preview URL at all**, the flag is a non-versioned setting an
uploaded version cannot carry, and a wrangler OAuth session is refused the call that would turn it
on. It needs the dashboard or an API token — a person.

**What that stops and what it does not.** It stops the §4 gap item from being merely a script
problem, and that is now written into `docs/gaps/README.md` with both halves. It does **not** stop
the promotion: build-once-promote-once needs `versions upload` to produce a version without moving
traffic, and that was **observed, not assumed** — two versions uploaded, `wrangler deployments list`
still showing `772a2294-…` at 100%, `recipes.b28.dev` still answering 200. The preview URL is a
convenience in this design (something to look at when the gate is red), never a dependency; the gate
sweeps the local `dist/`, exactly as the ticket instructs.

**Why `"preview_urls": true` stays** even though it demonstrably changed nothing. `preview_urls`
follows `workers_dev`, and a `routes` block turns `workers_dev` off. So once someone turns Preview
URLs on, a `wrangler versions deploy` run with the key **absent** would compute `false` and turn it
straight back off. The line stops the promotion path silently undoing the operator's fix. Whether
`versions deploy` applies it at all is **untested** — there is no token to test it with, and the
comment in `wrangler.jsonc` says so rather than implying otherwise.

## 5. What is written but not executed — the honest ceiling

`promote.yml` steps 5-13 (verify, build, fingerprint, upload, sweep, compare, promote, report)
**have never run.** No token exists. What *was* proved:

- **It cannot be triggered.** `gh workflow run promote.yml --ref ship-the-season` →
  `HTTP 404: workflow promote.yml not found on the default branch`. `workflow_dispatch` needs the
  file on `main`.
- **If it were triggered, it would refuse.** The guard step's script, run verbatim with the variable
  unset, exits 1 with the remedy in the message. A **failure**, not a skip — a skipped job reads
  green, and a deploy path that reads green without deploying is worse than one that stops.
- **The flags are real.** `--version-id`, `--percentage`, `--yes` were read from
  `npx wrangler versions deploy --help` on the pinned 4.118.0, not from memory.
  `npx wrangler versions upload --dry-run` exits 0 against the edited config.

**Push-to-`main` is exactly as it was.** `promote.yml` has no `push` trigger; the block is present
but commented, with its two preconditions written beside it. Cloudflare's Git integration still
builds and deploys on push to `main`. Nothing in this repository can publish.

## 6. The gate is on promotion, not on merge

Stated plainly, here and in `promote.yml`'s own header where the next reader will be:

**A red gate never blocks trunk.** Merges keep flowing into `main` — a queue in front of `main` is
the exact thing trunk-based development exists to prevent. A red sweep stops one promotion. The
version already live stays live, and the rollback is one command:

```
wrangler deployments list                                     # the previous version ID
wrangler versions deploy <previous-version-id> --percentage 100
```

`wrangler rollback` is the shorthand. Neither creates a branch, and neither needs one.

## 7. The criterion this attempt does not meet

`npm run verify` → **exit 1**, both locally and in CI.

```
× cannot say most often about the sink, least often about the clock
  AssertionError: expected 354 to be greater than 416
  src/components/dials.test.ts:376
```

`dials.test.ts:376` asserts that **fewer** recipes can answer the sink dial than the standing dial.
S-016 is currently filling washing-up in across the collection — `git log -- recipes/` on this branch
reads *"Say what the last twenty-nine leave in the sink"*, *"Say what the doughs and flatbreads leave
in the sink"*, *"Say what the custards and puddings leave in the sink"* — which inverts the count the
test pins. It is red with or without this ticket's four commits, and it stayed red after
`0eb0d11 Complete T-016-03` landed.

**`src/` and `recipes/` are not this ticket's to touch**, so this cannot be fixed from here. It is
named rather than worked around, and it belongs to whoever finishes S-016.

**It does not affect the sweep.** `verify:mobile` runs `npm run build`, not `vitest`, which is why
the `sweep` job went green in the same run in which `verify` went red.

## 8. Test coverage, and the gap in it

There are **no automated tests** of either workflow, and adding a test framework for two YAML files
would be theatre. The verification is layered instead, and what each layer caught is recorded in
`progress.md`:

| layer | ran? | what it establishes |
| --- | --- | --- |
| YAML parse, both files | yes | shape, step order, `secrets` in no `if:` |
| `wrangler … --dry-run` | yes | flags and config are real |
| the guard script, token unset | yes | the deploy path refuses rather than skips |
| `gh workflow run promote.yml` | yes | it cannot even be triggered today |
| **`gh workflow run ci.yml`** | **yes** | **the whole point: browser found, sweep green, 422s** |
| the promotion end to end | **no** | **no token — this is the ceiling** |

Three things a future reader should not mistake for covered:

1. **`wrangler versions deploy` has never run from this repository.** Its behaviour is documented
   and its flags are verified; the promotion itself is unexercised.
2. **The fingerprint comparison has never fired.** Whether `astro build` is byte-reproducible across
   two runs in one job is an assumption the step is designed to *catch*, not one it has confirmed.
   If it turns out not to be, the step will fail the promotion — which is the correct direction to
   be wrong in, but it will need a human's judgement the first time.
3. **The sweep has been green on this branch exactly once.** One data point. It says the path and
   the sandbox work on today's `ubuntu-latest`; it says nothing about flakiness over time.

## 9. Open concerns for a human

1. **Two probe versions sit on the live account** — `3590c026…` (`t-015-04-probe`) and `1530e8ee…`
   (`t-015-04-probe-2`) — uploaded to establish what `versions upload` does. **Neither is
   deployed.** They cost nothing and Cloudflare keeps the last 100, but anyone reading
   `wrangler versions list` should know why they are there and not promote one by hand.
2. **`npm run verify` is red on the branch** (§7). Any ticket that lands after this one will see it
   and should not assume they caused it.
3. **The `Cdp.send` hang is still unguarded** (T-015-03 §7.2). `timeout-minutes: 30` on the sweep
   job and `45` on the promotion are the containment, not a fix — a stuck socket now ends as a
   timeout instead of sitting for GitHub's six-hour default.
4. **Enabling `promote.yml`'s `push:` trigger before disconnecting Cloudflare's Git integration
   would have two systems deploying the same commit.** The order is written into the file's header
   and into the disposition's `steps`, and it is the one step in the remedy that must not be
   reordered.
5. **`npm ci` runs twice per pull request now**, once per job — about 9s each. Cheap, and the price
   of the parallelism in §3. A shared `setup` job with a cache would cost more in complexity than it
   saves.

## 10. Where a reviewer should start

`git show 116f91d -- .github/workflows/ci.yml` is the whole first half — nineteen lines that put a
fifteen-minute check somewhere it can act. Then the run itself:
https://github.com/johnhkchen/tabular-recipes/actions/runs/31281919072 — the `sweep` job's log, two
lines from the bottom, is where the site says `2130 page views … nothing scrolls sideways` for the
first time on something other than a laptop.

Then `promote.yml`'s header comment, which is the part that needs a decision rather than a read.
`progress.md` §4 has the five preview-URL commands with their exact output; `design.md` D0 has the
reasoning.
